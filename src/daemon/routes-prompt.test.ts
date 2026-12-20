// The page's side of the prompt bridge: /api/s/<id>/draft, /submit, the `draft` SSE event and `prompt` on the index.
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
import * as fx from './attachment-fixtures.ts'
import { parse } from '../shared/attachment-block.ts'

import { BridgeError } from './bridge-error.ts'
import type { PromptBackend, PromptDraftEvent } from './routes.ts'
import type { DraftState, OpsInfo } from '../shared/prompt-protocol.ts'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const PLUGIN_OPS: OpsInfo = { read: 'plugin', fill: 'plugin', submit: 'plugin', steer: null }
const NO_OPS: OpsInfo = { read: null, fill: null, submit: null, steer: null }

/** An in-memory stand-in for the bridge client: drafts with revisions (SPEC 6.2) per session, and the calls it saw. */
class FakeBackend implements PromptBackend {
  up = true
  drafts = new Map<string, DraftState>()
  opsOf = new Map<string, OpsInfo>([['s1', PLUGIN_OPS]])
  calls: { op: string; session: string; text?: string }[] = []
  failWith?: BridgeError
  private subs = new Set<(e: PromptDraftEvent) => void>()
  connected() { return this.up }
  ops(session: string) { return this.up ? this.opsOf.get(session) : undefined }
  subscribe(fn: (e: PromptDraftEvent) => void) { this.subs.add(fn); return () => { this.subs.delete(fn) } }
  private need() { if (!this.up) throw new BridgeError('unavailable', 'not connected to agents-bridge') }
  cur(session: string): DraftState { return this.drafts.get(session) ?? { text: '', rev: 0 } }
  /** a write from someone else (an editor): emits like the bridge's draft.changed */
  write(session: string, text: string, by: string): void {
    this.drafts.set(session, { text, rev: this.cur(session).rev + 1 })
    this.emit(session, by)
  }
  emit(session: string, by?: string): void {
    const d = this.cur(session)
    for (const f of this.subs) f({ session, data: { ...d, ops: this.opsOf.get(session) ?? NO_OPS, ...(by ? { by } : {}) } })
  }
  async draftGet(session: string) { this.need(); return { agent: `session:${session}`, ...this.cur(session), ops: this.opsOf.get(session) ?? NO_OPS } }
  async draftPut(session: string, text: string, base: number, force?: boolean) {
    this.need()
    const c = this.cur(session)
    if (text === c.text) return c
    if (base !== c.rev && !force) throw new BridgeError('conflict', 'stale base', c)
    this.drafts.set(session, { text, rev: c.rev + 1 })
    this.emit(session, 'mdp-viewer')
    return this.cur(session)
  }
  private async send(op: string, session: string, text?: string): Promise<DraftState> {
    this.need()
    const t = text ?? this.cur(session).text
    if (!t.trim()) throw new BridgeError('bad_request', 'nothing to send')
    if (op === 'steer' && !this.ops(session)?.steer) throw new BridgeError('unsupported', 'no adapter can steer this agent')
    if (this.failWith) throw this.failWith
    this.calls.push({ op, session, text: t })
    this.drafts.set(session, { text: '', rev: this.cur(session).rev + 1 })
    this.emit(session, 'mdp-viewer')
    return this.cur(session)
  }
  submit(session: string, text?: string) { return this.send('submit', session, text) }
  steer(session: string, text?: string) { return this.send('steer', session, text) }
}

let dir: string, d: Daemon, routes: Routes, backend: FakeBackend, logged: string[]

beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  logged = []
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000, log: l => logged.push(l) })
  backend = new FakeBackend()
  routes = registerRoutes(d, { log: l => logged.push(l), store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000, prompt: backend })
  await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

