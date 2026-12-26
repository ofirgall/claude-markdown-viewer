// The composer's nvim routes and the life of its processes (composer-nvim tasks 4.1-4.4): a fake starter and clock for the
// rules, a few runs against a real `nvim --clean`.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type PromptBackend, type RouteOptions, type Routes } from './routes.ts'
import { EVICT_IDLE_MS, HOLD_MS, IDLE_MS, PAGE_GONE_MS, type Clock } from './nvim-routes.ts'
import { NvimError } from './nvim-process.ts'
import type { SessionOptions } from './nvim-session.ts'
import { BridgeError } from './bridge-error.ts'
import { SessionStore } from './store.ts'
import { COOKIE } from './http.ts'
import { sockRequest } from './socket.ts'
import { sockPathOf } from './run.ts'
import { asst, user } from './test-fixtures.ts'
import { SSE_NAMES, type Transport } from '../web/conversation/data/transport.ts'
import { connectEvents } from '../web/conversation/data/sse.ts'
import type { NvimAnswer, NvimState } from '../shared/nvim-protocol.ts'

const hasNvim = (() => { try { execFileSync('nvim', ['--version'], { stdio: 'ignore' }); return true } catch { return false } })()
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const until = async (ok: () => unknown, ms = 5000) => {
  const end = Date.now() + ms
  while (!await ok()) { if (Date.now() > end) throw new Error('timed out waiting'); await sleep(10) }
}
const alive = (pid: number) => { try { process.kill(pid, 0); return true } catch { return false } }

class FakeClock implements Clock {
  t = 1_000_000
  private timers = new Set<{ at: number; fn: () => void }>()
  now() { return this.t }
  setTimeout(fn: () => void, ms: number) { const x = { at: this.t + ms, fn }; this.timers.add(x); return x }
  clearTimeout(x: unknown) { this.timers.delete(x as never) }
  advance(ms: number) {
    const to = this.t + ms
    for (;;) {
      const next = [...this.timers].filter(x => x.at <= to).sort((a, b) => a.at - b.at)[0]
      if (!next) break
      this.timers.delete(next); this.t = next.at; next.fn()
    }
    this.t = to
  }
}

const stateOf = (text: string, rev: number): NvimState => ({
  rev, text, cursor: text.length, selection: null, mode: 'insert', blocking: false, pending: '', recording: '', rows: [],
  scroll: { top: 0, total: 1 }, at: null, cmdline: null, messages: [], floats: [], alt: { normal: [], insert: [], visual: [] },
})

/** Keys are appended to the text; nothing else does anything. */
class FakeNvim {
  pid = 1
  text: string
  rev = 1
  inputs: unknown[] = []
  closed = false
  failWith?: Error
  delay = 0
  opts: SessionOptions
  constructor(opts: SessionOptions) { this.opts = opts; this.text = opts.start.text }
  async input({ seq, items }: { seq: number; items: any[] }): Promise<NvimAnswer> {
    if (this.delay) await sleep(this.delay)
    if (this.failWith) throw this.failWith
    this.inputs.push(items)
    for (const i of items) if (i.t === 'key') this.text += i.keys
    return { seq, state: stateOf(this.text, ++this.rev) }
  }
  async state() { return stateOf(this.text, ++this.rev) }
  async close() { this.closed = true }
}

class Bridge implements Partial<PromptBackend> {
  cur = { text: '', rev: 0 }
  puts = 0
  connected() { return true }
  ops() { return undefined }
  subscribe() { return () => {} }
  async draftPut(_s: string, text: string, base: number, force?: boolean) {
    this.puts++
    if (base !== this.cur.rev && !force) throw new BridgeError('conflict', 'stale base', this.cur)
    return this.cur = { text, rev: this.cur.rev + 1 }
  }
}

let dir: string, run: string, cwd: string, d: Daemon, routes: Routes, logged: string[], clock: FakeClock, fakes: FakeNvim[], bridge: Bridge
let failStart: Error | undefined
const streams: http.ClientRequest[] = []

