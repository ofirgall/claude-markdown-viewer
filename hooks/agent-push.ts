// The mod's side of the agent ingest (subagent-view D3, D4): one `Acked` per agent, the same `planPush` as the main
// conversation, pushed to `POST /ingest/agent` with a per-agent throttle, one push in flight overall, and the agent's
// summary fields (`info`) as the engine shows them. Pure: no `$`, no Node. register.tsx wires it to the engine.
// The daemon's rules are group 4's (src/daemon/agents.ts).
import type { AgentInfoPush, AgentPushBody } from '../src/shared/messages'
import { clean, emptyAcked, liveStartOf, planPush, type Acked, type Msg, type PostResult } from './push'

/** Agent ids the daemon accepts (subagent-view D5): a teammate's address has an `@`. */
export const AGENT_ID = /^[A-Za-z0-9][A-Za-z0-9._@-]{0,127}$/
/** At most one push per agent per this many ms; the first push and the `ended` push skip it. */
export const AGENT_THROTTLE_MS = 1000
/** `$.agent.list()` is read at most this often across pushes ("one read per batch"). */
export const LIST_MAX_AGE_MS = 1000
/** A pane teammate raises no events, so its status is read from the list on this period while one is alive. */
export const SWEEP_MS = 5000

/** What the mod uses of an `AgentInfo` of `$.agent.list()`. */
export interface AgentListEntry {
  id: string
  type: string
  description: string
  status: 'pending' | 'running' | 'waiting' | 'idle' | 'completed' | 'failed' | 'killed' | string
  kind?: string
  name?: string
  teammateId?: string
  model?: string
  startTime: number
  parentId?: string
}

/** What the mod knows of an agent when it registers it (from `agent.spawn`, or from the list on adoption). */
export interface AgentReg {
  id: string
  /** tool_use_id of the call that started it; unknown for an adopted agent the main transcript does not name */
  call?: string
  parent?: string
  type: string
  description: string
  name?: string
  model?: string
  background: boolean
  kind: 'subagent' | 'teammate' | 'workflow'
  /** no messages are read or pushed: a workflow agent, a teammate in its own pane (D3) */
  statusOnly?: boolean
  fork?: boolean
  /** the spawn's `prompt`: the task, when the transcript does not hold it */
  prompt?: string
  startedAt: number
}

export type PushedStatus = NonNullable<AgentInfoPush['status']>

/** A teammate's address, as `agent.spawn` and `$.agent.list()` give a teammate that runs in a pane of its own. */
export const isPaneAddress = (id: string): boolean => id.includes('@')

/** The list's status as an agent status; `killed` is stopped (D4). */
export function statusFromList(s: string): PushedStatus | undefined {
  switch (s) {
    case 'pending': case 'running': return 'running'
    case 'waiting': return 'waiting'
    case 'idle': return 'idle'
    case 'completed': return 'completed'
    case 'failed': return 'failed'
    case 'killed': return 'stopped'
    default: return undefined
  }
}

/** A turn's end as an agent status (D4): `answer` → completed (a teammate: idle), `aborted` → stopped, `error` and `refusal` → failed. */
export function statusFromComplete(reason: string, kind: AgentReg['kind']): PushedStatus {
  if (reason === 'aborted') return 'stopped'
  if (reason === 'error' || reason === 'refusal') return 'failed'
  return kind === 'teammate' ? 'idle' : 'completed'
}

const ENDED: ReadonlySet<string> = new Set(['completed', 'failed', 'stopped'])
export const isEnded = (s: string | undefined): boolean => s !== undefined && ENDED.has(s)

/**
 * An in-process teammate's transcript is not append-only while its loop lives (spike 1.1): the engine puts a queued mailbox
 * message early and repeats the first task (`task, wake, task, a, …`). Each run of consecutive messages with prompt text
 * collapses into the last of the run; the queued message shows once, where the engine records it.
 */
export function collapseUserRuns(msgs: readonly Msg[]): readonly Msg[] {
  const isPrompt = (m: Msg | undefined) => !!m && m.role === 'user' && !m.toolResults?.length && clean(m.text) !== ''
  let out: Msg[] | undefined
  for (let i = 0; i < msgs.length; i++) {
    if (isPrompt(msgs[i]) && isPrompt(msgs[i + 1])) { out ??= msgs.slice(0, i) as Msg[]; continue }
    out?.push(msgs[i]!)
  }
  return out ?? msgs
}