interface Opts { cookie?: boolean; mdp?: boolean; origin?: string | null; body?: unknown; query?: string }
function call(method: 'GET' | 'POST', p: string, o: Opts = {}): Promise<{ status: number; json: any }> {
  const { cookie = true, mdp = true, origin = `http://127.0.0.1:${d.port}` } = o
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}` }
  if (cookie) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  if (mdp) headers['x-mdp'] = '1'
  if (origin !== null) headers.origin = origin
  const body = o.body === undefined ? undefined : JSON.stringify(o.body)
  if (body) { headers['content-type'] = 'application/json'; headers['content-length'] = String(Buffer.byteLength(body)) }
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p + (o.query ?? ''), headers }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => { let json: any = t; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode!, json }) })
    })
    r.on('error', reject)
    r.end(body)
  })
}
const get = (o?: Opts) => call('GET', '/api/s/s1/draft', o)
const put = (body: unknown, o: Opts = {}) => call('POST', '/api/s/s1/draft', { ...o, body })
const submit = (body: unknown, o: Opts = {}) => call('POST', '/api/s/s1/submit', { ...o, body })

describe('cookie and logs', () => {
  it('the cookie is named by port, so another daemon on 127.0.0.1 cannot overwrite it; a refusal says why', async () => {
    const other = `${COOKIE}_${d.port + 1}=someone-elses-token; ${COOKIE}=old-unscoped`
    expect((await call('GET', '/api/s/s1/draft', { cookie: false, ...{} }))).toMatchObject({ status: 401 })
    const both = await new Promise<number>((res, rej) => {
      const q = http.request({ host: '127.0.0.1', port: d.port, path: '/api/s/s1/draft', headers: { host: `127.0.0.1:${d.port}`, 'x-mdp': '1', cookie: `${other}; ${COOKIE}_${d.port}=${d.token}` } }, r => { r.resume(); res(r.statusCode!) })
      q.on('error', rej); q.end()
    })
    expect(both).toBe(200)
    expect(logged.some(l => l.includes(`no ${COOKIE}_${d.port} cookie`))).toBe(true)
    expect(logged.join('\n')).not.toContain(d.token)
  })

  it('logs each page request with its outcome, and never the draft text', async () => {
    await put({ text: 'secret words', base: 0 })
    await submit({})
    backend.up = false
    await submit({ text: 'more secret' })
    const all = logged.join('\n')
    expect(all).toMatch(/page draft\.put base=0 len=12 session=s1: ok rev=1/)
    expect(all).toMatch(/page submit session=s1: ok/)
    expect(all).toMatch(/page submit len=11 session=s1: 503 unavailable/)
    expect(all).not.toContain('secret')
  })
})

describe('draft routes', () => {
  it('GET returns the draft and the ops; POST writes it', async () => {
    expect(await get()).toMatchObject({ status: 200, json: { text: '', rev: 0, ops: PLUGIN_OPS } })
    expect(await put({ text: 'hello', base: 0 })).toMatchObject({ status: 200, json: { text: 'hello', rev: 1 } })
    expect((await get()).json).toMatchObject({ text: 'hello', rev: 1 })
    expect(backend.cur('s1')).toEqual({ text: 'hello', rev: 1 })
  })

  it('a stale write is a 409 with the current text and revision; force overrides', async () => {
    await put({ text: 'one', base: 0 })
    backend.write('s1', 'two (from the editor)', 'kvim')
    expect(await put({ text: 'mine', base: 1 })).toMatchObject({ status: 409, json: { error: 'conflict', text: 'two (from the editor)', rev: 2 } })
    expect((await get()).json.text).toBe('two (from the editor)')
    expect(await put({ text: 'mine', base: 1, force: true })).toMatchObject({ status: 200, json: { text: 'mine', rev: 3 } })
  })

  it('503 while the bridge is unreachable, and the draft is untouched', async () => {
    backend.up = false
    expect(await get()).toMatchObject({ status: 503, json: { error: 'unavailable' } })
    expect(await put({ text: 'x', base: 0 })).toMatchObject({ status: 503, json: { error: 'unavailable' } })
    expect(await submit({ text: 'x' })).toMatchObject({ status: 503, json: { error: 'unavailable' } })
    expect(backend.cur('s1').rev).toBe(0)
  })

  it('rejects a request without the X-MDP header, with nothing changed', async () => {
    expect((await put({ text: 'x', base: 0 }, { mdp: false })).status).toBe(403)
    expect((await submit({ text: 'x' }, { mdp: false })).status).toBe(403)
    expect((await get({ mdp: false })).status).toBe(403)
    expect(backend.cur('s1').rev).toBe(0)
    expect(backend.calls).toEqual([])
  })

  it('rejects a wrong or missing Origin on writes', async () => {
    for (const origin of ['http://evil.example', `http://127.0.0.1:${d.port + 1}`, 'null', `https://127.0.0.1:${d.port}`, null]) {
      expect((await put({ text: 'x', base: 0 }, { origin })).status, String(origin)).toBe(403)
      expect((await submit({ text: 'x' }, { origin })).status, String(origin)).toBe(403)
    }
    expect(backend.cur('s1').rev).toBe(0)
    expect(backend.calls).toEqual([])
    // the address it was reached on is accepted, whichever of the allowed hosts that is
    const r = await new Promise<number>(res => {
      const q = http.request({ host: '127.0.0.1', port: d.port, method: 'POST', path: '/api/s/s1/draft', headers: { host: `localhost:${d.port}`, origin: `http://localhost:${d.port}`, 'x-mdp': '1', cookie: `${COOKIE}_${d.port}=${d.token}`, 'content-type': 'application/json' } }, r => { r.resume(); res(r.statusCode!) })
      q.end(JSON.stringify({ text: 'x', base: 0 }))
    })
    expect(r).toBe(200)
  })

  it('needs the cookie: no cookie, even with the token in the query, is rejected', async () => {
    expect((await get({ cookie: false })).status).toBe(401)
    expect((await get({ cookie: false, query: `?k=${d.token}` })).status).toBe(401)
    expect((await put({ text: 'x', base: 0 }, { cookie: false, query: `?k=${d.token}` })).status).toBe(401)
    expect((await submit({ text: 'x' }, { cookie: false, query: `?k=${d.token}` })).status).toBe(401)
    expect(backend.cur('s1').rev).toBe(0)
    expect(backend.calls).toEqual([])
  })

  it('bad bodies are 400', async () => {
    expect((await put({ text: 5, base: 0 })).status).toBe(400)
    expect((await put({ text: 'x' })).status).toBe(400)
    expect((await submit({ mode: 'shout' })).status).toBe(400)
  })
})

