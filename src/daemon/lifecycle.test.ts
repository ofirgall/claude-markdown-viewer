import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PROTOCOL } from '../shared/ask-protocol.ts'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { spawn, type ChildProcess } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createDaemon, ensure, newer, type Daemon } from './lifecycle.ts'
import { AlreadyRunning } from './lock.ts'
import { probe, sockRequest } from './socket.ts'
import { readInfo, sockPathOf } from './run.ts'
import { registerRoutes } from './routes.ts'
import { SessionStore } from './store.ts'

const MAIN = path.join(path.dirname(fileURLToPath(import.meta.url)), 'main.ts')
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

let dir: string
let daemons: Daemon[] = []
beforeEach(() => { dir = fs.mkdtempSync('/tmp/mdp') })
afterEach(async () => {
  await Promise.all(daemons.map(d => d.close()))
  daemons = []
  // kill any daemon processes left by ensure
  const pid = readInfo(dir)?.pid
  if (pid && pid !== process.pid) try { process.kill(pid) } catch {}
  await sleep(50)
  fs.rmSync(dir, { recursive: true, force: true })
})
const start = async (o: Partial<Parameters<typeof createDaemon>[0]> = {}) => {
  const d = await createDaemon({ runDir: dir, version: '1.0.0', idleMs: 60000, ...o })
  daemons.push(d)
  return d
}

function get(port: number, p: string, headers: Record<string, string> = {}): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port, path: p, headers: { host: `127.0.0.1:${port}`, ...headers } }, res => {
      let body = ''
      res.on('data', c => (body += c))
      res.on('end', () => resolve({ status: res.statusCode!, headers: res.headers, body }))
    }).on('error', reject)
  })
}

describe('2.1 run dir and single instance', () => {
  it('writes daemon.json (0600) in a 0700 dir', async () => {
    const d = await start()
    expect(fs.statSync(dir).mode & 0o777).toBe(0o700)
    expect(fs.statSync(path.join(dir, 'daemon.json')).mode & 0o777).toBe(0o600)
    expect(readInfo(dir)).toEqual({ pid: process.pid, port: d.port, version: '1.0.0', token: d.token })
    expect(d.token).toMatch(/^[0-9a-f]{64}$/)
  })

  it('two concurrent daemons: exactly one survives', async () => {
    const results = await Promise.allSettled([createDaemon({ runDir: dir, version: '1.0.0' }), createDaemon({ runDir: dir, version: '1.0.0' })])
    const ok = results.filter(r => r.status === 'fulfilled')
    for (const r of ok) daemons.push((r as PromiseFulfilledResult<Daemon>).value)
    expect(ok).toHaveLength(1)
    const bad = results.find(r => r.status === 'rejected') as PromiseRejectedResult
    expect(bad.reason).toBeInstanceOf(AlreadyRunning)
  })

  it('two daemon processes started at once: exactly one survives', async () => {
    const run = () => new Promise<number>(res => {
      const c = spawn(process.execPath, [MAIN, 'daemon', '--run-dir', dir, '--version', '1.0.0'], { stdio: 'ignore' })
      c.on('exit', code => res(code ?? -1))
      procs.push(c)
    })
    const procs: ChildProcess[] = []
    const exits = [run(), run(), run()]
    await sleep(1500)
    const alive = procs.filter(p => p.exitCode === null)
    expect(alive).toHaveLength(1)
    const pid = readInfo(dir)!.pid!
    expect(pid).toBe(alive[0]!.pid)
    alive[0]!.kill()
    expect((await Promise.all(exits)).filter(c => c === 0).length).toBe(3) // two lost the lock, the survivor exits on SIGTERM
  })

  it('takes over a stale socket file', async () => {
    const stale = await start()
    const sock = sockPathOf(dir)
    // simulate a crashed daemon: the file stays, nobody listens
    await stale.close()
    fs.closeSync(fs.openSync(sock, 'w'))
    const d = await start()
    expect(await probe(sock)).toBe(true)
    expect(d.port).toBeGreaterThan(0)
  })

  it('keeps the token and port across restarts', async () => {
    const a = await start()
    await a.close()
    const b = await start()
    expect(b.token).toBe(a.token)
    expect(b.port).toBe(a.port)
  })
})

