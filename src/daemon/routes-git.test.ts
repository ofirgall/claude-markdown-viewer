import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import zlib from 'node:zlib'
import { createDaemon, type Daemon } from './lifecycle'
import { registerRoutes, type Routes } from './routes'
import { SessionStore } from './store'
import { sockPathOf } from './run'
import { sockRequest } from './socket'
import { asst, results, tool, user } from './test-fixtures'
import { COOKIE } from './http'
import type { SessionMessage } from '../shared/messages'

const ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' }
const g = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, env: ENV, encoding: 'utf8' })
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

let dir: string, ws: string, d: Daemon, routes: Routes, store: SessionStore
let base = 0, from = 0
beforeEach(async () => {
  base = 0; from = 0
  dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-rg')))
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  ws = path.join(dir, 'repo')
  fs.mkdirSync(ws)
  g(ws, 'init', '-q', '-b', 'main')
  fs.writeFileSync(path.join(ws, 'a.txt'), 'one\ntwo\nthree\n')
  g(ws, 'add', '-A'); g(ws, 'commit', '-q', '-m', 'c')
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  store = new SessionStore({ root: path.join(dir, 's') })
  routes = registerRoutes(d, { store, webRoot: web, heartbeatMs: 50, styleMs: 50, fileMs: 40, git: { limits: { freshMs: 50 } } })
})
afterEach(async () => { routes.close(); await d.close(); fs.rmSync(dir, { recursive: true, force: true }) })