describe('submit route', () => {
  it('sends the draft and clears it with a new revision', async () => {
    await put({ text: 'do it', base: 0 })
    expect(await submit({ mode: 'submit' })).toMatchObject({ status: 200, json: { text: '', rev: 2 } })
    expect(backend.calls).toEqual([{ op: 'submit', session: 's1', text: 'do it' }])
  })

  it('sends the given text instead of the draft', async () => {
    await submit({ text: 'explicit', mode: 'submit' })
    expect(backend.calls[0]!.text).toBe('explicit')
  })

  it('steer without the op is a 400, nothing sent, draft kept', async () => {
    await put({ text: 'steer me', base: 0 })
    expect(await submit({ mode: 'steer' })).toMatchObject({ status: 400, json: { error: 'unsupported' } })
    expect(backend.calls).toEqual([])
    expect(backend.cur('s1').text).toBe('steer me')
  })

  it('steer goes through when the agent can', async () => {
    backend.opsOf.set('s1', { ...PLUGIN_OPS, steer: 'plugin' })
    await submit({ text: 'now', mode: 'steer' })
    expect(backend.calls).toEqual([{ op: 'steer', session: 's1', text: 'now' }])
  })

  it('a refused submit keeps the draft and says why', async () => {
    backend.failWith = new BridgeError('not_applied', 'a dialog is open', { reason: 'a dialog is open' })
    await put({ text: 'keep me', base: 0 })
    expect(await submit({ mode: 'submit' })).toMatchObject({ status: 422, json: { error: 'not_applied', message: 'a dialog is open' } })
    expect(backend.cur('s1')).toEqual({ text: 'keep me', rev: 1 })
  })

  it('a missing driver or an expired round trip is a 503', async () => {
    for (const code of ['no_driver', 'expired'] as const) {
      backend.failWith = new BridgeError(code, code)
      expect((await submit({ text: 'x' })).status, code).toBe(503)
    }
  })

  it('nothing to send is a 400', async () => {
    expect((await submit({ mode: 'submit' })).status).toBe(400)
  })
})