describe('2.2 ensure', () => {
  it('repeated --ensure leaves one daemon process', async () => {
    const opts = { runDir: dir, version: '1.0.0', script: MAIN }
    const rs = await Promise.all([ensure(opts), ensure(opts), ensure(opts)])
    const again = await ensure(opts)
    expect(new Set(rs.map(r => r.port)).size).toBe(1)
    expect(again.started).toBe(false)
    expect(again.token).toBe(readInfo(dir)!.token)
    expect(again.protocol).toEqual(PROTOCOL) // the running daemon's data protocol (D9)
    const h = await sockRequest(sockPathOf(dir), 'GET', '/health')
    expect(h.json).toMatchObject({ version: '1.0.0', port: again.port, protocol: PROTOCOL })
    expect(h.json.pid).toBe(readInfo(dir)!.pid)
  })

  it('CLI prints {port, token, version} as JSON', async () => {
    const out = await new Promise<string>(res => {
      const c = spawn(process.execPath, [MAIN, 'daemon', '--ensure', '--run-dir', dir, '--version', '1.2.3'], { stdio: ['ignore', 'pipe', 'inherit'] })
      let s = ''
      c.stdout.on('data', d => (s += d))
      c.on('exit', () => res(s))
    })
    const j = JSON.parse(out)
    expect(j).toMatchObject({ version: '1.2.3' })
    expect(j.token).toBe(readInfo(dir)!.token)
    expect(j.port).toBe(readInfo(dir)!.port)
  })
})

describe('2.3 TCP access', () => {
  it('no token → 401 with no data', async () => {
    const d = await start()
    d.tcp.get('/secret', ({ res }) => { res.end('data') })
    const r = await get(d.port, '/secret')
    expect(r.status).toBe(401)
    expect(r.body).not.toContain('data')
    expect((await get(d.port, '/secret?k=nope')).status).toBe(401)
  })

  it('wrong Host → 403, even with a valid token', async () => {
    const d = await start()
    expect((await get(d.port, `/x?k=${d.token}`, { host: 'evil.example' })).status).toBe(403)
    expect((await get(d.port, `/x?k=${d.token}`, { host: `127.0.0.1:${d.port + 1}` })).status).toBe(403)
    expect((await get(d.port, `/x?k=${d.token}`, { host: `localhost:${d.port}` })).status).not.toBe(403)
  })

  it('token link sets the cookie and redirects to the clean URL; the cookie then works', async () => {
    const d = await start()
    d.tcp.get('/s/abc', ({ res }) => { res.end('page') })
    const r = await get(d.port, `/s/abc?x=1&k=${d.token}`, { accept: 'text/html' })
    expect(r.status).toBe(302)
    expect(r.headers.location).toBe('/s/abc?x=1')
    const cookie = String(r.headers['set-cookie'])
    expect(cookie).toBe(`mdpk_${d.port}=${d.token}; HttpOnly; SameSite=Strict; Path=/`)
    const ok = await get(d.port, '/s/abc?x=1', { cookie: cookie.split(';')[0]! })
    expect(ok.status).toBe(200)
    expect(ok.body).toBe('page')
    // non-HTML requests with ?k= are served (and set the cookie) directly
    const api = await get(d.port, `/s/abc?k=${d.token}`)
    expect(api.status).toBe(200)
    expect(api.headers['set-cookie']).toBeTruthy()
  })

  it('a token link still works after a restart', async () => {
    const a = await start()
    const { token, port } = a
    await a.close()
    const b = await start()
    b.tcp.get('/s/abc', ({ res }) => { res.end('page') })
    expect(b.port).toBe(port)
    const r = await get(b.port, `/s/abc?k=${token}`, { accept: 'text/html' })
    expect(r.status).toBe(302)
  })

  it('listens on loopback only', async () => {
    const d = await start()
    const s = (d as any)
    expect(s.port).toBeGreaterThan(0)
    expect(await new Promise(res => { const c = http.get({ host: '127.0.0.1', port: d.port, path: '/' }, r => { r.resume(); res(r.statusCode) }); c.on('error', () => res('err')) })).toBe(401)
  })
})

