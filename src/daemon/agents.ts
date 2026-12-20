// Agents of a session (subagent-view D1, D3, D4, D5): the pure side. One `SessionState` per agent holds its runs under the same ingest
// rules as the main conversation (`applyIngest`); this file adds the summary fields the mod pushes (`info`), the push's validation, the
// served summary (status `unknown`, the main turn an agent belongs to) and the counts. No HTTP, no disk: the store persists what
// `applyAgentPush` says.
import type { AgentCounts, AgentIndex, AgentStatus, AgentSummary } from '../shared/model.ts'
import type { AgentInfoPush, AgentPushBody, AgentPushResult } from '../shared/messages.ts'
import { applyIngest, newState, publicTurn, type SessionState, type TurnRecord, type Writes } from './ingest.ts'

/** Agent ids the daemon accepts (D5): a teammate's address (`name@session-…`) has an `@`. */
export const AGENT_ID = /^[A-Za-z0-9][A-Za-z0-9._@-]{0,127}$/
export const isAgentId = (id: unknown): id is string => typeof id === 'string' && AGENT_ID.test(id)

/** `GET agents` serves at most this many, the newest by start (D10). */
export const AGENTS_LIST_MAX = 1000

type Pushed = NonNullable<AgentInfoPush['status']>
export const PUSHED_STATUSES: readonly Pushed[] = ['running', 'waiting', 'idle', 'completed', 'failed', 'stopped']
/** a status the engine may still change: served as `unknown` while the session's mod is not pushing (D5) */
const ACTIVE: readonly string[] = ['running', 'waiting', 'idle']
const KINDS = ['subagent', 'teammate', 'workflow'] as const

/** The stored summary fields of an agent: what the mod's `info` pushes add up to. */
export interface AgentInfo {
  /** absent: an adopted agent or a plugin spawn the main transcript does not name */
  call?: string
  parent?: string
  type: string
  description: string
  name?: string
  model?: string
  background: boolean
  kind: (typeof KINDS)[number]
  statusOnly?: true
  status: Pushed
  startedAt: number
  endedAt?: number
  runStartedAt?: number
  durationMs?: number
}

/** One agent in memory: its runs (as a session state of its own, `id` the agent's) and its summary fields. */
export interface AgentRec {
  id: string
  state: SessionState
  info: AgentInfo
  /** no `state.json` was read for it: whatever is under its `t/` is from an unknown history (as for a session) */
  fresh: boolean
}
export type AgentTable = Map<string, AgentRec>

const STR = ['call', 'parent', 'type', 'description', 'name', 'model'] as const
const NUM = ['startedAt', 'durationMs'] as const

