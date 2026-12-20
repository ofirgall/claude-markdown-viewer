// Session status: the mod's socket route, the stored report, the derived figures, the index and the `status` event.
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
import { readLedger } from './ledger-file.ts'
import { PROTOCOL } from '../shared/ask-protocol.ts'
import type { SessionStatus, StatusReport } from '../shared/status-protocol.ts'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const EMAIL = 'someone.private@example.com'
const T0 = 1_800_000_000_000
const RESET5 = new Date(T0 + 3 * 3600_000).toISOString()
const RESETW = new Date(T0 + 3 * 86400_000).toISOString()
let dir: string, web: string, cfg: string, d: Daemon, routes: Routes, logged: string[], ring: number | undefined

async function start() {
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000, log: l => logged.push(l) })
  routes = registerRoutes(d, { log: l => logged.push(l), store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000, ring })
}
beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  web = path.join(dir, 'w')
  cfg = path.join(dir, 'claude-config')
  fs.mkdirSync(cfg)
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  logged = []
  ring = undefined
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

const sock = (method: string, p: string, body?: unknown) => sockRequest(sockPathOf(d.runDir), method, p, body)
const ingest = (session: string, n = 1) => sock('POST', '/ingest', { session, base: 0, from: 0, messages: [user('hi'), asst('hello'), ...Array.from({ length: n - 1 }, () => [user('more'), asst('ok')]).flat()] })

/** a full report, as the mod sends it; `over` replaces top-level fields */
const report = (session: string, over: Record<string, unknown> = {}): StatusReport => ({
  session, configDir: cfg, at: T0,
  model: { id: 'claude-opus-5-5', name: 'Opus 5.5' },
  thinking: true, fast: false, effort: 'high',
  context: { tokens: 112_000, window: 1_000_000 },
  compact: { window: 300_000, threshold: 267_000, enabled: true },
  rateLimits: [{ kind: 'five_hour', percentUsed: 30, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 40, resetsAt: RESETW }],
  cost: { usd: 1.234 },
  email: EMAIL,
  ...over,
}) as StatusReport
const post = (r: unknown) => sock('POST', '/status', r)

interface Opts { cookie?: boolean; headers?: Record<string, string> }
function call(method: 'GET' | 'POST', p: string, o: Opts = {}): Promise<{ status: number; json: any; headers: http.IncomingHttpHeaders }> {
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}`, 'x-mdp': '1', origin: `http://127.0.0.1:${d.port}`, ...o.headers }
  if (o.cookie !== false) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p, headers }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => { let json: any = t; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode!, json, headers: res.headers }) })
    })
    r.on('error', reject)
    r.end()
  })
}
const index = (id: string, o: Opts = {}) => call('GET', `/api/s/${id}/index`, o)
const statusOf = async (id: string): Promise<SessionStatus | undefined> => (await index(id)).json.status

/** An SSE stream over TCP; `named('status')` is the parsed events. */
function sse(p: string) {
  const frames: { id?: string; event: string; data: any; at: number }[] = []
  const req = http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
    let buf = ''
    res.setEncoding('utf8')
    res.on('data', (c: string) => {
      buf += c
      let i
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const raw = buf.slice(0, i); buf = buf.slice(i + 2)
        const ev = /^event: (.*)$/m.exec(raw), id = /^id: (.*)$/m.exec(raw), data = /^data: (.*)$/m.exec(raw)
        if (ev) frames.push({ event: ev[1]!, id: id?.[1], data: data ? JSON.parse(data[1]!) : undefined, at: Date.now() })
      }
    })
  })
  req.on('error', () => {})
  return {
    frames, close: () => req.destroy(),
    named: (n: string) => frames.filter(f => f.event === n),
    until: async (pred: () => boolean, ms = 1500) => { const end = Date.now() + ms; while (Date.now() < end && !pred()) await sleep(5); return pred() },
  }
}

