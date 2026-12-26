// Session controls (composer-controls D1, D2, D8): the control relay between a page and the session's mod, and what the mod reported.
//
//   socket  GET  /control/wait?session=<id>   the mod's stream: one NDJSON ControlRelay line per request; the newest stream replaces the older
//           POST /control/<id>/result         {session, ok, result | error, state?}: the mod's answer to a relayed request (a late one is dropped)
//           POST /controls                    {session, state}: the controls state, on every change
//           POST /commands                    {session, commands}: the slash-command list
//   tcp     GET  /api/s/<id>/controls         {available, state?}
//           POST /api/s/<id>/stop             {from?}                          -> 200 {result: stopped|idle}
//           POST /api/s/<id>/agents/<agent>/stop  {from?}                      -> 200 {result: stopped|not-running} (subagent-view D8)
//           POST /api/s/<id>/controls         {key, value, confirm?, from?}    -> 200 {result: done|queued, state}
//           GET  /api/s/<id>/commands         {rev, commands}, ETag
//
// `available` means the session's control stream is open. When it closes, the state, the commands and the path root are forgotten
// and pages are told. Every change goes through the session's hub ring as a `controls` event. Nothing here is persisted.
import crypto from 'node:crypto'
import os from 'node:os'
import type http from 'node:http'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import { reply } from './compress.ts'
import type { SseHub } from './sse.ts'
import { isSessionId, type SessionStore } from './store.ts'
import { agentIdOf } from './agents-routes.ts'
import {
  CONTROL_ERROR_STATUS, isMode, needsConfirm, parseControlsBody, publicControls,
  type CommandEntry, type CommandSource, type CommandsAnswer, type ControlErrorCode, type ControlOp, type ControlRelay, type ControlRelayResult,
  type ControlsState, type ControlsView,
} from '../shared/controls-protocol.ts'

export const RELAY_TIMEOUT_MS = 10_000
export const COMMANDS_WAIT_MS = 1_000
export const COMMANDS_FRESH_MS = 30_000
const DEDUP_MS = 60_000
const DEDUP_MAX = 200
const STATUSES = ['busy', 'waiting', 'idle']
const SOURCES: readonly string[] = ['builtin', 'plugin', 'user', 'mcp']
const REQUEST_ID = /^[A-Za-z0-9._:@-]{1,200}$/

export type RelayOutcome =
  | { kind: 'unavailable' }
  | { kind: 'timeout' }
  | { kind: 'result'; result: ControlRelayResult }

interface Pending { session: string; resolve: (o: RelayOutcome) => void; timer: NodeJS.Timeout }
interface Rec {
  stream?: http.ServerResponse
  /** names the open stream (see PublicControlsState.epoch): pages reset their rev tracking when it changes */
  epoch?: number
  state?: ControlsState
  /** the first state after a (re)connect is taken whatever its rev: a restarted mod counts from 1 again */
  fresh: boolean
  commands?: { list: CommandEntry[]; rev: string; at: number }
  refresh?: Promise<unknown>
  lastView?: string
}

export interface ControlsDeps {
  hub: SseHub
  store: SessionStore
  /** routes.ts `guard`: cookie + X-MDP + Origin, or the Bearer token */
  guard: (ctx: Ctx, write: boolean) => boolean
  jsonBody: (ctx: Ctx) => Promise<Record<string, unknown> | undefined>
  /** daemon.log; never prompt text */
  log: (line: string) => void
  /** workspace path completion's root (paths-routes.ts) */
  paths: { setRoot(session: string, cwd: string): void; clearRoot(session: string): void }
  home?: string
  timeoutMs?: number
  commandsWaitMs?: number
  now?: () => number
  /** the session's control stream closed and nothing replaced it */
  onStreamClosed?: (session: string) => void
}

export interface Controls {
  /** what the index and the `controls` event carry */
  view(session: string): ControlsView
  /** the last full state (absolute cwd: daemon only) */
  state(session: string): ControlsState | undefined
  available(session: string): boolean
  /** relay one request to the session's mod and wait for its answer (`timeoutMs` default 10 s) */
  relay(session: string, op: ControlOp, args: Record<string, unknown>, timeoutMs?: number): Promise<RelayOutcome>
}