interface R { status: number; headers: http.IncomingHttpHeaders; body: string; json: any }
const get = (p: string, headers: Record<string, string> = {}) => new Promise<R>((resolve, reject) => {
  http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}`, ...headers } }, res => {
    const c: Buffer[] = []
    res.on('data', x => c.push(x))
    res.on('end', () => {
      let raw = Buffer.concat(c)
      const e = res.headers['content-encoding']
      if (e === 'br') raw = zlib.brotliDecompressSync(raw); else if (e === 'gzip') raw = zlib.gunzipSync(raw)
      const body = raw.toString('utf8')
      let json: any; try { json = JSON.parse(body) } catch {}
      resolve({ status: res.statusCode!, headers: res.headers, body, json })
    })
  }).on('error', reject)
})
const push = async (msgs: SessionMessage[], extra: object = {}) => {
  const r = await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base, from, messages: msgs, ...extra }, 20000)
  base = (r.json as any).seq; from += msgs.length
  return r
}
const meta = (workspace: string | null) => workspace === null ? {} : ({ meta: { title: null, id: 's1', workspace, branch: null, repoUrl: null, pr: null } })
const start = (workspace: string | null = ws) => push([user('go'), asst('ok')], meta(workspace))
const G = (q: string) => get(`/api/s/s1/git${q}`)
const F = (q: string) => get(`/api/s/s1/git/file${q}`)

describe('git?base=', () => {
  it('serves the summary with an ETag; a repeat revalidates to 304; a change moves the ETag', async () => {
    await start()
    fs.writeFileSync(path.join(ws, 'a.txt'), 'one\nTWO\nthree\n')
    fs.writeFileSync(path.join(ws, 'new.txt'), 'n\n')
    const r = await G('?base=head')
    expect(r.status).toBe(200)
    expect(r.headers['cache-control']).toBe('no-cache')
    expect(r.json).toMatchObject({ root: ws, base: { kind: 'head', label: expect.stringContaining('HEAD @') }, total: 2 })
    expect(r.json.files.map((f: any) => [f.path, f.status, f.add, f.del])).toEqual([['a.txt', 'modified', 1, 1], ['new.txt', 'untracked', 1, 0]])
    expect(r.json.files[0].hunks).toBeUndefined() // no hunks in the summary
    expect((await G('?base=head')).headers.etag).toBe(r.headers.etag)
    expect((await G('?base=head').then(() => get('/api/s/s1/git?base=head', { 'if-none-match': r.headers.etag! }))).status).toBe(304)
    fs.writeFileSync(path.join(ws, 'new.txt'), 'n\nm\n')
    expect((await G('?base=head')).headers.etag).not.toBe(r.headers.etag)
  })

  it('branch base on a feature branch', async () => {
    await start()
    g(ws, 'checkout', '-q', '-b', 'feat'); fs.writeFileSync(path.join(ws, 'c.txt'), 'c\n'); g(ws, 'add', '-A'); g(ws, 'commit', '-q', '-m', 'x')
    const r = await G('?base=branch')
    expect(r.json.base).toMatchObject({ kind: 'branch', label: expect.stringMatching(/^main @/) })
    expect(r.json.files.map((f: any) => f.path)).toEqual(['c.txt'])
  })

  it('unavailable results are 200: no workspace, not a repository, workspace gone', async () => {
    await start(null)
    expect(await G('?base=head')).toMatchObject({ status: 200, json: { unavailable: 'no-workspace' } })
    const plain = path.join(dir, 'plain'); fs.mkdirSync(plain)
    await push([asst('more')], meta(plain))
    expect((await G('?base=head')).json).toMatchObject({ unavailable: 'not-a-repo' })
    await push([asst('more2')], meta(path.join(dir, 'gone')))
    expect((await G('?base=head')).json).toMatchObject({ unavailable: 'no-workspace' })
    // the recorded changes routes still work
    expect((await get('/api/s/s1/index')).status).toBe(200)
  })

  it('refuses an unknown base and answers 404 for an unknown session', async () => {
    await start()
    for (const q of ['', '?base=', '?base=HEAD', '?base=main', '?base=--output=/tmp/x', '?base=head;ls']) expect((await G(q)).status, q).toBe(400)
    expect((await get('/api/s/nope/git?base=head')).status).toBe(404)
  })
})

describe('git/file', () => {
  it('serves one file’s hunks and base.sha; ctx=all gives the whole file; full and ctx are validated', async () => {
    await start()
    fs.writeFileSync(path.join(ws, 'a.txt'), 'one\nTWO\nthree\n')
    const sum = await G('?base=head')
    const r = await F('?base=head&path=a.txt')
    expect(r.status).toBe(200)
    expect(r.json).toMatchObject({ path: 'a.txt', status: 'modified', add: 1, del: 1, expandable: true, base: { sha: sum.json.base.sha } })
    expect(r.json.hunks[0].lines).toEqual([' one', '-two', '+TWO', ' three'])
    expect(r.headers.etag).toBeTruthy()
    expect((await F('?base=head&path=a.txt&ctx=all')).json.expandable).toBe(false)
    expect((await F('?base=head&path=a.txt&full=1')).status).toBe(200)
    expect((await F('?base=head&path=a.txt&full=2')).status).toBe(400)
    expect((await F('?base=head&path=a.txt&ctx=3')).status).toBe(400)
    expect((await F('?base=head')).status).toBe(400)
    expect((await F('?base=bogus&path=a.txt')).status).toBe(400)
  })

  it('a path the summary does not list is 404 (traversal, option-like, absolute, not changed) and nothing is written', async () => {
    await start()
    fs.writeFileSync(path.join(ws, 'a.txt'), 'x\n')
    await G('?base=head')
    const target = path.join(dir, 'pwned')
    for (const p of ['../x', '..%2F..%2Fetc%2Fpasswd', '--output=' + encodeURIComponent(target), '-p', '/etc/passwd', 'nothere.txt', ':(top)a.txt', '*']) {
      expect((await F(`?base=head&path=${p}`)).status, p).toBe(404)
    }
    expect(fs.existsSync(target)).toBe(false)
  })

  it('a file changed after the summary is looked up again once the summary is older than the freshness window', async () => {
    await start()
    fs.writeFileSync(path.join(ws, 'a.txt'), 'x\n')
    await G('?base=head')
    fs.writeFileSync(path.join(ws, 'late.txt'), 'late\n') // created after the summary
    await sleep(80)
    expect((await F('?base=head&path=late.txt')).json).toMatchObject({ status: 'untracked', add: 1 })
  })

  it('unavailable (no repository) is a 200 answer', async () => {
    await start(null)
    expect((await F('?base=head&path=a.txt')).json).toMatchObject({ unavailable: 'no-workspace' })
  })
})

describe('worktree event', () => {
  interface Sse { events: { event: string; data: any; at: number }[]; close: () => void }
  const sse = (p: string) => new Promise<Sse>((resolve, reject) => {
    const events: Sse['events'] = []
    let text = ''
    const req = http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
      res.setEncoding('utf8')
      res.on('data', (c: string) => {
        text += c
        const blocks = text.split('\n\n'); text = blocks.pop()!
        for (const b of blocks) {
          const ev: any = { at: Date.now() }
          for (const line of b.split('\n')) { if (line.startsWith('event: ')) ev.event = line.slice(7); else if (line.startsWith('data: ')) ev.data = JSON.parse(line.slice(6)) }
          if (ev.event) events.push(ev)
        }
      })
      resolve({ events, close: () => req.destroy() })
    })
    req.on('error', e => { if ((e as any).code !== 'ECONNRESET') reject(e) })
  })
  const count = (c: Sse) => c.events.filter(e => e.event === 'worktree').length

  it('one completed edit gives a hint within 2 s; a running call alone gives none', async () => {
    await start()
    const c = await sse('/api/s/s1/events')
    await sleep(50)
    await push([asst('editing', tool('e1', 'Edit', { file_path: path.join(ws, 'a.txt'), old_string: 'one', new_string: '1' }))]) // no result yet: running
    await sleep(150)
    expect(count(c)).toBe(0)
    const t0 = Date.now()
    await push([results({ id: 'e1', text: 'The file has been updated successfully.' })])
    const end = Date.now() + 2000
    while (!count(c) && Date.now() < end) await sleep(10)
    expect(count(c)).toBe(1)
    expect(c.events.find(e => e.event === 'worktree')!.data).toEqual({})
    expect(Date.now() - t0).toBeLessThan(2000)
    c.close()
  })

  it('ten Bash completions within a second give at most two hints', async () => {
    await start()
    const c = await sse('/api/s/s1/events')
    await sleep(50)
    for (let i = 0; i < 10; i++) await push([asst(`b${i}`, tool(`b${i}`, 'Bash', { command: 'ls' }, 'out'))])
    await sleep(1400)
    expect(count(c)).toBeGreaterThanOrEqual(1)
    expect(count(c)).toBeLessThanOrEqual(2)
    c.close()
  })
})