describe('2.4 idle exit', () => {
  it('exits after idleMs without pushes or SSE clients', async () => {
    const d = await start({ idleMs: 150 })
    const t0 = Date.now()
    await d.closed
    expect(Date.now() - t0).toBeLessThan(1500)
    expect(await probe(sockPathOf(dir), 200)).toBe(false)
  })

  it('the attachment sweep timer does not keep it alive', async () => {
    const d = await start({ idleMs: 150 })
    const routes = registerRoutes(d, { store: new SessionStore({ root: path.join(dir, 'sessions') }), webRoot: dir, attachments: { sweepMs: 20 } })
    const t0 = Date.now()
    await d.closed
    routes.close()
    expect(Date.now() - t0).toBeLessThan(1500)
    expect(await probe(sockPathOf(dir), 200)).toBe(false)
  })

  it('touch() and open SSE clients keep it alive', async () => {
    const d = await start({ idleMs: 200 })
    for (let i = 0; i < 4; i++) { await sleep(100); d.touch() }
    d.sseClientOpened()
    await sleep(500)
    expect(await probe(sockPathOf(dir))).toBe(true)
    d.sseClientClosed()
    await d.closed
  })

  it('POST /admin/exit on the socket exits gracefully', async () => {
    const d = await start()
    const r = await sockRequest(sockPathOf(dir), 'POST', '/admin/exit', {})
    expect(r.status).toBe(200)
    await d.closed
    expect(await probe(sockPathOf(dir), 200)).toBe(false)
  })
})

describe('2.5 upgrade', () => {
  it('semver compare', () => {
    expect(newer('1.2.0', '1.1.9')).toBe(true)
    expect(newer('1.10.0', '1.9.0')).toBe(true)
    expect(newer('1.0.0', '1.0.0')).toBe(false)
    expect(newer('0.9.0', '1.0.0')).toBe(false)
    expect(newer('x', '1.0.0')).toBe(false)
  })

  it('a newer caller replaces the older daemon; an older one never replaces the newer', async () => {
    const base = { runDir: dir, script: MAIN }
    const a = await ensure({ ...base, version: '1.0.0' })
    const pidA = readInfo(dir)!.pid
    const same = await ensure({ ...base, version: '1.0.0' })
    expect(same.started).toBe(false)
    const b = await ensure({ ...base, version: '1.1.0' })
    expect(b.started).toBe(true)
    expect(b.version).toBe('1.1.0')
    expect(b.token).toBe(a.token)
    const pidB = readInfo(dir)!.pid
    expect(pidB).not.toBe(pidA)
    await sleep(100)
    expect(() => process.kill(pidA!, 0)).toThrow()
    const c = await ensure({ ...base, version: '1.0.5' })
    expect(c.started).toBe(false)
    expect(c.version).toBe('1.1.0')
    expect(readInfo(dir)!.pid).toBe(pidB)
  })
})

describe('subagent-view 4.4 agents across a daemon restart', () => {
  it('after a restart with no push the agent is unknown and index.agents.running is 0; a push restores running', async () => {
    const sessions = path.join(dir, 'sessions')
    const run = async (name: string) => {
      const d = await createDaemon({ runDir: path.join(dir, name), version: '1.0.0', idleMs: 60000 })
      daemons.push(d)
      const routes = registerRoutes(d, { store: new SessionStore({ root: sessions }), webRoot: dir })
      const api = async (p: string) => {
        const r = await get(d.port, p, { cookie: `mdpk_${d.port}=${d.token}` })
        return JSON.parse(r.body)
      }
      return { d, routes, api, sock: (m: string, p: string, b?: unknown) => sockRequest(sockPathOf(d.runDir), m, p, b) }
    }
    const one = await run('r1')
    await one.sock('POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [{ role: 'user', text: 'go', toolUses: [] }, { role: 'assistant', text: 'ok', toolUses: [] }] })
    const info = { call: 'toolu_A', type: 'Explore', description: 'find', background: true, kind: 'subagent', status: 'running', startedAt: 1 }
    expect((await one.sock('POST', '/ingest/agent', { session: 's1', agent: 'a1', base: 0, from: 0, messages: [], info })).json).toMatchObject({ status: 200 })
    expect((await one.api('/api/s/s1/index')).agents).toEqual({ total: 1, running: 1 })
    one.routes.close(); await one.d.close()

    const two = await run('r2') // a new daemon on the same store: its mod has not pushed
    expect((await two.api('/api/s/s1/index')).agents).toEqual({ total: 1, running: 0 })
    expect((await two.api('/api/s/s1/agents')).agents.map((a: { status: string }) => a.status)).toEqual(['unknown'])
    expect((await two.api('/api/s/s1/a/a1')).status).toBe('unknown')
    await two.sock('POST', '/ingest/agent', { session: 's1', agent: 'a1', base: 0, from: 0, messages: [], info: { status: 'running' } })
    expect((await two.api('/api/s/s1/index')).agents).toEqual({ total: 1, running: 1 })
    expect((await two.api('/api/s/s1/agents')).agents.map((a: { status: string }) => a.status)).toEqual(['running'])
    two.routes.close()
  })
})
