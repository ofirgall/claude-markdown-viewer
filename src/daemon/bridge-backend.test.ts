// The page's draft routes end to end through the real BridgeBackend and BridgeClient against the bridge stub
// (tasks 3.4 and 4.3): forwarding, the error table, the session-to-agent fan-out of events, reconnects.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type Routes } from './routes.ts'
import { SessionStore } from './store.ts'
import { COOKIE } from './http.ts'
import { sockRequest } from './socket.ts'
import { sockPathOf } from './run.ts'
import { BridgeClient } from './bridge-client.ts'
import { BridgeBackend } from './bridge-backend.ts'
import { asst, user } from './test-fixtures.ts'
import { createBridgeStub, type BridgeStub } from '../../e2e/bridge-stub.ts'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const OPS = { read: 'plugin', fill: 'plugin', submit: 'plugin', steer: null } as const

let dir: string, d: Daemon, routes: Routes, stub: BridgeStub, client: BridgeClient, backend: BridgeBackend

async function until(cond: () => boolean, ms = 3000): Promise<void> {
  const t0 = Date.now()
  while (!cond()) { if (Date.now() - t0 > ms) throw new Error('timed out waiting'); await sleep(10) }
}
const push = (session: string, extra: object = {}) =>
  sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session, base: 0, from: 0, messages: [user('hi'), asst('hello')], ...extra }, 20000)

beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  stub = await createBridgeStub()
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  client = new BridgeClient({ env: { AGENTS_BRIDGE_DIR: stub.dir }, backoffMs: [20, 40, 80] })
  backend = new BridgeBackend(client)
  routes = registerRoutes(d, { store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000, prompt: backend })
  client.start()
  await until(() => client.connected)
  await push('s1')
})
afterEach(async () => {
  routes.close()
  backend.dispose()
  client.close()
  await d.close()
  await stub.dispose()
  fs.rmSync(dir, { recursive: true, force: true })
})

function call(method: 'GET' | 'POST', p: string, body?: unknown): Promise<{ status: number; json: any }> {
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}`, 'x-mdp': '1', origin: `http://127.0.0.1:${d.port}` }
  const b = body === undefined ? undefined : JSON.stringify(body)
  if (b) { headers['content-type'] = 'application/json'; headers['content-length'] = String(Buffer.byteLength(b)) }
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p, headers }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => { let json: any = t; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode!, json }) })
    })
    r.on('error', reject)
    r.end(b)
  })
}

/** An open events stream of a session's page, with the frames of one event name parsed. */
async function page(session: string) {
  let text = ''
  const req = http.get({ host: '127.0.0.1', port: d.port, path: `/api/s/${session}/events`, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => { res.setEncoding('utf8'); res.on('data', c => (text += c)) })
  await until(() => text.includes('event: version'))
  return {
    events: (name: string) => [...text.matchAll(new RegExp(`event: ${name}\\ndata: (.*)\\n`, 'g'))].map(m => JSON.parse(m[1]!)),
    close: () => req.destroy(),
  }
}

describe('forwarding', () => {
  it('reads and writes the draft of the session alias, and sends it', async () => {
    stub.setOps('session:s1', OPS)
    expect((await call('GET', '/api/s/s1/draft')).json).toMatchObject({ text: '', rev: 0, ops: OPS })
    expect((await call('POST', '/api/s/s1/draft', { text: 'hello', base: 0 })).json).toMatchObject({ text: 'hello', rev: 1 })
    expect(stub.draft('session:s1').text).toBe('hello')
    const r = await call('POST', '/api/s/s1/submit', { mode: 'submit' })
    expect(r.status).toBe(200)
    expect(stub.sent).toEqual([{ op: 'submit', agent: 'session:s1', text: 'hello' }])
    expect(stub.draft('session:s1').text).toBe('')
  })

  it('a stale write is a 409 with the bridge text and revision', async () => {
    await call('POST', '/api/s/s1/draft', { text: 'one', base: 0 })
    stub.write('session:s1', 'two', 'kvim')
    expect(await call('POST', '/api/s/s1/draft', { text: 'mine', base: 1 })).toMatchObject({ status: 409, json: { error: 'conflict', text: 'two', rev: 2 } })
  })

  it('maps bridge errors: not_applied 422, unsupported 400', async () => {
    stub.setOps('session:s1', OPS)
    await call('POST', '/api/s/s1/draft', { text: 'x', base: 0 })
    stub.failNext('not_applied', 'a dialog is open')
    expect(await call('POST', '/api/s/s1/submit', {})).toMatchObject({ status: 422, json: { error: 'not_applied', message: 'a dialog is open' } })
    expect(await call('POST', '/api/s/s1/submit', { mode: 'steer' })).toMatchObject({ status: 400, json: { error: 'unsupported' } })
  })

  it('503 while disconnected, and the index is not reachable', async () => {
    stub.setOps('session:s1', OPS)
    await until(() => backend.ops('s1') !== undefined)
    await stub.stop()
    await until(() => !client.connected)
    expect(await call('GET', '/api/s/s1/draft')).toMatchObject({ status: 503, json: { error: 'unavailable' } })
    expect(await call('POST', '/api/s/s1/draft', { text: 'x', base: 0 })).toMatchObject({ status: 503 })
    expect((await call('GET', '/api/s/s1/index')).json.prompt).toMatchObject({ reachable: false })
  })
})

describe('events and the session-to-agent map', () => {
  it('a push naming agent app:T makes draft.changed for app:T reach that session`s page only', async () => {
    await push('s2', { agent: 'app:T' })
    stub.link('s2', 'app:T')
    const p2 = await page('s2')
    const p1 = await page('s1')
    stub.write('app:T', 'for T', 'editor')
    stub.write('session:s1', 'for s1', 'editor')
    await until(() => p2.events('draft').length >= 1 && p1.events('draft').length >= 1)
    await sleep(50)
    p1.close(); p2.close()
    expect(p2.events('draft').map(e => e.text)).toEqual(['for T'])
    expect(p1.events('draft').map(e => e.text)).toEqual(['for s1'])
  })

  it('draft.get learns the canonical agent when no push named one', async () => {
    stub.link('s2', 'app:Q')
    await push('s2')
    await call('GET', '/api/s/s2/draft')
    const p2 = await page('s2')
    stub.write('app:Q', 'q', 'editor')
    await until(() => p2.events('draft').length >= 1)
    p2.close()
    expect(p2.events('draft')[0]).toMatchObject({ text: 'q', changedBy: 'editor' })
  })

  it('the index prompt follows ops from the bridge', async () => {
    await push('s2', { agent: 'app:T' })
    expect((await call('GET', '/api/s/s2/index')).json.prompt.reachable).toBe(false)
    stub.link('s2', 'app:T')
    stub.setOps('app:T', OPS)
    await until(() => backend.ops('s2') !== undefined && Object.values(backend.ops('s2')!).some(Boolean))
    expect((await call('GET', '/api/s/s2/index')).json.prompt).toEqual({ reachable: true, ops: OPS })
  })

  it('a bridge restart: pages are told it is gone, then get the draft and ops again', async () => {
    stub.setOps('session:s1', OPS)
    stub.write('session:s1', 'kept', 'editor')
    const p = await page('s1')
    await stub.stop()
    await until(() => p.events('prompt').length >= 1)
    expect(p.events('prompt')[0]).toMatchObject({ reachable: false })
    await stub.start()
    await until(() => p.events('draft').some(e => e.text === 'kept'))
    p.close()
    expect(p.events('draft').at(-1)).toMatchObject({ text: 'kept', ops: OPS })
  })
})
