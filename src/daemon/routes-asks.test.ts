// Asks and proxy access (mobile-viewer D4, D6, D7): the mod's socket routes, the answer route, the event streams, Bearer access.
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
const publish = (id = 'toolu_1', extra: Record<string, unknown> = {}) =>
  sock('POST', '/ask', { session: 's1', id, kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true, ...extra })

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

describe('3.1 the mod’s socket routes', () => {
  it('publishes an ask, and publishing the same id again changes nothing', async () => {
    const a = await publish()
    expect(a).toMatchObject({ status: 200, json: { ok: true, created: true, state: 'open' } })
    const b = await publish('toolu_1', { payload: { changed: true } })
    expect(b.json).toMatchObject({ created: false, state: 'open' })
    const idx = (await call('GET', '/api/s/s1/index')).json
    expect(idx.asks).toHaveLength(1)
    expect(idx.asks[0]).toMatchObject({ id: 'toolu_1', kind: 'question', answerable: true, state: 'open' })
    expect(idx.asks[0].payload.questions[0].question).toBe('Which one?')
    expect(idx.asks[0].payload.changed).toBeUndefined()
  })

  it('rejects a bad publish and an unknown id', async () => {
    expect((await sock('POST', '/ask', { session: 's1', id: 'x', kind: 'nope', answerable: true })).status).toBe(400)
    expect((await sock('POST', '/ask', { session: '../x', id: 'x', kind: 'plan', answerable: false })).status).toBe(400)
    expect((await sock('POST', '/ask/nope/done', { by: 'terminal' })).status).toBe(404)
    expect((await sock('GET', '/ask/nope/wait')).status).toBe(404)
  })

  it('streams exactly one answer line to the wait stream, then ends it', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    expect((await answer('toolu_1', { answer: { picked: 'a' }, from: 'phone' })).status).toBe(200)
    expect(await w.ended).toEqual([JSON.stringify({ answer: { picked: 'a' }, from: 'phone' })])
  })

  it('done closes the ask: it leaves the index and ends a waiting stream without an answer', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    expect((await sock('POST', '/ask/toolu_1/done', { by: 'terminal', outcome: 'answered' })).json).toEqual({ ok: true, changed: true })
    expect(await w.ended).toEqual([])
    expect((await call('GET', '/api/s/s1/index')).json.asks).toEqual([])
    // closing again is a no-op
    expect((await sock('POST', '/ask/toolu_1/done', { by: 'phone' })).json).toEqual({ ok: true, changed: false })
    expect((await sock('GET', '/ask/toolu_1/wait')).status).toBe(409)
  })

  it('keeps the ask open when the wait stream breaks, and a new wait can take the answer', async () => {
    await publish()
    const w1 = wait('toolu_1')
    await sleep(50)
    w1.abort()
    await w1.ended.catch(() => {})
    await sleep(50)
    expect((await answer('toolu_1', { answer: 1, from: 'desktop' })).status).toBe(503)
    expect((await call('GET', '/api/s/s1/index')).json.asks).toHaveLength(1)
    const w2 = wait('toolu_1')
    await sleep(50)
    expect((await answer('toolu_1', { answer: 1, from: 'desktop' })).status).toBe(200)
    expect(await w2.ended).toHaveLength(1)
  })

  it('drops asks on a daemon restart: the registry is empty and the mod must publish again', async () => {
    await publish()
    routes.close()
    await d.close()
    await start()
    expect((await sock('GET', '/ask/toolu_1/wait')).status).toBe(404)
    expect((await call('GET', '/api/s/s1/index')).json.asks).toEqual([])
    expect((await answer('toolu_1', { answer: 1, from: 'phone' })).status).toBe(410)
    expect((await publish()).json.created).toBe(true)
  })
})