async function ingest(session: string, options: Record<string, unknown>) {
  const meta = { title: 't', id: session, workspace: cwd, branch: null, repoUrl: null, pr: null }
  await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session, base: 0, from: 0, messages: [user('hi'), asst('hello')], options, meta }, 20000)
}

async function boot(o: Partial<RouteOptions> = {}) {
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  for (const f of ['conversation.html', 'document.html']) fs.writeFileSync(path.join(web, f), '<!doctype html>')
  d = await createDaemon({ runDir: run, version: '1.0.0', idleMs: 60000, log: l => logged.push(l) })
  routes = registerRoutes(d, {
    log: l => logged.push(l), store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 60000, fileMs: 60000,
    prompt: bridge as unknown as PromptBackend,
    nvim: { clock, start: async opts => { if (failStart) throw failStart; const f = new FakeNvim(opts); fakes.push(f); return f } }, ...o,
  })
}

beforeEach(() => {
  dir = fs.realpathSync(fs.mkdtempSync('/tmp/mdp'))
  run = path.join(dir, 'r'); cwd = path.join(dir, 'work')
  fs.mkdirSync(cwd)
  logged = []; fakes = []; failStart = undefined
  clock = new FakeClock(); bridge = new Bridge()
})
afterEach(async () => {
  for (const s of streams.splice(0)) s.destroy()
  routes.close()
  await routes.nvim.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

interface Opts { cookie?: boolean; mdp?: boolean; origin?: string | null; bearer?: boolean; body?: unknown; raw?: string }
function call(method: string, p: string, o: Opts = {}): Promise<{ status: number; json: any }> {
  const { cookie = true, mdp = true, origin = `http://127.0.0.1:${d.port}` } = o
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}` }
  if (cookie) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  if (mdp) headers['x-mdp'] = '1'
  if (origin !== null) headers.origin = origin
  if (o.bearer) headers.authorization = `Bearer ${d.token}`
  const body = o.raw ?? (o.body === undefined ? undefined : JSON.stringify(o.body))
  if (body) { headers['content-type'] = 'application/json'; headers['content-length'] = String(Buffer.byteLength(body)) }
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p, headers }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => { let json: any = t; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode!, json }) })
    })
    r.on('error', reject)
    r.end(body)
  })
}

const PAGE = 'page-aaaaaaaa'
const start = (session = 's1', body: Record<string, unknown> = {}, o: Opts = {}) =>
  call('POST', `/api/s/${session}/nvim`, { ...o, body: { cols: 40, maxRows: 8, text: '', page: PAGE, ...body } })
const input = (id: string, body: unknown, session = 's1', o: Opts = {}) => call('POST', `/api/s/${session}/nvim/${id}/input`, { ...o, body })
const read = (id: string, session = 's1', o: Opts = {}) => call('GET', `/api/s/${session}/nvim/${id}`, o)
const drop = (id: string, session = 's1', o: Opts = {}) => call('DELETE', `/api/s/${session}/nvim/${id}`, o)
const keys = (keys: string) => [{ t: 'key', keys }]

/** The page's event stream: the `nvim` events it gets. */
function events(session = 's1', page: string | null = PAGE) {
  const got: any[] = []
  let text = ''
  const r = http.request({ host: '127.0.0.1', port: d.port, path: `/api/s/${session}/events${page ? `?page=${page}` : ''}`, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
    res.on('data', c => {
      text += c
      for (let i; (i = text.indexOf('\n\n')) >= 0; text = text.slice(i + 2)) {
        const m = /^event: nvim\ndata: (.*)$/.exec(text.slice(0, i))
        if (m) got.push(JSON.parse(m[1]!))
      }
    })
    res.on('error', () => {})
  })
  r.on('error', () => {})
  r.end()
  streams.push(r)
  return { got, ready: until(() => routes.hub.clients(session) > 0).then(() => sleep(20)), close: async () => { const n = routes.hub.clients(session); r.destroy(); await until(() => routes.hub.clients(session) < n) } }
}

const vim = async (options: Record<string, unknown> = { vimMode: true }) => { await boot(); await ingest('s1', options) }

describe('access (4.1)', () => {
  it('404 and nothing started unless the options turn vim mode on; "on" counts', async () => {
    await boot()
    await ingest('s1', { vimMode: false })
    await ingest('s2', {})
    await ingest('s3', { vimMode: 'on' })
    for (const s of ['s1', 's2', 'nobody']) {
      expect((await start(s)).status).toBe(404)
      expect((await read('0'.repeat(32), s)).status).toBe(404)
      expect((await drop('0'.repeat(32), s)).status).toBe(404)
      expect((await input('0'.repeat(32), { seq: 1, items: [] }, s)).status).toBe(404)
    }
    expect(fakes).toHaveLength(0)
    expect((await start('s3')).status).toBe(201)
    expect((await call('GET', '/api/s/s3/index')).json.vim).toBe(true)
    expect((await call('GET', '/api/s/s1/index')).json.vim).toBeUndefined()
  })

  it('refuses a Bearer token, a missing cookie or header and another Origin on every route', async () => {
    await vim()
    const id = (await start()).json.id
    const cases: [Opts, number][] = [
      [{ bearer: true, cookie: false, mdp: false, origin: null }, 403], [{ bearer: true, origin: null }, 403],
      [{ cookie: false }, 401], [{ mdp: false }, 403], [{ origin: 'http://evil.example' }, 403], [{ origin: null }, 403],
    ]
    for (const [o, status] of cases) {
      expect((await start('s1', {}, o)).status).toBe(status)
      expect((await input(id, { seq: 1, items: keys('x') }, 's1', o)).status).toBe(status)
      expect((await drop(id, 's1', o)).status).toBe(status)
      // a browser sends no Origin on a same-origin GET
      if (!o.origin && o.origin !== null || o.bearer) expect((await read(id, 's1', o)).status).toBe(status)
    }
    expect((await read(id, 's1', { origin: null })).status).toBe(200)
    expect(fakes).toHaveLength(1)
    expect(fakes[0]!.inputs).toHaveLength(0)
  })

  it('knows an id only in its own session', async () => {
    await vim()
    await ingest('s2', { vimMode: true })
    const id = (await start()).json.id
    expect(id).toMatch(/^[0-9a-f]{32}$/)
    expect((await read(id, 's2')).status).toBe(404)
    expect((await input(id, { seq: 1, items: keys('x') }, 's2')).status).toBe(404)
    expect((await drop(id, 's2')).status).toBe(404)
    expect((await read(id)).status).toBe(200)
    expect((await drop(id)).json).toEqual({ ok: true })
    expect(fakes[0]!.closed).toBe(true)
    expect((await read(id)).status).toBe(404)
  })

  it('takes the command from the options alone, and the session\'s directory', async () => {
    await vim({ vimMode: true, nvimCommand: 'FOO=1 myvim -x' })
    await ingest('s2', { vimMode: true, nvimCommand: '  ' })
    await start('s1', { command: 'evil', nvimCommand: 'evil', cwd: '/' })
    await start('s2')
    expect(fakes.map(f => [f.opts.command, f.opts.cwd])).toEqual([['FOO=1 myvim -x', cwd], ['nvim', cwd]])
    fs.rmSync(cwd, { recursive: true })
    await start('s1')
    expect(fakes[2]!.opts.cwd).toBe((await import('node:os')).homedir())
  })

  it('checks every field', async () => {
    await vim()
    for (const bad of [{ cols: 0 }, { cols: 501 }, { cols: '40' }, { maxRows: 201 }, { text: 1 }, { page: 'x' }, { page: undefined }]) {
      expect((await start('s1', bad)).status, JSON.stringify(bad)).toBe(400)
    }
    expect((await call('POST', '/api/s/s1/nvim', { raw: '[' })).status).toBe(400)
    expect((await start('s1', { text: 'x'.repeat(2_000_001) })).status).toBe(413)
    expect(fakes).toHaveLength(0)
    const id = (await start()).json.id
    const items = [
      { t: 'nope' }, { t: 'key' }, { t: 'text', text: 1 }, { t: 'replace', from: 2, to: 1, text: '' }, { t: 'resize', cols: 501, maxRows: 1 },
      { t: 'mouse', button: 'left', action: 'up', mods: '', row: 0, cell: 0 }, { t: 'mouse', button: 'wheel', action: 'press', mods: '', row: 0, cell: 0 },
      { t: 'mouse', button: 'left', action: 'press', mods: '', row: -1, cell: 0 },
    ]
    for (const item of items) expect((await input(id, { seq: 1, items: [item] })).status, JSON.stringify(item)).toBe(400)
    for (const body of [{ items: [] }, { seq: 0, items: [] }, { seq: 1 }, { seq: 1, items: Array(2001).fill({ t: 'enter' }) }, { seq: 1, items: [], save: {} }, { seq: 1, items: [], save: { base: 0, force: 1 } }]) {
      expect((await input(id, body)).status).toBe(400)
    }
    expect(fakes[0]!.inputs).toHaveLength(0)
    const good = [{ t: 'key', keys: 'a', extra: 1 }, { t: 'mouse', button: 'wheel', action: 'down', mods: 'S', row: 0, cell: 3 }, { t: 'enter' }]
    expect((await input(id, { seq: 1, items: good })).status).toBe(200)
    expect(fakes[0]!.inputs[0]).toEqual([{ t: 'key', keys: 'a' }, good[1], good[2]])
  })

  it('says why a start failed, and why one ended', async () => {
    await vim()
    for (const [err, status, code] of [
      [new NvimError('not-found', 'command not found: kv'), 422, 'command_not_found'], [new NvimError('command', 'nvim command: open quote'), 422, 'bad_command'],
      [new NvimError('rpc', 'E5113: from the config'), 502, 'start_failed'], [new NvimError('timeout', 'nvim did not finish starting'), 504, 'start_failed'],
    ] as const) {
      failStart = err
      expect(await start()).toEqual({ status, json: { error: code, message: err.message } })
    }
    failStart = undefined
    const id = (await start()).json.id
    const page = events()
    await page.ready
    fakes[0]!.opts.onEvent({ type: 'exit', left: true, message: 'nvim was quit' })
    await until(() => page.got.length)
    expect(page.got).toEqual([{ id, type: 'exit', left: true, message: 'nvim was quit' }])
    for (const r of [await read(id), await input(id, { seq: 1, items: [] }), await drop(id)]) expect(r).toEqual({ status: 410, json: { error: 'exited', message: 'nvim was quit', left: true } })
  })

  it('logs starts, ends and statuses, never keys, text or nvim\'s messages', async () => {
    await vim()
    const id = (await start('s1', { text: 'secret-text' })).json.id
    await input(id, { seq: 1, items: keys('secret-keys'), save: { base: 0 } })
    await input(id, { seq: 2, items: keys('secret-more'), save: { base: 9 } })
    fakes[0]!.failWith = new NvimError('rpc', 'secret-message')
    expect((await input(id, { seq: 3, items: [] })).status).toBe(500)
    fakes[0]!.opts.onEvent({ type: 'exit', left: false, message: 'nvim exited: secret-stderr' })
    failStart = new NvimError('rpc', 'secret-config')
    await start()
    const log = logged.join('\n')
    expect(log).toMatch(/nvim\.start session=s1: 201/)
    expect(log).toMatch(/draft\.put base=9 len=\d+ \(nvim\) session=s1: conflict/)
    expect(log).toMatch(/nvim end session=s1: exited/)
    expect(log).not.toContain('secret')
    expect(log).not.toContain(d.token)
  })
})

describe('events (4.2)', () => {
  it('sends a late state unbuffered, and a reconnected page reads the state instead', async () => {
    await vim()
    const id = (await start()).json.id
    const first = events()
    await first.ready
    fakes[0]!.opts.onEvent({ type: 'state', state: stateOf('late', 7), leave: true })
    await until(() => first.got.length)
    expect(first.got).toEqual([{ id, type: 'state', state: stateOf('late', 7), leave: true }])
    await first.close()
    fakes[0]!.text = 'now'
    const second = events()
    await second.ready
    expect(second.got).toEqual([])
    expect((await read(id)).json.text).toBe('now')
    expect(SSE_NAMES).toContain('nvim')
  })
  it('goes to the page that owns the nvim, not to another tab or a client without a page', async () => {
    await vim()
    await start()
    const [mine, tab, host] = [events(), events('s1', 'another-tab-1'), events('s1', null)]
    await until(() => routes.hub.clients('s1') === 3)
    await sleep(20)
    fakes[0]!.opts.onEvent({ type: 'state', state: stateOf('secret', 7) })
    fakes[0]!.opts.onEvent({ type: 'exit', left: false, message: 'gone' })
    await until(() => mine.got.length === 2)
    await sleep(50)
    expect([tab.got, host.got]).toEqual([[], []])
  })
})

describe('an embed host (4.2)', () => {
  it('that has no handler for the event goes on to the next one', () => {
    let emit!: (name: string, data: string, id?: string) => void
    const turns: unknown[] = []
    const transport = { events: (_p: string, on: typeof emit) => { emit = on; return () => {} } } as unknown as Transport
    const c = connectEvents(transport, { since: 1, handlers: { turn: t => turns.push(t) } })
    emit('nvim', JSON.stringify({ id: 'x', type: 'exit', left: false, message: '' }), '1')
    emit('turn', JSON.stringify({ n: 1, rev: 2 }), '2')
    expect(turns).toEqual([{ n: 1, rev: 2 }])
    expect(c.lastSeq()).toBe(2)
    c.close()
  })
})

describe('life (4.3)', () => {
  it('ends an nvim whose page stays away for 30 s; a reconnect keeps it', async () => {
    await vim()
    const page = events()
    await page.ready
    const id = (await start()).json.id
    clock.advance(10 * PAGE_GONE_MS)
    await page.close()
    await sleep(20)
    clock.advance(PAGE_GONE_MS - 1)
    const back = events()
    await back.ready
    clock.advance(PAGE_GONE_MS)
    expect(fakes[0]!.closed).toBe(false)
    await back.close()
    await sleep(20)
    clock.advance(PAGE_GONE_MS)
    expect(fakes[0]!.closed).toBe(true)
    expect((await read(id)).status).toBe(410)
  })

  it('ends one whose page was gone when it started, and keeps another tab\'s', async () => {
    await vim()
    const other = events('s1', 'page-bbbbbbbb')
    await other.ready
    const a = (await start()).json.id
    const b = (await start('s1', { page: 'page-bbbbbbbb' })).json.id
    clock.advance(PAGE_GONE_MS)
    expect((await read(a)).status).toBe(410)
    expect((await read(b)).status).toBe(200)
  })

  it('ends one after 30 minutes without input and tells the open page', async () => {
    await vim()
    const page = events()
    await page.ready
    const id = (await start()).json.id
    clock.advance(IDLE_MS - 1)
    await input(id, { seq: 1, items: keys('a') })
    clock.advance(IDLE_MS - 1)
    await read(id)
    expect(fakes[0]!.closed).toBe(false)
    clock.advance(1)
    expect(fakes[0]!.closed).toBe(true)
    await until(() => page.got.length)
    expect(page.got[0]).toMatchObject({ id, type: 'exit', left: false, message: expect.stringContaining('30 minutes') })
  })

  it('ends a session\'s nvims when its control stream stays closed', async () => {
    await vim()
    await ingest('s2', { vimMode: true })
    const page = events(), page2 = events('s2')
    await page.ready; await page2.ready
    await start(); await start('s2')
    const control = (session: string) => new Promise<http.ClientRequest>(res => {
      const r = http.request({ socketPath: sockPathOf(d.runDir), path: `/control/wait?session=${session}` }, () => res(r))
      r.on('error', () => {}); r.end(); streams.push(r)
    })
    const drop1 = async (r: http.ClientRequest) => { const n = logged.filter(l => l.startsWith('control stream closed')).length; r.destroy(); await until(() => logged.filter(l => l.startsWith('control stream closed')).length > n) }
    await drop1(await control('s1'))
    await control('s1')
    clock.advance(PAGE_GONE_MS)
    expect(fakes[0]!.closed).toBe(false)
    await drop1(await control('s2'))
    clock.advance(PAGE_GONE_MS)
    expect(fakes.map(f => f.closed)).toEqual([false, true])
  })

  it('runs at most 8: the longest unused idle one goes, else 429', async () => {
    await vim()
    const page = events()
    await page.ready
    const ids: string[] = []
    for (let i = 0; i < 8; i++) { ids.push((await start()).json.id); clock.advance(1000) }
    expect((await start()).json).toMatchObject({ error: 'too_many', message: expect.stringContaining('8') })
    expect((await start()).status).toBe(429)
    await input(ids[0]!, { seq: 1, items: [] })
    clock.advance(EVICT_IDLE_MS)
    expect((await start()).status).toBe(201)
    expect(fakes.map(f => f.closed)).toEqual([false, true, false, false, false, false, false, false, false])
    expect((await read(ids[1]!)).status).toBe(410)
  })

  it('closes them all with the daemon', async () => {
    await vim()
    await start()
    await d.close()
    expect(fakes[0]!.closed).toBe(true)
  })

  it('sweeps what an earlier daemon left', async () => {
    const child = spawn('sleep', ['30'], { detached: true, stdio: 'ignore' })
    const gone = new Promise(r => child.once('exit', r))
    await sleep(50)
    const [lstart, command] = ['lstart=', 'command='].map(f => execFileSync('/bin/ps', ['-o', f, '-p', String(child.pid)], { env: { LC_ALL: 'C', TZ: 'UTC' }, encoding: 'utf8' }).trim())
    fs.mkdirSync(path.join(run, 'nvim'), { recursive: true, mode: 0o700 })
    fs.writeFileSync(path.join(run, 'nvim', `${child.pid}.json`), JSON.stringify({ pgid: child.pid, owner: 1, procs: [{ pid: child.pid, start: lstart, command }] }))
    if (process.platform !== 'darwin') return void child.kill()
    await boot()
    await gone
    expect(logged.join('\n')).toContain('ended leftover')
  })
})

describe('save (4.4)', () => {
  it('writes the draft with the last key, once per seq', async () => {
    await vim()
    const id = (await start('s1', { text: 'hell' })).json.id
    const body = { seq: 1, items: keys('o'), save: { base: 0 } }
    expect((await input(id, body)).json).toMatchObject({ seq: 1, saved: { rev: 1 } })
    expect((await input(id, body)).json.saved).toEqual({ rev: 1 })
    expect(bridge.puts).toBe(1)
    expect(bridge.cur.text).toMatch(/^hello/)
  })

  it('answers a conflict with the draft\'s text and rev; force writes over it', async () => {
    await vim()
    const id = (await start()).json.id
    bridge.cur = { text: 'from elsewhere', rev: 4 }
    expect((await input(id, { seq: 1, items: keys('x'), save: { base: 1 } })).json.saved).toEqual({ error: 'conflict', text: 'from elsewhere', rev: 4 })
    expect((await input(id, { seq: 2, items: [], save: { base: 1, force: true } })).json.saved).toEqual({ rev: 5 })
    expect(bridge.cur.text).toBe('x')
  })

  it('saves for a page that has gone', async () => {
    await vim()
    const id = (await start()).json.id
    fakes[0]!.delay = 100
    const body = JSON.stringify({ seq: 1, items: keys('bye'), save: { base: 0 } })
    const r = http.request({ host: '127.0.0.1', port: d.port, method: 'POST', path: `/api/s/s1/nvim/${id}/input`, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}`, 'x-mdp': '1', origin: `http://127.0.0.1:${d.port}`, 'content-length': String(body.length) } })
    r.on('error', () => {})
    r.end(body, () => setTimeout(() => r.destroy(), 20))
    await until(() => bridge.cur.text === 'bye')
  })
})

