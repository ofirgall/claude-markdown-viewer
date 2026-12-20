// Session status (openspec session-status D5): the mod reports the raw figures, the daemon derives what the pages show.
//
//   socket  POST /status  <StatusReport>        -> 200 {ok:true} | 400 (the stored status is left as it was)
//
// The raw report is kept in memory and in `sessions/<id>/status.json` (loaded lazily after a restart); derived figures are never
// stored. What is served (`GET index`, the sticky `status` event) is derived per request: the context fill from the report, each limit
// from the freshest reading of any session that shares the report's Claude config directory (the limits belong to the account), and
// the session's share of each limit from the usage ledger (ledger.ts, ledger-file.ts). Neither the email nor the config directory is
// ever written to a log line, and the config directory is never served.
import crypto from 'node:crypto'
import { isAbsolute } from 'node:path'
import { stat } from 'node:fs/promises'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import type { SseHub } from './sse.ts'
import { isSessionId, type SessionStore } from './store.ts'
import { readLedger, ledgerPath, updateLedger } from './ledger-file.ts'
import { epoch, shareOf, type Ledger, type LedgerReading } from './ledger.ts'
import {
  LEDGER_KINDS, MAX_EMAIL, MAX_LIMITS, MAX_STR,
  type RateLimitReading, type SessionStatus, type StatusLimit, type StatusReport, type StatusWorktree,
} from '../shared/status-protocol.ts'

const MAX_PATH = 4096
/** a window's readings of two sessions are the same window when their reset times are this close (seconds), as the ledger's rule */
const SAME_WINDOW_S = 60

export interface StatusDeps {
  hub: SseHub
  store: SessionStore
  jsonBody: (ctx: Ctx) => Promise<Record<string, unknown> | undefined>
  log: (line: string) => void
  /** the ledger file of a config directory; default `<dir>/statusline-usage.json`, or `MDP_STATUS_LEDGER` */
  ledgerPath?: (configDir: string) => string
}

export interface Status {
  /** the session's served status and its hash (for the index's ETag); undefined when it never reported one */
  view(session: string): Promise<{ status: SessionStatus; hash: string } | undefined>
}

// ---- validation

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const str = (v: unknown, max = MAX_STR): v is string => typeof v === 'string' && v.length > 0 && v.length <= max

/** Check a report's shape and bounds; returns the report rebuilt from the known fields only, or the first problem (never a value: it may be the email) */
export function parseReport(b: unknown): { report: StatusReport } | { error: string } {
  const bad = (field: string) => ({ error: `bad ${field}` })
  if (!isObj(b)) return bad('body')
  if (!isSessionId(b.session)) return bad('session')
  if (typeof b.configDir !== 'string' || b.configDir.length > MAX_PATH || !isAbsolute(b.configDir)) return bad('configDir')
  if (!num(b.at)) return bad('at')
  if (!isObj(b.model) || !str(b.model.id) || !str(b.model.name)) return bad('model')
  if (b.thinking !== undefined && typeof b.thinking !== 'boolean') return bad('thinking')
  if (b.fast !== undefined && typeof b.fast !== 'boolean') return bad('fast')
  if (b.effort !== undefined && !str(b.effort) && !num(b.effort)) return bad('effort')
  if (!isObj(b.context) || !num(b.context.window) || (b.context.tokens !== undefined && !num(b.context.tokens))) return bad('context')
  const c = b.compact
  if (!isObj(c) || !num(c.window) || (c.threshold !== null && !num(c.threshold)) || typeof c.enabled !== 'boolean') return bad('compact')
  if (!Array.isArray(b.rateLimits) || b.rateLimits.length > MAX_LIMITS) return bad('rateLimits')
  const rateLimits: RateLimitReading[] = []
  for (const l of b.rateLimits) {
    if (!isObj(l) || !str(l.kind) || !num(l.percentUsed) || (l.resetsAt !== undefined && !str(l.resetsAt))) return bad('rateLimits')
    rateLimits.push({ kind: l.kind, percentUsed: l.percentUsed, ...(l.resetsAt !== undefined ? { resetsAt: l.resetsAt as string } : {}) })
  }
  if (b.cost !== undefined && (!isObj(b.cost) || !num(b.cost.usd) || (b.cost.hasUnknownPrice !== undefined && b.cost.hasUnknownPrice !== true))) return bad('cost')
  if (b.email !== undefined && !str(b.email, MAX_EMAIL)) return bad('email')
  let worktree: StatusWorktree | undefined
  if (b.worktree !== undefined) {
    const w = b.worktree
    if (!isObj(w) || !str(w.name) || !str(w.path, MAX_PATH) || (w.branch !== null && !str(w.branch))) return bad('worktree')
    worktree = { name: w.name, path: w.path, branch: w.branch as string | null }
  }
  const cost = b.cost as { usd: number; hasUnknownPrice?: true } | undefined
  return {
    report: {
      session: b.session, configDir: b.configDir, at: b.at,
      model: { id: b.model.id, name: b.model.name },
      ...(b.thinking !== undefined ? { thinking: b.thinking } : {}),
      ...(b.fast !== undefined ? { fast: b.fast } : {}),
      ...(b.effort !== undefined ? { effort: b.effort as string | number } : {}),
      context: { ...(b.context.tokens !== undefined ? { tokens: b.context.tokens as number } : {}), window: b.context.window },
      compact: { window: c.window, threshold: c.threshold as number | null, enabled: c.enabled },
      rateLimits,
      ...(cost ? { cost: { usd: cost.usd, ...(cost.hasUnknownPrice ? { hasUnknownPrice: true as const } : {}) } } : {}),
      ...(b.email !== undefined ? { email: b.email } : {}),
      ...(worktree ? { worktree } : {}),
    },
  }
}