describe('3.2 the answer route', () => {
  it('answers 410 for an unknown ask, 503 with no waiter (ask stays open), 400 for a bad body', async () => {
    expect((await answer('nope', { answer: 1, from: 'phone' })).status).toBe(410)
    await publish()
    const r = await answer('toolu_1', { answer: 1, from: 'phone' })
    expect(r).toMatchObject({ status: 503, json: { error: 'no_waiter' } })
    expect((await call('GET', '/api/s/s1/index')).json.asks[0].state).toBe('open')
    expect((await answer('toolu_1', { from: 'phone' })).status).toBe(400)
    expect((await answer('toolu_1', { answer: 1, from: 'tv' })).status).toBe(400)
  })

  it('answers 422 for an ask published as not answerable, and hands nothing to the mod', async () => {
    await publish('toolu_9', { kind: 'permission', payload: { tool: 'Bash', summary: 'ls' }, answerable: false })
    const w = wait('toolu_9')
    await sleep(50)
    expect(await answer('toolu_9', { answer: { choice: 'allow_once' }, from: 'phone' })).toMatchObject({ status: 422, json: { error: 'not_answerable' } })
    expect((await call('GET', '/api/s/s1/index')).json.asks[0].state).toBe('open')
    w.abort()
  })

  it('answers 409 once the ask is delivering, and after it closed', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    expect((await answer('toolu_1', { answer: 'x', from: 'phone' })).status).toBe(200)
    await w.ended
    const again = await answer('toolu_1', { answer: 'y', from: 'desktop' })
    expect(again).toMatchObject({ status: 409, json: { error: 'already_answered' } })
    expect((await call('GET', '/api/s/s1/index')).json.asks[0]).toMatchObject({ state: 'delivering', by: 'phone' })
    await sock('POST', '/ask/toolu_1/done', { by: 'phone', outcome: 'answered' })
    expect((await answer('toolu_1', { answer: 'z', from: 'desktop' })).status).toBe(409)
  })

  it('delivers exactly one of two concurrent answers', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    const [a, b] = await Promise.all([
      answer('toolu_1', { answer: 'from-desktop', from: 'desktop' }),
      answer('toolu_1', { answer: 'from-phone', from: 'phone' }, proxy()),
    ])
    expect([a.status, b.status].sort()).toEqual([200, 409])
    const lines = await w.ended
    expect(lines).toHaveLength(1)
    const won = a.status === 200 ? 'desktop' : 'phone'
    expect(JSON.parse(lines[0]!)).toEqual({ answer: `from-${won}`, from: won })
  })

  it('refuses an answer on a closed ask without sending anything to the mod', async () => {
    await publish()
    await sock('POST', '/ask/toolu_1/done', { by: 'terminal', outcome: 'answered' })
    expect((await sock('GET', '/ask/toolu_1/wait?session=s1')).status).toBe(409) // refused: nothing is listening
    expect(await answer('toolu_1', { answer: 1, from: 'phone' })).toMatchObject({ status: 409 })
  })

  it('emits ask and ask-done into the session’s stream, and since= catches up on them', async () => {
    const live = sse('/api/s/s1/events')
    await live.until(() => live.named('version').length === 1)
    await publish()
    expect(await live.until(() => live.named('ask').length === 1)).toBe(true)
    expect(live.named('ask')[0]!.data).toMatchObject({ id: 'toolu_1', kind: 'question', state: 'open' })
    await sock('POST', '/ask/toolu_1/done', { by: 'terminal', outcome: 'answered' })
    expect(await live.until(() => live.named('ask-done').length === 1)).toBe(true)
    expect(live.named('ask-done')[0]!.data).toEqual({ id: 'toolu_1', by: 'terminal', outcome: 'answered' })
    live.close()

    // a page that last saw the ingest (seq) reconnects: it gets both, in order
    const seq = (await call('GET', '/api/s/s1/index')).json.seq
    const late = sse(`/api/s/s1/events?since=${seq}`)
    expect(await late.until(() => late.named('ask-done').length >= 1)).toBe(true)
    expect(late.frames.filter(f => f.event === 'ask' || f.event === 'ask-done').map(f => f.event)).toEqual(['ask', 'ask-done'])
    late.close()
  })

  it('does not replay asks to a client that is ahead of them', async () => {
    await publish()
    await sock('POST', '/ask/toolu_1/done', { by: 'terminal' })
    await sock('POST', '/ingest', { session: 's1', base: 1, from: 2, messages: [user('more'), asst('ok')] })
    const seq = (await call('GET', '/api/s/s1/index')).json.seq
    const c = sse(`/api/s/s1/events?since=${seq}`)
    await sleep(150)
    expect(c.named('ask')).toEqual([])
    c.close()
  })

  it('logs asks without the answer text', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    await answer('toolu_1', { answer: 'SECRET-ANSWER-TEXT', from: 'phone' })
    await w.ended
    const all = logged.join('\n')
    expect(all).toContain('ask answer session=s1 id=toolu_1 from=phone: ok')
    expect(all).not.toContain('SECRET-ANSWER-TEXT')
    expect(all).not.toContain(d.token)
  })
})