export interface AgentDeps {
  /** the session the mod is bound to now ('' before session.start) */
  session: () => string
  /** the agent's transcript as the daemon reads it (mirrored: links, edit results); undefined when the engine denies the read */
  messages: (agent: string) => Promise<readonly Msg[] | undefined>
  /** `$.agent.list()` */
  list: () => Promise<readonly AgentListEntry[]>
  /** `POST /ingest/agent` */
  post: (body: AgentPushBody) => Promise<PostResult>
  /** the daemon speaks agents (its `/health` protocol minor); false turns agent pushes off */
  daemonOk: () => Promise<boolean>
  /** start the daemon again after a connection failure */
  reensure: () => Promise<void>
  now: () => number
  /** run `f` after `ms`; returns a canceller */
  after: (f: () => void, ms: number) => () => void
  /** an agent's run was sealed on the daemon and acknowledged (the edit results of its calls can go) */
  sealed?: (agent: string) => void
  log: (line: string) => void
}

interface Entry {
  reg: AgentReg
  acked: Acked
  /** what the summary should say now, and what the daemon was last sent */
  desired: AgentInfoPush
  sent: AgentInfoPush
  /** index of the agent's first own message in the engine's transcript, once found (a fork's inherited prefix comes before) */
  offset?: number
  /** the text of the agent's first `turn.start`: its first task */
  firstTask?: string
  /** the last run's turn completed (and no run started since) */
  ended: boolean
  /** sum of the runs' turn durations */
  duration: number
  pushed: boolean
  lastAt: number
  dirty: boolean
  wantEnded: boolean
  queued: boolean
  timer?: () => void
  denied: boolean
  /** the list has named it at least once (a teammate absent from the list before that is not gone, only not listed yet) */
  seen: boolean
}