// ---- derivation

/** tokens as a percentage of the auto-compact threshold, or of the model window when auto-compact is off; capped at 100 */
export function fillOf(r: Pick<StatusReport, 'context' | 'compact'>): number | undefined {
  const { tokens, window } = r.context
  if (tokens === undefined) return undefined
  const limit = r.compact.enabled && r.compact.threshold ? r.compact.threshold : window
  return limit > 0 ? Math.min(100, tokens * 100 / limit) : undefined
}

interface Reading { percentUsed: number; resetsAt?: string; readAt: number }

/** whether `next` replaces the held reading: a later window, or the same window read later */
function fresher(held: Reading | undefined, next: Reading): boolean {
  if (!held) return true
  const a = held.resetsAt ? epoch(held.resetsAt) : 0, b = next.resetsAt ? epoch(next.resetsAt) : 0
  if (a > 0 && b > 0 && Math.abs(a - b) > SAME_WINDOW_S) return b > a
  return next.readAt >= held.readAt
}

const hashOf = (s: string) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8)

export function registerStatus(d: Daemon, o: StatusDeps): Status {
  const reports = new Map<string, StatusReport>()
  const absent = new Set<string>() // sessions looked up on disk and found without a (valid) status
  const loading = new Map<string, Promise<StatusReport | undefined>>()
  const byConfig = new Map<string, Set<string>>() // configDir -> the sessions held in memory
  const readings = new Map<string, Map<string, Reading>>() // configDir -> kind -> the freshest reading of the account
  const ledgers = new Map<string, Ledger | undefined>() // configDir -> the ledger as last read or written
  const lastLedgerIn = new Map<string, { key: string; now: number }>() // session -> the last reading applied, to skip an identical one
  const lastSent = new Map<string, string>() // session -> the status JSON the pages were last given
  const chains = new Map<string, Promise<unknown>>()
  const pathOf = o.ledgerPath ?? ((dir: string) => ledgerPath(dir))

  const hold = (r: StatusReport) => {
    const prev = reports.get(r.session)
    if (prev && prev.configDir !== r.configDir) byConfig.get(prev.configDir)?.delete(r.session)
    reports.set(r.session, r)
    absent.delete(r.session)
    let set = byConfig.get(r.configDir)
    if (!set) byConfig.set(r.configDir, set = new Set())
    set.add(r.session)
    let acc = readings.get(r.configDir)
    if (!acc) readings.set(r.configDir, acc = new Map())
    for (const l of r.rateLimits) {
      const next: Reading = { percentUsed: l.percentUsed, ...(l.resetsAt !== undefined ? { resetsAt: l.resetsAt } : {}), readAt: r.at }
      if (fresher(acc.get(l.kind), next)) acc.set(l.kind, next)
    }
  }

  /** the session's report: in memory, else from disk (validated; one that no longer fits is ignored) */
  async function load(session: string): Promise<StatusReport | undefined> {
    const held = reports.get(session)
    if (held) return held
    if (absent.has(session)) return undefined
    let p = loading.get(session)
    if (!p) {
      p = (async () => {
        const raw = await o.store.readStatus(session)
        const parsed = raw === undefined ? undefined : parseReport(raw)
        if (!parsed || 'error' in parsed || parsed.report.session !== session) { absent.add(session); return undefined }
        if (!reports.has(session)) hold(parsed.report) // a report that arrived meanwhile is newer
        return reports.get(session)
      })().finally(() => loading.delete(session))
      loading.set(session, p)
    }
    return p
  }

  async function ledgerOf(configDir: string): Promise<Ledger | undefined> {
    if (!ledgers.has(configDir)) ledgers.set(configDir, await readLedger(pathOf(configDir)))
    return ledgers.get(configDir)
  }

  function derive(r: StatusReport, ledger: Ledger | undefined): SessionStatus {
    const share = shareOf(ledger, r.session)
    const acc = readings.get(r.configDir)
    const kinds = [...(acc?.keys() ?? [])].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1))
    const limits: StatusLimit[] = kinds.map(kind => {
      const x = acc!.get(kind)!
      const key = (LEDGER_KINDS as Record<string, 's' | 'w'>)[kind]
      return { kind, percentUsed: x.percentUsed, ...(x.resetsAt !== undefined ? { resetsAt: x.resetsAt } : {}), readAt: x.readAt, ...(key ? { share: share[key] } : {}) }
    })
    const fill = fillOf(r)
    return {
      at: r.at, model: r.model,
      ...(r.thinking !== undefined ? { thinking: r.thinking } : {}),
      ...(r.fast !== undefined ? { fast: r.fast } : {}),
      ...(r.effort !== undefined ? { effort: r.effort } : {}),
      context: { ...(r.context.tokens !== undefined ? { tokens: r.context.tokens } : {}), window: r.context.window, ...(fill !== undefined ? { fill } : {}) },
      compact: r.compact, limits,
      ...(r.cost ? { cost: r.cost } : {}),
      ...(r.email !== undefined ? { email: r.email } : {}),
      ...(r.worktree ? { worktree: r.worktree } : {}),
    }
  }
  const rank = (k: string) => (k === 'five_hour' ? 0 : k === 'seven_day' ? 1 : 2)

  async function view(session: string): Promise<{ status: SessionStatus; hash: string } | undefined> {
    const r = await load(session)
    if (!r) return undefined
    const status = derive(r, await ledgerOf(r.configDir))
    const json = JSON.stringify(status)
    lastSent.set(session, json) // what a page that reads this now has
    return { status, hash: hashOf(json) }
  }

  let emitChain: Promise<unknown> = Promise.resolve()
  /** send the session's status to its pages, riding the session's current seq like asks and queued sends (sticky replay) */
  function emit(session: string, status: SessionStatus, json: string) {
    lastSent.set(session, json)
    emitChain = emitChain.then(async () => {
      const seq = (await o.store.index(session))?.seq ?? 0
      o.hub.emit(session, seq, 'status', status)
    }).catch(() => {})
  }

  /** re-derive the sessions of a config directory that have a page open, and send those whose status changed */
  async function fanOut(configDir: string, except?: string) {
    const ledger = await ledgerOf(configDir)
    for (const s of byConfig.get(configDir) ?? []) {
      if (s === except || !o.hub.clients(s)) continue
      const r = reports.get(s)
      if (!r) continue
      const status = derive(r, ledger)
      const json = JSON.stringify(status)
      if (lastSent.get(s) !== json) emit(s, status, json)
    }
  }

  const readingOf = (r: StatusReport): LedgerReading | undefined => {
    const five = r.rateLimits.find(l => l.kind === 'five_hour'), week = r.rateLimits.find(l => l.kind === 'seven_day')
    if (!five || !week) return undefined // the script updates its ledger only with both windows
    return {
      session: r.session, now: Math.floor(r.at / 1000), cost: r.cost?.usd ?? 0,
      fiveHour: five.percentUsed, weekly: week.percentUsed, fiveHourReset: five.resetsAt ?? '', weeklyReset: week.resetsAt ?? '',
    }
  }

  async function handle(r: StatusReport) {
    hold(r)
    // 1. the pages first: the figures from the report, the share from the ledger as it is
    const before = await ledgerOf(r.configDir)
    const status = derive(r, before)
    emit(r.session, status, JSON.stringify(status))
    void fanOut(r.configDir, r.session).catch(() => {})
    // 2. the ledger: this session's spend and the account's readings; a changed share or rate goes out again
    const reading = readingOf(r)
    if (reading) {
      const key = JSON.stringify([reading.cost, reading.fiveHour, reading.weekly, reading.fiveHourReset, reading.weeklyReset])
      const prev = lastLedgerIn.get(r.session)
      if (!prev || prev.key !== key || reading.now - prev.now > 600) {
        lastLedgerIn.set(r.session, { key, now: reading.now })
        const done = await updateLedger(pathOf(r.configDir), reading)
        if (!done.updated) o.log(`status ledger busy session=${r.session}: update skipped`)
        ledgers.set(r.configDir, done.ledger)
        const after = derive(reports.get(r.session) ?? r, done.ledger)
        const json = JSON.stringify(after)
        if (lastSent.get(r.session) !== json) emit(r.session, after, json)
        void fanOut(r.configDir, r.session).catch(() => {})
      }
    }
  }

  d.sock.post('/status', async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    const parsed = parseReport(b)
    if ('error' in parsed) {
      o.log(`status rejected session=${typeof b.session === 'string' && isSessionId(b.session) ? b.session : '?'}: ${parsed.error}`) // never a value
      return send(ctx.res, 400, { error: 'bad_request', message: parsed.error })
    }
    const r = parsed.report
    const isDir = await stat(r.configDir).then(s => s.isDirectory(), () => false)
    if (!isDir) {
      o.log(`status rejected session=${r.session}: bad configDir`)
      return send(ctx.res, 400, { error: 'bad_request', message: 'bad configDir' })
    }
    // one report of a session at a time, in the order they arrive
    const run = (chains.get(r.session) ?? Promise.resolve()).then(async () => {
      await o.store.writeStatus(r.session, r)
      await handle(r)
    })
    chains.set(r.session, run.catch(() => {}))
    try {
      await run
    } catch (e) {
      o.log(`status failed session=${r.session}: ${e instanceof Error ? e.message : String(e)}`)
      return send(ctx.res, 500, { error: 'internal', message: 'could not store the status' })
    }
    o.log(`status session=${r.session}`)
    send(ctx.res, 200, { ok: true })
  })

  return { view }
}