describe('POST /status (4.1)', () => {
  beforeEach(async () => { await start(); await ingest('s1') })

  it('takes a valid report, serves it in the index and keeps it on disk', async () => {
    const r = await post(report('s1'))
    expect(r.status).toBe(200)
    const idx = (await index('s1')).json
    expect(idx.status).toMatchObject({ at: T0, model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, thinking: true, effort: 'high', email: EMAIL })
    expect(idx.protocol).toEqual(PROTOCOL)
    expect(idx.status.configDir).toBeUndefined()
    expect(idx.status.session).toBeUndefined()
    const file = path.join(dir, 's', 's1', 'status.json')
    expect(JSON.parse(fs.readFileSync(file, 'utf8')).email).toBe(EMAIL)
    expect(fs.statSync(file).mode & 0o777).toBe(0o600)
  })

  it('a report replaces the previous one', async () => {
    await post(report('s1'))
    await post(report('s1', { at: T0 + 5000, model: { id: 'claude-sonnet-5-5', name: 'Sonnet 5.5' }, effort: undefined }))
    const s = (await statusOf('s1'))!
    expect(s.model.name).toBe('Sonnet 5.5')
    expect(s.effort).toBeUndefined()
    expect(s.at).toBe(T0 + 5000)
  })

  it('a session that never reported has no status', async () => {
    expect((await index('s1')).json.status).toBeUndefined()
  })

  const malformed: [string, (r: any) => void][] = [
    ['a non-numeric token count', r => { r.context.tokens = '112000' }],
    ['a negative token count', r => { r.context.tokens = -1 }],
    ['an infinite window', r => { r.context.window = 1e999 }],
    ['no model', r => { delete r.model }],
    ['a model id that is too long', r => { r.model.id = 'x'.repeat(201) }],
    ['a bad session id', r => { r.session = '../x' }],
    ['a relative configDir', r => { r.configDir = 'claude' }],
    ['a configDir that does not exist', r => { r.configDir = '/nonexistent/claude-config' }],
    ['a configDir that is a file', r => { r.configDir = path.join(dir, 'w', 'conversation.html') }],
    ['nine limit windows', r => { r.rateLimits = Array.from({ length: 9 }, (_, i) => ({ kind: `k${i}`, percentUsed: 1 })) }],
    ['a limit without a percentage', r => { r.rateLimits = [{ kind: 'five_hour' }] }],
    ['an email that is too long', r => { r.email = 'a'.repeat(321) + '@x.io' }],
    ['a non-boolean thinking', r => { r.thinking = 'yes' }],
    ['a threshold that is not a number or null', r => { r.compact.threshold = 'x' }],
    ['no at', r => { delete r.at }],
    ['a worktree without a path', r => { r.worktree = { name: 'x', branch: null } }],
    ['a cost that is not a number', r => { r.cost = { usd: 'a lot' } }],
  ]
  for (const [name, mutate] of malformed) {
    it(`rejects ${name} with 400 and leaves the stored status unchanged`, async () => {
      await post(report('s1'))
      const before = JSON.stringify((await index('s1')).json.status)
      const stored = fs.readFileSync(path.join(dir, 's', 's1', 'status.json'), 'utf8')
      const bad: any = report('s1', { at: T0 + 99 })
      mutate(bad)
      const r = await post(bad)
      expect(r.status).toBe(400)
      expect(JSON.stringify((await index('s1')).json.status)).toBe(before)
      expect(fs.readFileSync(path.join(dir, 's', 's1', 'status.json'), 'utf8')).toBe(stored)
    })
  }

  it('rejects a body that is not an object', async () => {
    expect((await post([1, 2])).status).toBe(400)
    expect((await post('x')).status).toBe(400)
  })

  it('refuses a request on the TCP port', async () => {
    const r = await call('POST', '/status')
    expect(r.status).toBeGreaterThanOrEqual(400)
    await call('POST', '/status', { cookie: false })
    expect((await index('s1')).json.status).toBeUndefined()
  })

  it('does not create a session in the index for a malformed one', async () => {
    const r = await post({ ...report('ghost'), at: 'now' })
    expect(r.status).toBe(400)
    expect(fs.existsSync(path.join(dir, 's', 'ghost'))).toBe(false)
  })

  it('a daemon restart serves the last report, with its own `at`', async () => {
    await post(report('s1', { at: T0 - 86_400_000 })) // read yesterday
    routes.close(); await d.close()
    await start()
    const idx = (await index('s1')).json
    expect(idx.status).toMatchObject({ at: T0 - 86_400_000, model: { name: 'Opus 5.5' }, context: { tokens: 112_000 } })
  })

  it('a status.json that does not fit the shape is ignored', async () => {
    fs.writeFileSync(path.join(dir, 's', 's1', 'status.json'), JSON.stringify({ session: 's1', at: 'x' }))
    expect((await index('s1')).json.status).toBeUndefined()
    fs.writeFileSync(path.join(dir, 's', 's1', 'status.json'), '{not json')
    expect((await index('s1')).json.status).toBeUndefined()
  })

  it('a status can come before the session\'s first push, and survives it', async () => {
    expect((await post(report('early'))).status).toBe(200)
    await ingest('early')
    expect((await statusOf('early'))?.model.name).toBe('Opus 5.5')
  })
})