/** All agents of the mod's session. */
export function createAgents(deps: AgentDeps) {
  const entries = new Map<string, Entry>()
  const queue: Entry[] = []
  let inflight = false
  let off = false // the daemon does not speak agents
  let listAt = -Infinity
  let sweeping: (() => void) | undefined

  const log = (line: string) => deps.log(`agents: ${line}`)

  // ---- registration

  function register(reg: AgentReg): boolean {
    if (!AGENT_ID.test(reg.id)) { log(`not tracking ${reg.id.slice(0, 40)}: not an id the daemon takes`); return false }
    const had = entries.get(reg.id)
    if (had) return true
    const statusOnly = reg.statusOnly === true
    const e: Entry = {
      reg: { ...reg, statusOnly },
      acked: emptyAcked(), desired: {}, sent: {}, ended: false, duration: 0, pushed: false, lastAt: -Infinity,
      dirty: false, wantEnded: false, queued: false, denied: false, seen: false,
    }
    e.desired = {
      ...(reg.call ? { call: reg.call } : {}), ...(reg.parent ? { parent: reg.parent } : {}),
      type: reg.type, description: reg.description, ...(reg.name ? { name: reg.name } : {}), ...(reg.model ? { model: reg.model } : {}),
      background: reg.background, kind: reg.kind, ...(statusOnly ? { statusOnly: true as const } : {}),
      status: 'running', startedAt: reg.startedAt, runStartedAt: reg.startedAt,
    }
    entries.set(reg.id, e)
    if (statusOnly && reg.kind === 'teammate') startSweep()
    request(reg.id)
    return true
  }

  const entryOf = (id: string | undefined) => (id === undefined ? undefined : entries.get(id))

  // ---- the engine's events

  function turnStart(id: string, text: string): void {
    const e = entryOf(id)
    if (!e) return
    e.firstTask ??= text
    e.ended = false
    e.desired.status = 'running'
    e.desired.runStartedAt = deps.now()
    e.desired.endedAt = null
    request(id)
  }

  function turnComplete(id: string, c: { reason: string; durationMs?: number }): void {
    const e = entryOf(id)
    if (!e) return
    const status = statusFromComplete(c.reason, e.reg.kind)
    e.ended = true
    e.duration += Math.max(0, c.durationMs ?? 0)
    e.desired.status = status
    e.desired.runStartedAt = null
    e.desired.durationMs = e.duration
    if (status !== 'idle') e.desired.endedAt = deps.now()
    request(id, { ended: true })
  }

  /** a tool call or a step of the agent's loop: its transcript changed */
  const touch = (id: string | undefined): void => { if (id !== undefined && entries.has(id)) request(id) }

  // ---- the list

  function applyList(list: readonly AgentListEntry[]): void {
    const byId = new Map(list.map(a => [a.id, a]))
    for (const [id, e] of entries) {
      if (e.reg.kind === 'workflow') continue // the list never names a workflow's agent (spike 1.3)
      const row = byId.get(id)
      if (!row) {
        // a teammate that left the list without an event (stopped while idle, or its pane closed): it is gone
        if (e.seen && e.reg.kind === 'teammate' && !isEnded(e.desired.status)) { e.desired.status = 'stopped'; e.desired.endedAt = deps.now(); request(id) }
        continue
      }
      e.seen = true
      if (row.model && row.model !== e.desired.model) e.desired.model = row.model
      if (row.startTime && row.startTime !== e.desired.startedAt) e.desired.startedAt = row.startTime
      const s = statusFromList(row.status)
      // a subagent that ended its turn stays as `turn.complete` set it: the list says `completed` for it, and later nothing
      if (s && (e.reg.kind === 'teammate' || !e.ended) && s !== e.desired.status) {
        e.desired.status = s
        if (isEnded(s)) e.desired.endedAt ??= deps.now()
        else if (e.desired.endedAt) e.desired.endedAt = null
        request(id)
      }
    }
  }

  /** read the list now (or reuse a read under a second old) and apply it */
  async function refresh(force = false): Promise<void> {
    if (!force && deps.now() - listAt < LIST_MAX_AGE_MS) return
    listAt = deps.now()
    let list: readonly AgentListEntry[]
    try { list = await deps.list() } catch (err) { log(`list failed: ${String((err as Error)?.message ?? err)}`); return }
    applyList(list)
  }

  function startSweep(): void {
    if (sweeping) return
    const tick = () => {
      sweeping = undefined
      const alive = [...entries.values()].some(e => e.reg.kind === 'teammate' && e.reg.statusOnly && !isEnded(e.desired.status))
      if (!alive) return
      sweeping = deps.after(tick, SWEEP_MS)
      void refresh(true)
    }
    sweeping = deps.after(tick, SWEEP_MS)
  }

  /**
   * Take up the agents already running (session.start, and after a reload): entries of the list in a status that is not an end.
   * `callOf` finds the main transcript's Agent tool use that started one.
   */
  async function adopt(list: readonly AgentListEntry[], callOf: (id: string) => string | undefined): Promise<void> {
    for (const a of list) {
      if (entries.has(a.id) || isEnded(statusFromList(a.status))) continue
      const pane = isPaneAddress(a.id)
      const teammate = a.kind === 'in_process_teammate'
      const call = callOf(a.id)
      register({
        id: a.id, ...(call ? { call } : {}), ...(a.parentId && entries.has(a.parentId) ? { parent: a.parentId } : {}),
        type: a.type, description: a.description, ...(a.name ? { name: a.name } : {}), ...(a.model ? { model: a.model } : {}),
        background: teammate, kind: teammate ? 'teammate' : 'subagent', ...(pane ? { statusOnly: true } : {}),
        startedAt: a.startTime || deps.now(),
      })
      const e = entries.get(a.id)
      const s = statusFromList(a.status)
      if (e && s) e.desired.status = s
    }
  }

  // ---- stop-agent's view

  /** how the mod holds an agent: `runs` (messages are pushed), `status-only`, or not at all */
  function tracked(id: string): 'runs' | 'status-only' | undefined {
    const e = entries.get(id)
    return !e ? undefined : e.reg.statusOnly ? 'status-only' : 'runs'
  }

  /** after a `TaskStop`: read the list again and push (a stopped idle teammate raises no event) */
  async function afterStop(id: string): Promise<void> {
    await refresh(true)
    const e = entries.get(id)
    if (e) request(id)
  }

  // ---- the pusher

  function request(id: string, opts: { ended?: boolean } = {}): void {
    const e = entries.get(id)
    if (!e || off) return
    e.dirty = true
    if (opts.ended) e.wantEnded = true
    if (!e.pushed || e.wantEnded) { ready(e); return }
    const wait = e.lastAt + AGENT_THROTTLE_MS - deps.now()
    if (wait <= 0) ready(e)
    else if (!e.timer) e.timer = deps.after(() => { e.timer = undefined; ready(e) }, wait)
  }

  function ready(e: Entry): void {
    if (e.timer) { e.timer(); e.timer = undefined }
    if (!e.queued) { e.queued = true; queue.push(e) }
    pump()
  }

  function pump(): void {
    if (inflight) return
    const e = queue.shift()
    if (!e) return
    e.queued = false
    inflight = true
    e.lastAt = deps.now()
    e.pushed = true
    const wasEnded = e.wantEnded
    e.dirty = false
    e.wantEnded = false
    void once(e).then(ok => { if (!ok && wasEnded) e.wantEnded = true }, err => {
      log(`push error: ${String((err as Error)?.message ?? err)}`)
      if (wasEnded) e.wantEnded = true
    }).finally(() => {
      inflight = false
      if (e.dirty) request(e.reg.id, e.wantEnded ? { ended: true } : {})
      pump()
    })
  }

  /** the agent's own messages in the daemon's shape: collapsed (teammate), cut at the first own task (offset), task first */
  function shape(e: Entry, raw: readonly Msg[]): readonly Msg[] {
    let msgs = e.reg.kind === 'teammate' ? collapseUserRuns(raw) : raw
    const task = e.firstTask === undefined ? undefined : clean(e.firstTask)
    if (e.offset === undefined && e.reg.fork) {
      const at = task ? msgs.findIndex(m => m.role === 'user' && clean(m.text) === task) : -1
      if (at >= 0) e.offset = at
    }
    // a fork inherits its parent's conversation: from its own task on; until that is found, from the last prompt (D3)
    const start = e.reg.fork ? e.offset ?? liveStartOf(msgs) : 0
    if (start > 0) msgs = msgs.slice(start)
    const first = msgs[0]
    const hasTask = !!first && first.role === 'user' && clean(first.text) !== ''
    if (!hasTask && !e.reg.fork && e.reg.prompt && clean(e.reg.prompt)) {
      // a session that does not persist its transcripts gives a subagent's list with no task message (spike 1.2)
      msgs = [{ role: 'user', text: e.reg.prompt, toolUses: [] }, ...msgs]
    }
    return msgs
  }

  function infoDiff(e: Entry, full: boolean): AgentInfoPush | undefined {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(e.desired)) {
      if (v === undefined) continue
      if (!full && JSON.stringify(e.sent[k as keyof AgentInfoPush]) === JSON.stringify(v)) continue
      out[k] = v
    }
    return Object.keys(out).length ? (out as AgentInfoPush) : undefined
  }

  /** returns false when the push did not reach the daemon */
  async function once(e: Entry): Promise<boolean> {
    if (off || !(await deps.daemonOk())) { off = true; return true }
    const session = deps.session()
    if (!session) return true
    await refresh()
    let raw: readonly Msg[] | undefined
    if (!e.reg.statusOnly) {
      raw = await deps.messages(e.reg.id)
      if (raw === undefined && !e.denied) { e.denied = true; log(`${e.reg.id}: the engine does not give its messages; sending its status only`) }
    }
    let full = false
    let reensured = false
    for (let attempt = 0; attempt < 4; attempt++) {
      const snapshot = { ...e.desired }
      const messages = raw === undefined ? undefined : shape(e, raw)
      const plan = planPush(e.acked, { session, messages: messages ?? [], ended: e.ended, full })
      const info = infoDiff(e, full)
      const withMessages = messages !== undefined && !plan.empty
      if (!withMessages && !info) return true
      const body: AgentPushBody = {
        session, agent: e.reg.id,
        base: e.acked.seq, from: withMessages ? plan.body.from : e.acked.hashes.length, messages: withMessages ? plan.body.messages : [],
        ...(info ? { info } : {}),
        ...(withMessages && plan.body.ended ? { ended: true as const } : {}),
      }
      let res: PostResult
      try {
        res = await deps.post(body)
      } catch (err) {
        if (reensured) { log(`push failed: ${String(err)}`); return false }
        reensured = true
        try { await deps.reensure() } catch (err2) { log(`ensure failed: ${String(err2)}`); return false }
        off = false // the daemon may be a newer one now
        if (!(await deps.daemonOk())) { off = true; return true }
        continue
      }
      if (res.status === 200 && typeof res.seq === 'number') {
        if (withMessages) e.acked = { ...plan.next, seq: res.seq }
        else e.acked = { ...e.acked, seq: res.seq }
        e.sent = snapshot
        if (withMessages && plan.body.ended) deps.sealed?.(e.reg.id)
        return true
      }
      if (res.status === 409 && !full) { full = true; e.acked = emptyAcked(); e.sent = {}; continue }
      if (res.status === 404 && res.error !== 'unknown session') {
        off = true // no such route: a daemon from before agents
        log('the daemon answered 404: no agent pushes to it')
        return true
      }
      log(`push refused: ${res.status}${res.error ? ` ${res.error}` : ''}`)
      return false
    }
    return false
  }

  return {
    register, adopt, turnStart, turnComplete, touch, refresh, afterStop, tracked,
    has: (id: string | undefined) => id !== undefined && entries.has(id),
    /** the agent's resolved fields, for tests and stop-agent */
    status: (id: string) => entries.get(id)?.desired.status,
    /** a new conversation, or the daemon is a different one: nothing carries over */
    reset(): void {
      for (const e of entries.values()) e.timer?.()
      entries.clear(); queue.length = 0
      sweeping?.(); sweeping = undefined
      listAt = -Infinity
      off = false
    },
    /** the daemon may speak agents now (it was restarted) */
    daemonChanged(): void { off = false },
    get ids() { return [...entries.keys()] },
  }
}

export type Agents = ReturnType<typeof createAgents>