describe('3.3 the all-sessions stream', () => {
  it('delivers an ask from a session with no page open within 1 s, then its closing', async () => {
    const s = sse('/api/asks/events')
    await s.until(() => s.status() === 200)
    const t0 = Date.now()
    await sock('POST', '/ask', { session: 'nobody-watches', id: 'toolu_9', kind: 'permission', payload: { tool: 'Bash', summary: 'rm -rf build' }, answerable: true })
    expect(await s.until(() => s.named('ask').length === 1, 1000)).toBe(true)
    expect(Date.now() - t0).toBeLessThan(1000)
    expect(s.named('ask')[0]!.data).toEqual({ session: 'nobody-watches', ask: { id: 'toolu_9', kind: 'permission', answerable: true, openedAt: expect.any(Number), summary: 'Bash: rm -rf build' } })
    await sock('POST', '/ask/toolu_9/done', { by: 'terminal', outcome: 'allowed' })
    expect(await s.until(() => s.named('ask-done').length === 1)).toBe(true)
    expect(s.named('ask-done')[0]!.data).toEqual({ session: 'nobody-watches', id: 'toolu_9', by: 'terminal', outcome: 'allowed' })
    s.close()
  })

  it('tells a follower that connects later what is open now', async () => {
    await publish('toolu_a')
    await publish('toolu_b')
    const s = sse('/api/asks/events')
    expect(await s.until(() => s.named('ask').length === 2)).toBe(true)
    s.close()
  })

  it('needs the token', async () => {
    const s = sse('/api/asks/events', { cookie: false })
    await s.until(() => s.status() !== 0)
    expect(s.status()).toBe(401)
  })
})

describe('3.4 proxy access with a Bearer token', () => {
  it('serves the data API with the token in a header and no cookie', async () => {
    const idx = await call('GET', '/api/s/s1/index', proxy())
    expect(idx.status).toBe(200)
    expect(idx.json.protocol).toEqual(PROTOCOL)
    expect((await call('GET', '/api/s/s1/t/1', proxy())).status).toBe(200)
    const s = sse('/api/s/s1/events', { cookie: false, bearer: d.token })
    expect(await s.until(() => s.status() === 200 && s.frames.length > 0)).toBe(true)
    s.close()
  })

  it('lets a Bearer write skip the custom header and Origin', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    expect((await answer('toolu_1', { answer: 1, from: 'phone' }, proxy())).status).toBe(200)
    await w.ended
  })

  it('refuses a wrong token, and a request with both an Origin and the Bearer token', async () => {
    expect((await call('GET', '/api/s/s1/index', { ...proxy(), bearer: 'wrong' })).status).toBe(401)
    const r = await call('GET', '/api/s/s1/index', { ...proxy(), origin: 'http://evil.example' })
    expect(r.status).toBe(403)
    // even the daemon's own origin
    expect((await call('GET', '/api/s/s1/index', { ...proxy(), origin: `http://127.0.0.1:${d.port}` })).status).toBe(403)
    expect(logged.join('\n')).not.toContain(d.token)
  })

  it('keeps the Host check with a Bearer token', async () => {
    expect((await call('GET', '/api/s/s1/index', { ...proxy(), host: 'evil.example' })).status).toBe(403)
    expect((await call('GET', '/api/s/s1/index', { ...proxy(), host: `127.0.0.1:${d.port + 1}` })).status).toBe(403)
  })

  it('does not take the Bearer token for the pages', async () => {
    expect((await call('GET', '/s/s1', proxy())).status).toBe(401)
  })

  it('refuses a cross-site answer: no cookie, wrong Origin or no header; the ask stays open', async () => {
    await publish()
    const w = wait('toolu_1')
    await sleep(50)
    const body = { answer: 'pwn', from: 'phone' }
    expect((await answer('toolu_1', body, { cookie: false, origin: 'http://evil.example' })).status).toBe(401)
    expect((await answer('toolu_1', body, { origin: 'http://evil.example' })).status).toBe(403)
    expect((await answer('toolu_1', body, { origin: null })).status).toBe(403)
    expect((await answer('toolu_1', body, { mdp: false })).status).toBe(403)
    expect((await call('GET', '/api/s/s1/index')).json.asks[0].state).toBe('open')
    // nothing was sent to the mod: the genuine answer still wins
    expect((await answer('toolu_1', { answer: 'real', from: 'desktop' })).status).toBe(200)
    expect(JSON.parse((await w.ended)[0]!).answer).toBe('real')
  })

  it('answers GET /api/s/<id>/status with known, live and title', async () => {
    expect((await call('GET', '/api/s/s1/status', proxy())).json).toEqual({ known: true, live: true, title: expect.any(String) })
    expect((await call('GET', '/api/s/nope/status', proxy())).json).toEqual({ known: false, live: false, title: null })
  })

  it('status: a session on disk that has not pushed since the daemon started is known but not live', async () => {
    routes.close()
    await d.close()
    await start()
    expect((await call('GET', '/api/s/s1/status', proxy())).json).toMatchObject({ known: true, live: false })
    await publish()
    expect((await call('GET', '/api/s/s1/status', proxy())).json).toMatchObject({ known: true, live: true })
  })
})