describe('order (4.4)', () => {
  const setup = async () => {
    await vim()
    const id = (await start()).json.id as string
    const send = (seq: number, k: string, more: object = {}) => input(id, { seq, items: keys(k), ...more })
    /** lets the requests sent so far reach their wait */
    const arrive = () => sleep(50)
    return { id, send, arrive, applied: () => fakes[0]!.inputs.map((i: any) => i[0].keys) }
  }

  it('applies an overtaken input first, so the save holds every key', async () => {
    const { send, arrive, applied } = await setup()
    const last = send(2, 'b', { save: { base: 0 } })
    await arrive()
    expect(applied()).toEqual([])
    await send(1, 'a')
    expect((await last).json.saved).toEqual({ rev: 1 })
    expect(applied()).toEqual(['a', 'b'])
    expect(bridge.cur.text).toBe('ab')
  })

  it('orders several waiting ones by seq, not by arrival', async () => {
    const { send, arrive, applied } = await setup()
    const third = send(3, 'c', { save: { base: 0 } })
    await arrive()
    const second = send(2, 'b')
    await arrive()
    await send(1, 'a')
    await Promise.all([second, third])
    expect(applied()).toEqual(['a', 'b', 'c'])
    expect(bridge.cur.text).toBe('abc')
  })

  it('goes on after 1 s when one never arrives, keeping the order of those waiting', async () => {
    const { send, arrive, applied } = await setup()
    const fourth = send(4, 'd')
    await arrive()
    const third = send(3, 'c')
    await arrive()
    clock.advance(HOLD_MS - 1)
    await arrive()
    expect(applied()).toEqual([])
    clock.advance(1)
    expect([(await third).status, (await fourth).status]).toEqual([200, 200])
    expect(applied()).toEqual(['c', 'd'])
    expect(logged.filter(l => l.includes('never arrived'))).toEqual(['nvim input session=s1: an earlier input never arrived'])
    expect((await send(5, 'e')).status).toBe(200)
  })

  it('answers a repeat at once while another waits, and applies a repeated waiting one through the session', async () => {
    const { send, arrive, applied } = await setup()
    await send(1, 'a')
    const third = send(3, 'c')
    await arrive()
    expect((await send(1, 'a')).status).toBe(200)
    // the fake keeps no answers: the repeat reaches it, and the waiting one does not
    expect(applied()).toEqual(['a', 'a'])
    await send(2, 'b')
    await third
    expect(applied()).toEqual(['a', 'a', 'b', 'c'])
  })

  it('ends a waiting input when nvim exits, is deleted or the daemon closes', async () => {
    const { id, send, arrive, applied } = await setup()
    const a = send(2, 'b', { save: { base: 0 } })
    await arrive()
    fakes[0]!.opts.onEvent({ type: 'exit', left: false, message: 'nvim exited' })
    expect(await a).toMatchObject({ status: 410, json: { left: false } })
    expect((await send(1, 'a', { save: { base: 0 } })).status).toBe(410)
    expect(bridge.puts).toBe(0)

    const other = (await start()).json.id
    const b = input(other, { seq: 2, items: [] })
    await arrive()
    await drop(other)
    expect((await b).status).toBe(404)

    const third = (await start()).json.id
    const c = input(third, { seq: 2, items: [] }).then(r => r.status, () => 'cut')
    await arrive()
    await d.close()
    expect([503, 'cut']).toContain(await c)
    clock.advance(HOLD_MS)
    expect(applied()).toEqual([])
    expect(id).not.toBe(other)
  })
})

