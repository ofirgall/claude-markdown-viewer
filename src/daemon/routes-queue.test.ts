// Queued sends: the mod's socket route, the session index and the `queue` event.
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
import { asst, user } from './test-fixtures.ts'
import { PROTOCOL } from '../shared/ask-protocol.ts'
import { compose } from '../shared/attachment-block.ts'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let dir: string, web: string, d: Daemon, routes: Routes, logged: string[]

async function start() {
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000, log: l => logged.push(l) })
  routes = registerRoutes(d, { log: l => logged.push(l), store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000 })
}
beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  logged = []
  await start()
  await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

const sock = (method: string, p: string, body?: unknown) => sockRequest(sockPathOf(d.runDir), method, p, body)
const queued = (id: string, text = 'do the thing', extra: Record<string, unknown> = {}) => sock('POST', '/queue', { session: 's1', id, state: 'queued', text, at: 1000, ...extra })
const settle = (id: string, state: string, extra: Record<string, unknown> = {}) => sock('POST', '/queue', { session: 's1', id, state, ...extra })
const pending = async () => (await call('GET', '/api/s/s1/index')).json.queued

interface Opts { cookie?: boolean; mdp?: boolean; origin?: string | null; bearer?: string | null; host?: string; body?: unknown }
function call(method: 'GET' | 'POST', p: string, o: Opts = {}): Promise<{ status: number; json: any; headers: http.IncomingHttpHeaders }> {
  const { cookie = true, mdp = true, origin = `http://127.0.0.1:${d.port}`, bearer = null } = o
  const headers: Record<string, string> = { host: o.host ?? `127.0.0.1:${d.port}` }
  if (cookie) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  if (mdp) headers['x-mdp'] = '1'
  if (origin !== null) headers.origin = origin
  if (bearer !== null) headers.authorization = `Bearer ${bearer}`
  const body = o.body === undefined ? undefined : JSON.stringify(o.body)
  if (body) { headers['content-type'] = 'application/json'; headers['content-length'] = String(Buffer.byteLength(body)) }
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p, headers }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => { let json: any = t; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode!, json, headers: res.headers }) })
    })
    r.on('error', reject)
    r.end(body)
  })
}
const answer = (id: string, body: unknown, o: Opts = {}) => call('POST', `/api/s/s1/asks/${id}/answer`, { ...o, body })
/** A page-style caller (cookie, header, Origin) or a proxy (Bearer only). */
const proxy = (): Opts => ({ cookie: false, mdp: false, origin: null, bearer: d.token })

/** The mod's wait stream: resolves its lines once the server ends it. */
function wait(id: string, session = 's1') {
  let req!: http.ClientRequest
  const ended = new Promise<string[]>((resolve, reject) => {
    req = http.get({ socketPath: sockPathOf(d.runDir), path: `/ask/${id}/wait?session=${session}` }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => resolve(t.split('\n').filter(Boolean)))
      res.on('error', () => resolve(t.split('\n').filter(Boolean)))
    })
    req.on('error', reject)
  })
  return { ended, abort: () => req.destroy() }
}