describe('the derived status (4.2)', () => {
  beforeEach(async () => { await start(); await ingest('a'); await ingest('b') })

  it('the fill is the tokens against the auto-compact threshold', async () => {
    await post(report('a', { context: { tokens: 133_500, window: 1_000_000 }, compact: { window: 300_000, threshold: 267_000, enabled: true } }))
    expect((await statusOf('a'))!.context).toEqual({ tokens: 133_500, window: 1_000_000, fill: 50 })
  })
  it('is capped at 100', async () => {
    await post(report('a', { context: { tokens: 900_000, window: 1_000_000 } }))
    expect((await statusOf('a'))!.context.fill).toBe(100)
  })
  it('with auto-compact off it is against the model window', async () => {
    await post(report('a', { context: { tokens: 250_000, window: 1_000_000 }, compact: { window: 1_000_000, threshold: null, enabled: false } }))
    expect((await statusOf('a'))!.context.fill).toBe(25)
  })
  it('is absent, not 0, when no response has reported tokens', async () => {
    await post(report('a', { context: { window: 1_000_000 } }))
    const s = (await statusOf('a'))!
    expect(s.context).toEqual({ window: 1_000_000 })
    expect('fill' in s.context).toBe(false)
  })
  it('keeps the fractional fill, so the page floors it as the terminal does', async () => {
    await post(report('a', { context: { tokens: 112_000, window: 1_000_000 } }))
    expect((await statusOf('a'))!.context.fill).toBeCloseTo(41.947, 2)
  })

  it('an idle session shows the freshest limit reading of a busy one in the same config directory', async () => {
    await post(report('a', { at: T0, rateLimits: [{ kind: 'five_hour', percentUsed: 20, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 38, resetsAt: RESETW }] }))
    await post(report('b', { at: T0 + 3_600_000, rateLimits: [{ kind: 'five_hour', percentUsed: 62, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 41, resetsAt: RESETW }] }))
    const a = (await statusOf('a'))!
    expect(a.limits.map(l => [l.kind, l.percentUsed, l.readAt])).toEqual([['five_hour', 62, T0 + 3_600_000], ['seven_day', 41, T0 + 3_600_000]])
    expect(a.at).toBe(T0) // its own report is still its own
  })

  it('a session in another config directory does not feed it', async () => {
    const other = path.join(dir, 'other-config'); fs.mkdirSync(other)
    await post(report('a', { rateLimits: [{ kind: 'five_hour', percentUsed: 20, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 38, resetsAt: RESETW }] }))
    await post(report('b', { configDir: other, at: T0 + 1000, rateLimits: [{ kind: 'five_hour', percentUsed: 90, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 80, resetsAt: RESETW }] }))
    expect((await statusOf('a'))!.limits[0]!.percentUsed).toBe(20)
  })

  it('an older window never replaces a newer one, and a newer window replaces an older', async () => {
    const next5 = new Date(T0 + 9 * 3600_000).toISOString()
    await post(report('a', { at: T0, rateLimits: [{ kind: 'five_hour', percentUsed: 80, resetsAt: RESET5 }] }))
    await post(report('b', { at: T0 + 10, rateLimits: [{ kind: 'five_hour', percentUsed: 3, resetsAt: next5 }] }))
    expect((await statusOf('a'))!.limits[0]).toMatchObject({ percentUsed: 3, resetsAt: next5 })
    await post(report('a', { at: T0 + 20, rateLimits: [{ kind: 'five_hour', percentUsed: 85, resetsAt: RESET5 }] })) // an idle session repeating the old window
    expect((await statusOf('b'))!.limits[0]).toMatchObject({ percentUsed: 3, resetsAt: next5 })
  })

  it('without subscription limits the status has no windows and carries the cost', async () => {
    await post(report('a', { rateLimits: [], cost: { usd: 1.234 } }))
    const s = (await statusOf('a'))!
    expect(s.limits).toEqual([])
    expect(s.cost).toEqual({ usd: 1.234 })
  })

  it('another kind passes through without a share', async () => {
    await post(report('a', { rateLimits: [{ kind: 'spend_limit', percentUsed: 12.5 }] }))
    expect((await statusOf('a'))!.limits).toEqual([{ kind: 'spend_limit', percentUsed: 12.5, readAt: T0 }])
  })

  it('the share is null until the ledger has learned a rate, then points of the window', async () => {
    await post(report('a', { at: T0, cost: { usd: 0 } }))
    let a = (await statusOf('a'))!
    expect(a.limits.map(l => l.share)).toEqual([null, null])
    // $5 of spend that moved the account's 5-hour window by 15 points and the weekly one by 5
    await post(report('a', { at: T0 + 60_000, cost: { usd: 5 }, rateLimits: [{ kind: 'five_hour', percentUsed: 45, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 45, resetsAt: RESETW }] }))
    a = (await statusOf('a'))!
    expect(a.limits[0]!.share).toBeCloseTo(15, 6)
    expect(a.limits[1]!.share).toBeCloseTo(5, 6)
    const ledger = (await readLedger(path.join(cfg, 'statusline-usage.json')))!
    expect(ledger.sessions!.a).toMatchObject({ cost: 5, cs: 5 })
    expect(fs.readdirSync(cfg).sort()).toEqual(['statusline-usage.json']) // no lock or temp file left
  })

  it('shares are per session of the account', async () => {
    await post(report('a', { at: T0, cost: { usd: 0 } }))
    await post(report('b', { at: T0 + 10, cost: { usd: 0 } }))
    await post(report('a', { at: T0 + 20_000, cost: { usd: 4 }, rateLimits: [{ kind: 'five_hour', percentUsed: 38, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 44, resetsAt: RESETW }] }))
    await post(report('b', { at: T0 + 30_000, cost: { usd: 1 }, rateLimits: [{ kind: 'five_hour', percentUsed: 40, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 45, resetsAt: RESETW }] }))
    const [a, b] = [(await statusOf('a'))!, (await statusOf('b'))!]
    expect(a.limits[0]!.share! / b.limits[0]!.share!).toBeCloseTo(4, 6)
  })

  it('a ledger that is busy skips the update and the status is still served', async () => {
    fs.mkdirSync(path.join(cfg, 'statusline-usage.json.lock'))
    const t = Date.now()
    expect((await post(report('a'))).status).toBe(200)
    expect(Date.now() - t).toBeLessThan(3000)
    expect((await statusOf('a'))!.limits[0]!.share).toBeNull()
    expect(fs.existsSync(path.join(cfg, 'statusline-usage.json'))).toBe(false)
  })

  it('writes no email and no config directory to the log', async () => {
    await post(report('a'))
    await post({ ...report('a'), at: 'x' })
    await post({ ...report('a'), configDir: '/nonexistent/claude-config-secret' })
    await post({ ...report('a'), email: 'x'.repeat(400) })
    await index('a')
    const log = logged.join('\n')
    expect(log).toContain('status session=a')
    expect(log).not.toContain(EMAIL)
    expect(log).not.toContain('someone.private')
    expect(log).not.toContain(cfg)
    expect(log).not.toContain('claude-config')
  })
})