describe.runIf(hasNvim)('with a real nvim', () => {
  const real = async (options: Record<string, unknown> = {}) => {
    await boot({ nvim: {} })
    await ingest('s1', { vimMode: true, nvimCommand: 'nvim --clean -i NONE', ...options })
  }
  const pids = () => { try { return fs.readdirSync(path.join(run, 'nvim')).map(f => Number(f.split('.')[0])) } catch { return [] } }

  it('starts, types, saves, sends a late mapping result and ends on DELETE', async () => {
    await real()
    const page = events()
    await page.ready
    const r = await start('s1', { text: 'say ' })
    expect(r.status).toBe(201)
    expect(r.json.state.text).toBe('say ')
    const id = r.json.id
    const [pid] = pids()
    const a = await input(id, { seq: 1, items: [{ t: 'enter' }, { t: 'key', keys: 'hello' }], save: { base: 0 } })
    expect(a.json.state).toMatchObject({ text: 'say hello', mode: 'insert' })
    expect(a.json.saved).toEqual({ rev: 1 })
    expect(bridge.cur.text).toBe('say hello')
    await input(id, { seq: 2, items: keys("<Esc>:inoremap jk <lt>Esc><CR>:nnoremap gz :call timer_start(50, {-> setline(1, 'late')})<lt>CR><CR>gz") })
    await until(() => page.got.some(e => e.type === 'state' && e.state.text === 'late'))
    expect((await read(id)).json.text).toBe('late')
    await drop(id)
    await until(() => !alive(pid!))
  })

  it('answers :qa with leave, then the exit and 410', async () => {
    await real()
    const page = events()
    await page.ready
    const id = (await start('s1', { text: 'kept' })).json.id
    const a = await input(id, { seq: 1, items: keys(':qa<CR>'), save: { base: 0 } })
    expect(a.json).toMatchObject({ leave: true, saved: { rev: 1 }, state: { text: 'kept' } })
    await until(() => page.got.some(e => e.type === 'exit'))
    expect(page.got.find(e => e.type === 'exit')).toMatchObject({ id, left: true })
    expect(await read(id)).toMatchObject({ status: 410, json: { left: true } })
  })

  it('lets the daemon exit when idle, and ends its nvim on the way out', async () => {
    const env = { ...process.env, HOME: dir }
    const main = path.join(import.meta.dirname, 'main.ts')
    const daemon = spawn(process.execPath, [main, 'daemon', '--run-dir', run, '--version', '1.0.0', '--idle-ms', '1500', '--sessions-dir', path.join(dir, 's'), '--docs-file', path.join(dir, 'docs.json')], { env, stdio: 'ignore' })
    const gone = new Promise<number | null>(r => daemon.once('exit', r))
    try {
      const info = () => { try { return JSON.parse(fs.readFileSync(path.join(run, 'daemon.json'), 'utf8')) } catch { return undefined } }
      await until(() => info() && fs.existsSync(sockPathOf(run)))
      d = { port: info().port, token: info().token, runDir: run } as Daemon
      await sleep(100)
      await ingest('s1', { vimMode: true, nvimCommand: 'nvim --clean -i NONE' })
      expect((await start()).status).toBe(201)
      const [pid] = pids()
      expect(await gone).toBe(0)
      expect(alive(pid!)).toBe(false)
      expect(pids()).toEqual([])
    } finally {
      daemon.kill('SIGKILL')
      await boot() // what afterEach closes
    }
  }, 20_000)

  it('names a command that is not there, and leaves no nvim after the daemon closes', async () => {
    await real({ nvimCommand: 'no-such-vim-here' })
    expect(await start()).toEqual({ status: 422, json: { error: 'command_not_found', message: 'command not found: no-such-vim-here' } })
    await ingest('s2', { vimMode: true, nvimCommand: 'nvim --clean -i NONE' })
    expect((await start('s2')).status).toBe(201)
    const [pid] = pids()
    expect(alive(pid!)).toBe(true)
    await d.close()
    await routes.nvim.close()
    expect(alive(pid!)).toBe(false)
  })
})