describe('submit with attachments (prompt-attachments D8)', () => {
  const up = async (name: string, bytes: Buffer, sid = 's1') => (await routes.attachments.put(sid, name, (async function* () { yield bytes })())).id
  const root = () => path.join(dir, 's')
  const pathOf = (sid: string, id: string, ext: string) => `${root()}/${sid}/attachments/${id}.${ext}`

  it('sends the text followed by a block naming both files, and marks them sent', async () => {
    const a = await up('wiring.png', fx.png(4, 4)), b = await up('server.log', fx.log())
    const r = await submit({ mode: 'submit', text: 'compare these', attachments: [a, b] })
    expect(r.status).toBe(200)
    expect(backend.calls).toHaveLength(1)
    const sent = backend.calls[0]!.text!
    expect(sent.startsWith('compare these\n\n<mdp-attachments>\n')).toBe(true)
    expect(sent).toContain(`- "wiring.png" (image/png, ${fx.png(4, 4).length} bytes): ${pathOf('s1', a, 'png')}`)
    expect(sent).toContain(`- "server.log" (text/plain, ${fx.log().length} bytes): ${pathOf('s1', b, 'txt')}`)
    expect(parse(sent, root(), 's1')!.attachments.map(x => x.id)).toEqual([a, b])
    expect((await routes.attachments.get('s1', a))!.entry.lastSentAt).toBeTypeOf('number')
    expect(logged.join('\n')).not.toContain('wiring') // names never reach the log
  })

  it('no text field: the draft\'s text followed by the block', async () => {
    const a = await up('a.png', fx.png())
    await put({ text: 'from the draft', base: 0 })
    await submit({ mode: 'submit', attachments: [a] })
    const sent = backend.calls[0]!.text!
    expect(sent.startsWith('from the draft\n\n<mdp-attachments>')).toBe(true)
    expect(backend.cur('s1').text).toBe('')
  })

  it('an empty text with one id is the block alone, even when a draft exists', async () => {
    const a = await up('a.pdf', fx.pdf())
    await put({ text: 'a draft that must not leak in', base: 0 })
    await submit({ mode: 'submit', text: '', attachments: [a] })
    const sent = backend.calls[0]!.text!
    expect(sent.startsWith('<mdp-attachments>\n')).toBe(true)
    expect(sent).not.toContain('draft')
    expect(parse(sent, root(), 's1')).toMatchObject({ text: '', attachments: [{ kind: 'pdf' }] })
  })

  it('steer carries the block too', async () => {
    backend.opsOf.set('s1', { ...PLUGIN_OPS, steer: 'plugin' })
    const a = await up('a.png', fx.png())
    await submit({ mode: 'steer', text: 'look at this now', attachments: [a] })
    expect(backend.calls[0]).toMatchObject({ op: 'steer' })
    expect(backend.calls[0]!.text).toContain('<mdp-attachments>')
  })

  it('11 ids are refused with nothing forwarded; so are a bad id and a non-array', async () => {
    const ids = Array.from({ length: 11 }, (_, i) => i.toString(16).repeat(32))
    expect(await submit({ text: 'x', attachments: ids })).toMatchObject({ status: 400, json: { error: 'bad_request', reason: 'too_many_attachments' } })
    expect((await submit({ text: 'x', attachments: ['nope'] })).status).toBe(400)
    expect((await submit({ text: 'x', attachments: 'a'.repeat(32) })).status).toBe(400)
    expect(backend.calls).toEqual([])
  })

  it('ten ids are accepted; repeated ids count once', async () => {
    const a = await up('a.png', fx.png())
    expect((await submit({ text: 'x', attachments: [a, a, a] })).status).toBe(200)
    expect(backend.calls[0]!.text!.match(/^- "/gm)).toHaveLength(1)
  })

  it('a foreign session\'s id is refused as unknown and nothing is forwarded', async () => {
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's2', base: 0, from: 0, messages: [user('x')] }, 20000)
    const other = await up('t.png', fx.png(7, 7), 's2')
    expect(await submit({ text: 'x', attachments: [other] })).toMatchObject({ status: 400, json: { error: 'bad_request', reason: 'unknown_attachment' } })
    expect(await submit({ text: 'x', attachments: ['0'.repeat(32)] })).toMatchObject({ status: 400 })
    expect(backend.calls).toEqual([])
  })

  it('a refused send leaves the attachments unsent and the draft alone', async () => {
    const a = await up('a.png', fx.png())
    backend.failWith = new BridgeError('not_applied', 'a dialog is open')
    await put({ text: 'keep', base: 0 })
    expect((await submit({ text: 'x', attachments: [a] })).status).toBe(422)
    expect((await routes.attachments.get('s1', a))!.entry.lastSentAt).toBeUndefined()
    expect(backend.cur('s1').text).toBe('keep')
  })

  it('a text-only body is forwarded exactly as before, with or without an empty attachments list', async () => {
    await submit({ mode: 'submit', text: '  keep my spacing \n' })
    await submit({ mode: 'submit', text: 'again', attachments: [] })
    expect(backend.calls.map(c => c.text)).toEqual(['  keep my spacing \n', 'again'])
  })

  it('a slash command with attachments is refused, also from the draft and after leading spaces; nothing is sent or marked', async () => {
    const a = await up('a.png', fx.png())
    for (const text of ['/review', '  /compact now']) {
      expect(await submit({ text, attachments: [a] })).toMatchObject({ status: 400, json: { error: 'bad_request', reason: 'command_with_attachments' } })
    }
    await put({ text: '/review', base: 0 })
    expect(await submit({ mode: 'submit', attachments: [a] })).toMatchObject({ status: 400, json: { reason: 'command_with_attachments' } })
    expect(backend.calls).toEqual([])
    expect((await routes.attachments.get('s1', a))!.entry.lastSentAt).toBeUndefined()
    // a command alone, and a text with a "/" later, still go
    expect((await submit({ text: '/review' })).status).toBe(200)
    expect((await submit({ text: 'see a/b', attachments: [a] })).status).toBe(200)
  })
})