/** An SSE stream over TCP; `events()` is everything parsed so far. */
function sse(p: string, o: Opts = {}) {
  const frames: { id?: string; event: string; data: any }[] = []
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}` }
  if (o.cookie !== false) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  if (o.bearer) headers.authorization = `Bearer ${o.bearer}`
  let status = 0
  const req = http.get({ host: '127.0.0.1', port: d.port, path: p, headers }, res => {
    status = res.statusCode!
    let buf = ''
    res.setEncoding('utf8')
    res.on('data', (c: string) => {
      buf += c
      let i
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const raw = buf.slice(0, i); buf = buf.slice(i + 2)
        const ev = /^event: (.*)$/m.exec(raw), id = /^id: (.*)$/m.exec(raw), data = /^data: (.*)$/m.exec(raw)
        if (ev) frames.push({ event: ev[1]!, id: id?.[1], data: data ? JSON.parse(data[1]!) : undefined })
      }
    })
  })
  req.on('error', () => {})
  return {
    frames, status: () => status, close: () => req.destroy(),
    named: (n: string) => frames.filter(f => f.event === n),
    until: async (pred: () => boolean, ms = 1500) => { const end = Date.now() + ms; while (Date.now() < end && !pred()) await sleep(10); return pred() },
  }
}


describe('queued sends with attachments (prompt-attachments D10)', () => {
  const root = () => path.join(dir, 's')
  const photo = () => { const id = 'd'.repeat(32); return { id, name: 'whiteboard.jpg', kind: 'image' as const, mediaType: 'image/jpeg', size: 4096, path: `${root()}/s1/attachments/${id}.jpg` } }
  const strip = ({ path: _p, ...a }: ReturnType<typeof photo>) => a

  it('counts the attachments and previews the typed text alone', async () => {
    const text = compose('what is this board?', [photo()])
    await queued('a', text, { preview: text }) // the mod previews what it submitted: the block included
    const [q] = await pending()
    expect(q).toMatchObject({ id: 'a', preview: 'what is this board?', attachments: 1 })
    expect(JSON.stringify(q)).not.toContain('mdp-attachments')
  })

  it('an attachment-only send previews as the names', async () => {
    await queued('a', compose('', [photo()]))
    expect((await pending())[0]).toMatchObject({ preview: 'whiteboard.jpg', attachments: 1 })
  })

  it('a send without attachments has no count and is as before', async () => {
    await queued('a', 'plain')
    expect(await pending()).toEqual([{ id: 'a', preview: 'plain', at: 1000 }])
  })

  it('a look-alike block with a path outside the session stays text', async () => {
    const bad = compose('hi', [{ ...photo(), path: `/etc/${'d'.repeat(32)}.jpg` }])
    await queued('a', bad)
    const [q] = await pending()
    expect(q.attachments).toBeUndefined()
    expect(q.preview).toContain('hi')
  })

  it('a dropped send carries its text without the block and its attachments', async () => {
    const text = compose('please look', [photo()])
    await queued('a', text)
    const s = sse('/api/s/s1/events')
    await s.until(() => s.frames.length > 0)
    await settle('a', 'dropped', { reason: 'session ended' })
    expect(await s.until(() => s.named('queue').some(f => f.data.ended))).toBe(true)
    const ended = s.named('queue').find(f => f.data.ended)!.data.ended
    expect(ended).toEqual({ id: 'a', state: 'dropped', reason: 'session ended', text: 'please look', attachments: [strip(photo())] })
    expect(JSON.stringify(ended)).not.toContain('mdp-attachments')
    s.close()
  })

  it('a failed send reported with its text (block included) is parsed the same way; entered carries neither', async () => {
    const s = sse('/api/s/s1/events')
    await s.until(() => s.frames.length > 0)
    await queued('a', 'x'); await settle('a', 'failed', { text: compose('', [photo()]) })
    await queued('b', 'y'); await settle('b', 'entered', { text: compose('y', [photo()]) })
    expect(await s.until(() => s.named('queue').filter(f => f.data.ended).length === 2)).toBe(true)
    const [f, e] = s.named('queue').filter(f => f.data.ended).map(f => f.data.ended)
    expect(f).toEqual({ id: 'a', state: 'failed', attachments: [strip(photo())] }) // no typed text, so none
    expect(e).toEqual({ id: 'b', state: 'entered' })
    s.close()
  })
})

describe('queued sends', () => {
  it('lists pending sends on the index, oldest first, and an entered one leaves', async () => {
    expect(await pending()).toEqual([])
    expect(await queued('a', 'first prompt')).toMatchObject({ status: 200, json: { ok: true, changed: true } })
    await queued('b', 'second\n\n  prompt')
    expect(await pending()).toEqual([{ id: 'a', preview: 'first prompt', at: 1000 }, { id: 'b', preview: 'second prompt', at: 1000 }])
    expect((await queued('a', 'first prompt')).json.changed).toBe(false) // again: nothing changes
    expect((await pending()).length).toBe(2)
    await settle('a', 'entered')
    expect((await pending()).map((q: any) => q.id)).toEqual(['b'])
  })

  it('keeps the validator moving when the list changes without a push', async () => {
    const a = await call('GET', '/api/s/s1/index')
    await queued('a')
    const b = await call('GET', '/api/s/s1/index')
    expect(b.headers.etag).not.toBe(a.headers.etag)
    await settle('a', 'entered')
    expect((await call('GET', '/api/s/s1/index')).json.queued).toEqual([])
  })

  it('previews are cut to ~120 characters', async () => {
    await queued('a', 'x'.repeat(500))
    const [q] = await pending()
    expect(q.preview.length).toBeLessThanOrEqual(120)
  })

  it('rejects a bad report', async () => {
    expect((await sock('POST', '/queue', { session: 's1', id: 'a', state: 'nope' })).status).toBe(400)
    expect((await sock('POST', '/queue', { session: '../x', id: 'a', state: 'queued' })).status).toBe(400)
    expect((await sock('POST', '/queue', { session: 's1', id: 'a b', state: 'queued' })).status).toBe(400)
    expect((await sock('POST', '/queue', { session: 's1', state: 'queued' })).status).toBe(400)
    expect(await pending()).toEqual([])
  })

  it('emits queue events with the pending list, and the ending of a send with its reason and text only when it did not enter', async () => {
    const s = sse('/api/s/s1/events')
    await s.until(() => s.status() === 200)
    await queued('a', 'my whole prompt')
    await s.until(() => s.named('queue').length === 1)
    expect(s.named('queue')[0]!.data).toEqual({ pending: [{ id: 'a', preview: 'my whole prompt', at: 1000 }] })
    await queued('b', 'other')
    await settle('a', 'dropped', { reason: 'session ended' })
    await s.until(() => s.named('queue').length === 3)
    expect(s.named('queue')[2]!.data).toEqual({ pending: [{ id: 'b', preview: 'other', at: 1000 }], ended: { id: 'a', state: 'dropped', reason: 'session ended', text: 'my whole prompt' } })
    await settle('b', 'entered', { text: 'other' })
    await s.until(() => s.named('queue').length === 4)
    expect(s.named('queue')[3]!.data).toEqual({ pending: [], ended: { id: 'b', state: 'entered' } })
    s.close()
  })

  it('a failed send of an id the daemon never heard of still carries the text from the report', async () => {
    const s = sse('/api/s/s1/events')
    await s.until(() => s.status() === 200)
    await settle('zz', 'failed', { reason: 'boom', text: 'lost words' })
    await s.until(() => s.named('queue').length === 1)
    expect(s.named('queue')[0]!.data.ended).toEqual({ id: 'zz', state: 'failed', reason: 'boom', text: 'lost words' })
    s.close()
  })

  it('a client that reconnects at the session seq is replayed the latest queue event', async () => {
    const seq = (await call('GET', '/api/s/s1/index')).json.seq
    await queued('a')
    await sleep(50)
    const s = sse(`/api/s/s1/events?since=${seq}`)
    await s.until(() => s.named('queue').length >= 1)
    expect(s.named('queue').at(-1)!.data.pending).toHaveLength(1)
    s.close()
  })

  it('never logs the prompt text', async () => {
    await queued('a', 'SECRET WORDS')
    await settle('a', 'failed', { text: 'SECRET WORDS', reason: 'x' })
    expect(logged.join('\n')).not.toContain('SECRET WORDS')
    expect(logged.join('\n')).toContain('queue queued')
  })
})