describe('serving it (4.3)', () => {
  beforeEach(async () => { await start(); await ingest('a'); await ingest('b') })

  it('a conditional index request after a status-only change returns 200', async () => {
    const first = await index('a')
    expect(first.status).toBe(200)
    const same = await index('a', { headers: { 'if-none-match': first.headers.etag! } })
    expect(same.status).toBe(304)
    await post(report('a'))
    const second = await index('a', { headers: { 'if-none-match': first.headers.etag! } })
    expect(second.status).toBe(200)
    expect(second.json.status.model.name).toBe('Opus 5.5')
    expect(second.headers.etag).not.toBe(first.headers.etag)
    expect((await index('a', { headers: { 'if-none-match': second.headers.etag! } })).status).toBe(304)
    await post(report('a', { at: T0 + 1, context: { tokens: 120_000, window: 1_000_000 } }))
    expect((await index('a', { headers: { 'if-none-match': second.headers.etag! } })).status).toBe(200)
  })

  it('the session\'s pages get a `status` event within 100 ms of the report', async () => {
    const s = sse('/api/s/a/events')
    await s.until(() => s.named('version').length > 0)
    const t = Date.now()
    await post(report('a'))
    expect(await s.until(() => s.named('status').length > 0, 100)).toBe(true)
    const ev = s.named('status')[0]!
    expect(ev.at - t).toBeLessThan(100)
    expect(ev.data).toMatchObject({ at: T0, model: { name: 'Opus 5.5' }, context: { fill: expect.any(Number) } })
    expect(ev.data.configDir).toBeUndefined()
    // the next report moves the fill
    await post(report('a', { at: T0 + 1000, context: { tokens: 133_500, window: 1_000_000 } }))
    await s.until(() => s.named('status').length > 1)
    expect(s.named('status').at(-1)!.data.context.fill).toBe(50)
    s.close()
  })

  it('does not put status in `index` events', async () => {
    const s = sse('/api/s/a/events')
    await s.until(() => s.named('version').length > 0)
    await post(report('a'))
    await ingest('a', 2)
    await s.until(() => s.named('index').length > 0)
    expect(s.named('index').every(f => f.data.status === undefined)).toBe(true)
    s.close()
  })

  it('session A\'s stream gets the weekly 41% that session B reported', async () => {
    await post(report('a', { at: T0, rateLimits: [{ kind: 'five_hour', percentUsed: 20, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 38, resetsAt: RESETW }] }))
    const s = sse('/api/s/a/events')
    await s.until(() => s.named('version').length > 0)
    await post(report('b', { at: T0 + 5000, rateLimits: [{ kind: 'five_hour', percentUsed: 20, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 41, resetsAt: RESETW }] }))
    expect(await s.until(() => s.named('status').some(f => f.data.limits.some((l: any) => l.kind === 'seven_day' && l.percentUsed === 41)))).toBe(true)
    const ev = s.named('status').at(-1)!
    expect(ev.data.at).toBe(T0) // A's own report, B's reading
    expect(ev.data.limits.find((l: any) => l.kind === 'seven_day').readAt).toBe(T0 + 5000)
    s.close()
  })

  it('a session whose derived status did not change gets no event', async () => {
    const same = [{ kind: 'five_hour', percentUsed: 20, resetsAt: RESET5 }, { kind: 'seven_day', percentUsed: 38, resetsAt: RESETW }]
    await post(report('a', { at: T0, rateLimits: same }))
    const s = sse('/api/s/a/events')
    await s.until(() => s.named('version').length > 0)
    await post(report('b', { at: T0 - 5000, rateLimits: same, cost: { usd: 0 } })) // older reading: nothing changes for A
    await sleep(150)
    expect(s.named('status').length).toBe(0)
    s.close()
  })

  it('does not tell another config directory\'s sessions', async () => {
    const other = path.join(dir, 'other'); fs.mkdirSync(other)
    await post(report('a'))
    const s = sse('/api/s/a/events')
    await s.until(() => s.named('version').length > 0)
    await post(report('b', { configDir: other, at: T0 + 10, rateLimits: [{ kind: 'seven_day', percentUsed: 99, resetsAt: RESETW }] }))
    await sleep(150)
    expect(s.named('status').length).toBe(0)
    s.close()
  })

  it('a reconnect with a `since` the buffer no longer holds receives the current status', async () => {
    routes.close(); await d.close()
    ring = 3
    await start()
    await ingest('a')
    await post(report('a', { at: T0 + 7, context: { tokens: 133_500, window: 1_000_000 } }))
    for (let i = 0; i < 6; i++) await sock('POST', '/ingest', { session: 'a', base: 0, from: 0, messages: [user('x'), asst('y'), ...Array.from({ length: i + 1 }, () => [user('q'), asst('r')]).flat()] })
    const s = sse('/api/s/a/events?since=1')
    expect(await s.until(() => s.named('status').length > 0)).toBe(true)
    expect(s.named('status').at(-1)!.data).toMatchObject({ at: T0 + 7, context: { fill: 50 } })
    s.close()
  })

  it('a reconnect with `since` at the current seq replays the sticky status; one older than it gets only the newest', async () => {
    const seq = (await index('a')).json.seq
    await post(report('a', { at: T0 + 1 }))
    await post(report('a', { at: T0 + 2 }))
    await post(report('a', { at: T0 + 3 }))
    const s = sse(`/api/s/a/events?since=${seq}`)
    await s.until(() => s.named('status').length > 0)
    await sleep(50)
    expect(s.named('status').map(f => f.data.at)).toEqual([T0 + 3])
    s.close()
  })

  it('a first page load of a restarted daemon reads the stored status, and the next report fans out', async () => {
    await post(report('a', { at: T0 - 1000 }))
    routes.close(); await d.close()
    await start()
    const s = sse('/api/s/a/events?since=0')
    await s.until(() => s.named('status').length > 0)
    expect(s.named('status')[0]!.data.at).toBe(T0 - 1000)
    s.close()
  })
})