describe('draft events and the index', () => {
  const open = () => {
    let text = ''
    const req = http.get({ host: '127.0.0.1', port: d.port, path: '/api/s/s1/events', headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => { res.setEncoding('utf8'); res.on('data', c => (text += c)) })
    return { drafts: () => [...text.matchAll(/event: draft\ndata: (.*)\n/g)].map(m => JSON.parse(m[1]!)), ready: () => text.includes('event: version'), close: () => req.destroy() }
  }

  it('the events stream carries `draft` when the draft changes, by anyone', async () => {
    const ev = open()
    for (let i = 0; i < 100 && !ev.ready(); i++) await sleep(5)
    await put({ text: 'from the page', base: 0 })
    backend.write('s1', 'from kvim', 'kvim')
    for (let i = 0; i < 100 && ev.drafts().length < 2; i++) await sleep(5)
    ev.close()
    expect(ev.drafts()).toEqual([
      { text: 'from the page', rev: 1, ops: PLUGIN_OPS, changedBy: 'mdp-viewer' },
      { text: 'from kvim', rev: 2, ops: PLUGIN_OPS, changedBy: 'kvim' },
    ])
  })

  it('an event for another session does not reach this page', async () => {
    const ev = open()
    for (let i = 0; i < 100 && !ev.ready(); i++) await sleep(5)
    backend.write('other', 'not yours', 'kvim')
    backend.write('s1', 'yours', 'kvim')
    for (let i = 0; i < 100 && ev.drafts().length < 1; i++) await sleep(5)
    await sleep(50)
    ev.close()
    expect(ev.drafts().map(x => x.text)).toEqual(['yours'])
  })

  it('the index carries ops and reachability, and its validator follows them', async () => {
    const a = await call('GET', '/api/s/s1/index')
    expect(a.json.prompt).toEqual({ reachable: true, ops: PLUGIN_OPS })
    backend.opsOf.set('s1', NO_OPS)
    const b = await call('GET', '/api/s/s1/index')
    expect(b.json.prompt).toEqual({ reachable: false, ops: NO_OPS })
    expect(b.status).toBe(200)
  })

  it('disconnected, or a session the bridge knows nothing about, is not reachable', async () => {
    backend.up = false
    expect((await call('GET', '/api/s/s1/index')).json.prompt).toMatchObject({ reachable: false })
    backend.up = true
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's2', base: 0, from: 0, messages: [user('x')] }, 20000)
    expect((await call('GET', '/api/s/s2/index')).json.prompt).toMatchObject({ reachable: false })
  })
})

describe('no backend', () => {
  it('the draft routes do not exist and the index has no prompt', async () => {
    routes.close()
    await d.close()
    d = await createDaemon({ runDir: path.join(dir, 'r2'), version: '1.0.0', idleMs: 60000 })
    routes = registerRoutes(d, { store: new SessionStore({ root: path.join(dir, 's') }), webRoot: path.join(dir, 'w'), styleMs: 5000, fileMs: 5000 })
    expect((await call('GET', '/api/s/s1/draft')).status).toBe(404)
    expect((await call('GET', '/api/s/s1/index')).json.prompt).toBeUndefined()
  })
})