/** Check an `info` push: the fields it may carry, by type. A string is the error. */
export function parseInfo(raw: unknown): AgentInfoPush | string {
  if (raw === undefined) return {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return 'bad info'
  const r = raw as Record<string, unknown>
  const out: AgentInfoPush = {}
  for (const k of STR) {
    if (r[k] === undefined) continue
    if (typeof r[k] !== 'string' || (r[k] as string).length > 2000) return `bad info.${k}`
    ;(out as Record<string, unknown>)[k] = r[k]
  }
  for (const k of NUM) {
    if (r[k] === undefined) continue
    if (typeof r[k] !== 'number' || !Number.isFinite(r[k])) return `bad info.${k}`
    ;(out as Record<string, unknown>)[k] = r[k]
  }
  for (const k of ['endedAt', 'runStartedAt'] as const) {
    if (r[k] === undefined) continue
    if (r[k] !== null && (typeof r[k] !== 'number' || !Number.isFinite(r[k]))) return `bad info.${k}`
    ;(out as Record<string, unknown>)[k] = r[k]
  }
  if (r.background !== undefined) { if (typeof r.background !== 'boolean') return 'bad info.background'; out.background = r.background }
  if (r.statusOnly !== undefined) { if (r.statusOnly !== true) return 'bad info.statusOnly'; out.statusOnly = true }
  if (r.kind !== undefined) { if (!KINDS.includes(r.kind as never)) return 'bad info.kind'; out.kind = r.kind as AgentInfo['kind'] }
  if (r.status !== undefined) { if (!PUSHED_STATUSES.includes(r.status as Pushed)) return 'bad info.status'; out.status = r.status as Pushed }
  return out
}

/** The fields of a new agent that no push named: an agent the daemon first hears of through a full push without `info`. */
const defaults = (now: number): AgentInfo => ({ type: 'agent', description: '', background: false, kind: 'subagent', status: 'running', startedAt: now })

/** Merge a checked push into the stored fields (`null` clears `endedAt` and `runStartedAt`). Returns whether anything changed. */
export function mergeInfo(info: AgentInfo, push: AgentInfoPush): boolean {
  let changed = false
  const set = (k: keyof AgentInfo, v: unknown) => {
    const cur = info as unknown as Record<string, unknown>
    if (v === null || v === undefined) { if (k in cur) { delete cur[k]; changed = true }; return }
    if (cur[k] !== v) { cur[k] = v; changed = true }
  }
  for (const k of Object.keys(push) as (keyof AgentInfoPush)[]) set(k as keyof AgentInfo, push[k])
  return changed
}

export interface AgentOutcome {
  result: AgentPushResult
  /** what to persist; undefined when nothing changed */
  writes?: Writes
  /** the agent (also when it was just created) */
  rec?: AgentRec
  created?: true
  /** an edit or Bash call of the agent's runs became done or failed (the `worktree` hint) */
  touched?: true
}

const bad = (status: 400 | 404, error: string): AgentOutcome => ({ result: { status, error } })

/**
 * Apply one agent push to the session's table. Mutates the table only for a push that is accepted.
 * - An unknown agent is created by a full push (`from: 0`), also with no messages (`info` alone); a delta for it is `409 resync`.
 * - The runs follow `applyIngest` (own seq, idempotent, sealing). `info` is merged on top; a change of `info` alone bumps the agent's
 *   seq, so its `rev` moves whenever the summary does.
 * - A push with messages for a status-only agent is refused (`400`): no runs are recorded for it (D3).
 */
export function applyAgentPush(table: AgentTable, body: AgentPushBody, now: number, sessionsRoot?: string): AgentOutcome {
  if (!isAgentId(body.agent)) return bad(400, 'bad agent id')
  if (!Array.isArray(body.messages) || !Number.isInteger(body.from) || body.from < 0 || !Number.isInteger(body.base) || body.base < 0) return bad(400, 'bad agent push')
  const info = parseInfo(body.info)
  if (typeof info === 'string') return bad(400, info)
  let rec = table.get(body.agent)
  const created = !rec
  if (!rec) {
    if (body.from !== 0) return { result: { status: 409, resync: true } }
    rec = { id: body.agent, state: newState(body.agent), info: defaults(now), fresh: true }
  }
  const statusOnly = rec.info.statusOnly === true || info.statusOnly === true
  if (statusOnly && body.messages.length) return bad(400, 'status-only agent: no runs are recorded')

  // applyIngest changes nothing when it refuses a push, so the record is only touched once it accepted
  const { state } = rec
  const before = state.seq
  const r = applyIngest(state, { session: body.agent, base: body.base, from: body.from, messages: body.messages, ...(body.ended === true ? { ended: true } : {}) }, sessionsRoot, lookupOf(table), true)
  if (r.result.status !== 200) return r.result.status === 409 ? { result: r.result } : bad(400, 'bad agent push')
  const infoChanged = mergeInfo(rec.info, info)
  // a new agent or a change of `info` alone moves the agent's seq too, so `rev` moves whenever the summary does
  if ((created || infoChanged) && state.seq === before) state.seq += 1
  if (created || infoChanged) r.writes.dirty = true
  if (created) table.set(rec.id, rec)
  return {
    result: { status: 200, seq: state.seq },
    ...(r.writes.dirty ? { writes: r.writes } : {}),
    rec,
    ...(created ? { created: true as const } : {}),
    ...(r.result.changed.touched ? { touched: true as const } : {}),
  }
}

/** Which main turn an agent belongs to: the turn whose Agent call linked it, or the root of its `parent` chain (D5); a workflow agent by its `call`. */
export function turnResolver(records: readonly TurnRecord[], table: AgentTable): (rec: AgentRec) => number | undefined {
  const byAgent = new Map<string, number>()
  const byCall = new Map<string, number>()
  for (const r of records) {
    for (const a of r.agents ?? []) if (!byAgent.has(a)) byAgent.set(a, r.n)
    for (const c of r.agentCalls ?? []) if (!byCall.has(c)) byCall.set(c, r.n)
  }
  return rec => {
    let root = rec
    for (let i = 0; i < 16; i++) {
      const p = root.info.parent ? table.get(root.info.parent) : undefined
      if (!p || p === rec) break
      root = p
    }
    return byAgent.get(root.id) ?? (root.info.call ? byCall.get(root.info.call) : undefined)
  }
}

/** The served status: a stored running, waiting or idle agent is `unknown` while the session's mod has not pushed since this daemon started. */
export const servedStatus = (info: AgentInfo, live: boolean): AgentStatus => (!live && ACTIVE.includes(info.status) ? 'unknown' : info.status)

/** The summary of an agent as served and sent on `agent` events. */
export function summarize(rec: AgentRec, live: boolean, turnOf: (rec: AgentRec) => number | undefined): AgentSummary {
  const { info, state } = rec
  const runs = state.records.length
  const last = state.records.at(-1)
  const status = servedStatus(info, live)
  const ended = info.status === 'completed' || info.status === 'failed' || info.status === 'stopped'
  const turn = turnOf(rec)
  // an ended agent's time is how long it lived (what the engine's own "finished · 29s" says), not the engine's sum of its runs
  // (the mod sends that sum: a background agent waiting on its child has a short run, a long life)
  const duration = ended && info.endedAt !== undefined ? Math.max(0, info.endedAt - info.startedAt) : info.durationMs
  const edits = state.records.reduce((n, r) => n + r.editPaths.length, 0)
  return {
    id: rec.id,
    call: info.call ?? '',
    ...(info.parent ? { parent: info.parent } : {}),
    ...(turn !== undefined ? { turn } : {}),
    type: info.type,
    description: info.description,
    ...(info.name ? { name: info.name } : {}),
    ...(info.model ? { model: info.model } : {}),
    background: info.background,
    kind: info.kind,
    ...(info.statusOnly ? { statusOnly: true as const } : {}),
    status,
    startedAt: info.startedAt,
    ...(info.endedAt !== undefined ? { endedAt: info.endedAt } : {}),
    ...(info.runStartedAt !== undefined ? { runStartedAt: info.runStartedAt } : {}),
    ...(duration !== undefined ? { durationMs: duration } : {}),
    runs,
    rev: state.seq,
    sealed: ended && (runs === 0 || !!last?.sealed),
    ...(last && !last.sealed ? { live: { k: last.n, rev: last.rev } } : {}),
    ...(edits ? { edits } : {}),
  }
}

/** All summaries, ordered by start (then id). */
export function summaries(table: AgentTable, records: readonly TurnRecord[], live: boolean): AgentSummary[] {
  const turnOf = turnResolver(records, table)
  return [...table.values()].map(r => summarize(r, live, turnOf)).sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1))
}

/** `index.agents`: the agents of the session and how many work now (running, or waiting on their own work). */
export function countAgents(table: AgentTable, live: boolean): AgentCounts {
  let running = 0
  for (const r of table.values()) {
    const s = servedStatus(r.info, live)
    if (s === 'running' || s === 'waiting') running++
  }
  return { total: table.size, running }
}

/** `GET a/<id>`: the summary and one index line per run. */
export function agentIndex(rec: AgentRec, live: boolean, turnOf: (rec: AgentRec) => number | undefined): AgentIndex {
  return { ...summarize(rec, live, turnOf), runList: rec.state.records.map(publicTurn) }
}

/** What a main push's notice recognition (D12) needs. */
export const lookupOf = (table: AgentTable) => (id: string) => {
  const r = table.get(id)
  return r && { ...(r.info.name ? { name: r.info.name } : {}), description: r.info.description }
}