const hash = (s: string) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12)

export function registerControls(d: Daemon, o: ControlsDeps): Controls {
  const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'
  const home = o.home ?? os.homedir()
  const now = o.now ?? Date.now
  const recs = new Map<string, Rec>()
  const pending = new Map<string, Pending>()
  const rec = (s: string): Rec => { let r = recs.get(s); if (!r) recs.set(s, r = { fresh: true }); return r }
  const live = (r: Rec | undefined) => !!r?.stream && !r.stream.destroyed && !r.stream.writableEnded
  // strictly increasing, and time-based so that it keeps increasing across a daemon restart too
  let lastEpoch = 0
  const nextEpoch = () => (lastEpoch = Math.max(now(), lastEpoch + 1))

  const view = (s: string): ControlsView => {
    const r = recs.get(s)
    if (!live(r)) return { available: false }
    return r!.state ? { available: true, epoch: r!.epoch, state: publicControls(r!.state, home, r!.epoch) } : { available: true, epoch: r!.epoch }
  }

  // ---- change: the path root follows the state, and pages get a `controls` event when the view changed
  let chain: Promise<unknown> = Promise.resolve()
  const changed = (s: string) => {
    const r = recs.get(s)
    if (live(r) && r!.state?.cwd?.startsWith('/')) o.paths.setRoot(s, r!.state.cwd); else o.paths.clearRoot(s)
    const v = view(s)
    const sig = JSON.stringify(v)
    if ((r?.lastView ?? JSON.stringify({ available: false })) === sig) return
    if (r) r.lastView = sig
    chain = chain.then(async () => {
      const seq = (await o.store.index(s))?.seq ?? 0 // rides the session's current seq, like asks (SseHub sticky replay)
      o.hub.emit(s, seq, 'controls', v)
    }).catch(() => {})
  }

  const applyState = (s: string, st: ControlsState): boolean => {
    const r = rec(s)
    if (!r.fresh && r.state && st.rev <= r.state.rev) return false
    r.state = st
    r.fresh = false
    changed(s)
    return true
  }

  // ---- relay
  const failPending = (s: string, kind: 'unavailable') => {
    for (const [id, p] of pending) if (p.session === s) { clearTimeout(p.timer); pending.delete(id); p.resolve({ kind }) }
  }
  const relay: Controls['relay'] = (s, op, args, timeoutMs = o.timeoutMs ?? RELAY_TIMEOUT_MS) => new Promise<RelayOutcome>(resolve => {
    const r = recs.get(s)
    if (!live(r)) return resolve({ kind: 'unavailable' })
    const id = crypto.randomUUID()
    const timer = setTimeout(() => { pending.delete(id); resolve({ kind: 'timeout' }) }, timeoutMs)
    pending.set(id, { session: s, resolve, timer })
    const line: ControlRelay = { id, op, args }
    r!.stream!.write(JSON.stringify(line) + '\n', err => {
      if (!err) return
      const p = pending.get(id)
      if (p) { clearTimeout(p.timer); pending.delete(id); p.resolve({ kind: 'unavailable' }) }
    })
  })

  // ---- socket: the mod
  d.sock.get('/control/wait', ctx => {
    d.touch()
    const s = ctx.url.searchParams.get('session')
    if (!isSessionId(s)) return send(ctx.res, 400, { error: 'bad_request', message: 'session is required' })
    const r = rec(s)
    const old = r.stream
    r.stream = ctx.res
    r.epoch = nextEpoch()
    r.fresh = true
    if (old && old !== ctx.res && !old.writableEnded) old.end()
    ctx.res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' })
    ctx.res.flushHeaders()
    o.log(`control stream opened session=${s}${old ? ' (replaced the older)' : ''}`)
    ctx.res.once('close', () => {
      const cur = recs.get(s)
      if (!cur || cur.stream !== ctx.res) return // replaced: the newer stream carries on
      cur.stream = undefined
      cur.state = undefined
      cur.commands = undefined
      cur.fresh = true
      failPending(s, 'unavailable')
      o.log(`control stream closed session=${s}`)
      changed(s)
      o.onStreamClosed?.(s)
    })
    changed(s)
  })

  d.sock.post(new RegExp(`^/control/([A-Za-z0-9._:@-]{1,200})/result$`), async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    const id = ctx.match![1]!
    const bad = () => send(ctx.res, 400, { error: 'bad_request', message: 'session and ok are required; ok:false needs error.code' })
    if (typeof b.session !== 'string' || typeof b.ok !== 'boolean') return bad()
    const err = b.error as { code?: unknown } | undefined
    if (!b.ok && (!err || typeof err.code !== 'string' || !(err.code in CONTROL_ERROR_STATUS))) return bad()
    const p = pending.get(id)
    if (!p || p.session !== b.session) return send(ctx.res, 200, { ok: true, accepted: false }) // late or unknown: dropped
    clearTimeout(p.timer)
    pending.delete(id)
    p.resolve({ kind: 'result', result: b as unknown as ControlRelayResult })
    send(ctx.res, 200, { ok: true, accepted: true })
  })

  d.sock.post('/controls', async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    const st = b.state as ControlsState | undefined
    const m = st?.mode
    if (typeof b.session !== 'string' || !isSessionId(b.session) || !st || typeof st !== 'object' || typeof st.rev !== 'number' || !STATUSES.includes(st.status)
      || !m || !isMode(m.value) || typeof st.cwd !== 'string' || !st.model || !st.effort) {
      return send(ctx.res, 400, { error: 'bad_request', message: 'session and a controls state are required' })
    }
    send(ctx.res, 200, { ok: true, changed: applyState(b.session, st) })
  })

  d.sock.post('/commands', async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    if (typeof b.session !== 'string' || !isSessionId(b.session) || !Array.isArray(b.commands)) {
      return send(ctx.res, 400, { error: 'bad_request', message: 'session and commands are required' })
    }
    const list: CommandEntry[] = []
    for (const c of b.commands as Record<string, unknown>[]) {
      if (!c || typeof c.name !== 'string' || !c.name || typeof c.source !== 'string' || !SOURCES.includes(c.source)) continue
      list.push({
        name: c.name, description: typeof c.description === 'string' ? c.description : '', source: c.source as CommandSource,
        ...(typeof c.plugin === 'string' ? { plugin: c.plugin } : {}),
      })
    }
    const r = rec(b.session)
    const rev = hash(JSON.stringify(list))
    r.commands = { list, rev, at: now() }
    send(ctx.res, 200, { ok: true, rev })
  })

  // ---- tcp: pages and proxies
  const known = async (s: string): Promise<boolean> => !!(await o.store.index(s)) || recs.has(s)
  const optBody = async (ctx: Ctx): Promise<Record<string, unknown> | undefined> => {
    const chunks: Buffer[] = []
    for await (const c of ctx.req) chunks.push(c as Buffer)
    const t = Buffer.concat(chunks).toString('utf8')
    if (!t.trim()) return {}
    try { const v = JSON.parse(t); if (v && typeof v === 'object' && !Array.isArray(v)) return v } catch {}
    send(ctx.res, 400, { error: 'bad_request', message: 'bad json' })
    return undefined
  }
  const pub = (s: ControlsState | undefined, session?: string) => (s ? publicControls(s, home, session ? recs.get(session)?.epoch : undefined) : undefined)
  const errBody = (code: ControlErrorCode, message: string, state?: ControlsState, session?: string) => ({ error: code, message, ...(state ? { state: pub(state, session) } : {}) })

  /** Request ids de-duplicate a retried write: the same id on the same route answers what the first did (a 503/504 is not replayed). */
  const seen = new Map<string, { at: number; out: Promise<{ status: number; body: object }> }>()
  const dedup = (ctx: Ctx, scope: string, run: () => Promise<{ status: number; body: object }>) => {
    const rid = String(ctx.req.headers['x-request-id'] ?? '')
    if (!REQUEST_ID.test(rid)) return run()
    const key = `${scope}\0${rid}`
    const t = now()
    for (const [k, v] of seen) if (t - v.at > DEDUP_MS) seen.delete(k)
    const had = seen.get(key)
    if (had) return had.out
    const out = run()
    seen.set(key, { at: t, out })
    while (seen.size > DEDUP_MAX) seen.delete(seen.keys().next().value!)
    void out.then(r => { if (r.status === 503 || r.status === 504) seen.delete(key) }, () => seen.delete(key))
    return out
  }

  const fmt = (op: string, v: { value?: unknown; confirm?: boolean; from?: string } = {}) =>
    `control ${op}${(op === 'mode' || op === 'model') && typeof v.value === 'string' ? ` value=${v.value}` : ''}${v.confirm ? ' confirm=true' : ''}${v.from ? ` from=${v.from}` : ''}`

  /** Relay one request and map the mod's answer to the page's status and body (D2). */
  async function run(session: string, op: ControlOp, args: Record<string, unknown>, meta: { value?: unknown; confirm?: boolean; from?: string }): Promise<{ status: number; body: object }> {
    const t0 = Date.now()
    const before = recs.get(session)?.state?.mode.value
    const out = await relay(session, op, args)
    let status: number, body: object, outcome: string, after = before
    if (out.kind !== 'result') {
      const code: ControlErrorCode = out.kind
      status = CONTROL_ERROR_STATUS[code]
      body = errBody(code, code === 'timeout' ? 'the session did not answer in time' : 'the session cannot be controlled right now')
      outcome = `error:${code}`
    } else if (out.result.ok) {
      if (out.result.state) applyState(session, out.result.state)
      after = recs.get(session)?.state?.mode.value ?? after
      status = 200
      body = op === 'stop' || op === 'stop-agent'
        ? { result: out.result.result }
        : { result: out.result.result, state: pub(recs.get(session)?.state, session) }
      outcome = String(out.result.result)
    } else {
      const e = out.result.error
      if (out.result.state) applyState(session, out.result.state)
      status = CONTROL_ERROR_STATUS[e.code]
      body = errBody(e.code, e.message ?? e.code, recs.get(session)?.state, session)
      outcome = `error:${e.code}`
    }
    const modeNote = op === 'mode' ? ` mode=${before ?? '?'}->${after ?? '?'}` : ''
    o.log(`${fmt(op, meta)} session=${session}${modeNote} result=${outcome} in ${Date.now() - t0} ms`)
    return { status, body }
  }

  d.tcp.get(new RegExp(`^/api/s/${SID}/controls$`), async ctx => {
    if (!o.guard(ctx, false)) return
    const id = ctx.match![1]!
    if (!(await known(id))) return send(ctx.res, 404, 'not found')
    send(ctx.res, 200, view(id))
  })

  d.tcp.post(new RegExp(`^/api/s/${SID}/stop$`), async ctx => {
    if (!o.guard(ctx, true)) return
    const id = ctx.match![1]!
    const b = await optBody(ctx)
    if (!b) return
    if (b.from !== undefined && b.from !== 'desktop' && b.from !== 'phone') return send(ctx.res, 400, errBody('bad_value', 'from must be desktop or phone'))
    if (!(await known(id))) return send(ctx.res, 404, 'not found')
    const from = b.from as 'desktop' | 'phone' | undefined
    const r = await dedup(ctx, `${id}\0stop`, () => run(id, 'stop', from ? { from } : {}, { from }))
    send(ctx.res, r.status, r.body)
  })

  // Stop one agent (subagent-view D8): the same guards and de-duplication as `stop`. The agent must be in the session's store: another session's
  // agent id, or none, is a 404 and nothing is relayed. Status-only agents (D3) are refused as unsupported, also without a relay.
  d.tcp.post(new RegExp(`^/api/s/${SID}/agents/([^/]+)/stop$`), async ctx => {
    if (!o.guard(ctx, true)) return
    const id = ctx.match![1]!
    const agent = agentIdOf(ctx.match![2]!)
    if (!agent) return send(ctx.res, 400, errBody('bad_value', 'bad agent id'))
    const b = await optBody(ctx)
    if (!b) return
    if (b.from !== undefined && b.from !== 'desktop' && b.from !== 'phone') return send(ctx.res, 400, errBody('bad_value', 'from must be desktop or phone'))
    if (!(await known(id))) return send(ctx.res, 404, 'not found')
    const sum = await o.store.agentSummary(id, agent)
    if (!sum) return send(ctx.res, 404, errBody('not_found', 'this agent is not known to the session'))
    const from = b.from as 'desktop' | 'phone' | undefined
    if (sum.statusOnly) {
      o.log(`${fmt('stop-agent', { from })} session=${id} result=refused:unsupported`)
      return send(ctx.res, 409, errBody('unsupported', 'steps and stop are not available for this agent'))
    }
    if (!live(recs.get(id))) {
      o.log(`${fmt('stop-agent', { from })} session=${id} result=refused:unavailable`)
      return send(ctx.res, 503, errBody('unavailable', 'the session cannot be controlled right now'))
    }
    const r = await dedup(ctx, `${id}\0stop-agent\0${agent}`, () => run(id, 'stop-agent', { agent, ...(from ? { from } : {}) }, { from }))
    send(ctx.res, r.status, r.body)
  })

  d.tcp.post(new RegExp(`^/api/s/${SID}/controls$`), async ctx => {
    if (!o.guard(ctx, true)) return
    const id = ctx.match![1]!
    const b = await o.jsonBody(ctx)
    if (!b) return
    const p = parseControlsBody(b)
    if (!p.ok) return send(ctx.res, 400, errBody('bad_value', p.message))
    if (!(await known(id))) return send(ctx.res, 404, 'not found')
    const { key, value, from } = p.body
    const confirm = p.body.key === 'mode' && p.body.confirm === true
    if (!live(recs.get(id))) {
      o.log(`${fmt(key, { value, confirm, from })} session=${id} result=refused:unavailable`)
      return send(ctx.res, 503, errBody('unavailable', 'the session cannot be controlled right now'))
    }
    if (p.body.key === 'mode' && needsConfirm(p.body.value) && !confirm) { // before anything is relayed: no key is pressed unconfirmed
      o.log(`${fmt(key, { value, from })} session=${id} result=refused:confirm_required`)
      return send(ctx.res, 409, errBody('confirm_required', `${p.body.value} needs confirmation`, recs.get(id)?.state, id))
    }
    const args: Record<string, unknown> = { value, ...(confirm ? { confirm: true } : {}), ...(from ? { from } : {}) }
    const r = await dedup(ctx, `${id}\0${key}`, () => run(id, key, args, { value, confirm, from }))
    send(ctx.res, r.status, r.body)
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/commands$`), async ctx => {
    if (!o.guard(ctx, false)) return
    const id = ctx.match![1]!
    if (!(await known(id))) return send(ctx.res, 404, 'not found')
    const r = recs.get(id)
    if (!live(r)) return send(ctx.res, 503, errBody('unavailable', 'the session cannot be controlled right now'))
    // a catalogue older than 30 s is asked for again; the page waits at most 1 s for it, then gets what is cached
    if (!r!.commands || now() - r!.commands.at > COMMANDS_FRESH_MS) {
      r!.refresh ??= relay(id, 'commands', {}, o.commandsWaitMs ?? COMMANDS_WAIT_MS).finally(() => { r!.refresh = undefined })
      await r!.refresh
    }
    const c = recs.get(id)?.commands
    if (!c) return send(ctx.res, 503, errBody('unavailable', 'the command list is not available yet'))
    const body: CommandsAnswer = { rev: c.rev, commands: c.list }
    await reply(ctx.req, ctx.res, { type: 'application/json', body: JSON.stringify(body), cache: 'no-cache', etag: `"${c.rev}"` })
  })

  void d.closed.then(() => {
    for (const p of pending.values()) clearTimeout(p.timer)
    pending.clear()
    for (const r of recs.values()) r.stream?.end()
  })

  return { view, state: s => recs.get(s)?.state, available: s => live(recs.get(s)), relay }
}
