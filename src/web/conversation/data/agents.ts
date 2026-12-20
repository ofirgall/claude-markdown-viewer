// The agents data layer (subagent-view design "Data layer"): the summary table from the `agents` and `agent` events, the agent index
// (`a/<id>`) and its runs (`a/<id>/r/<k>`) fetched on demand. Created with the session (`createSession` wires the two events); every
// request goes through the session's Transport. Runs are pulled, never pushed: a sealed run once (an LRU of 30, immutable at its rev),
// the live run again when the summary's `live.rev` moves ahead, and only while something shows it with the document visible.
import { batch, createEffect, createSignal, onCleanup, untrack, type Accessor } from 'solid-js'
import { createStore, produce, reconcile } from 'solid-js/store'
import type { AgentIndex, AgentSummary, SessionIndex, SseEvents, Turn } from '../../../shared/model'
import type { Transport } from './transport'

/** A fetched thing's state: `missing` is a 404 (the route is not forwarded by a host, or the agent has no runs), `error` any other failure. */
export type Fetched<T> =
  | { state: 'unloaded' }
  | { state: 'loading' }
  | { state: 'data'; rev: number; value: T; /** a newer rev is being fetched */ stale: boolean }
  | { state: 'missing' }
  | { state: 'error' }

export type RunRecord = Fetched<Turn>
export type AgentRecord = Fetched<AgentIndex>

const UNLOADED = { state: 'unloaded' } as const

export interface AgentsState {
  /** the summary table, by agent id */
  agents: Record<string, AgentSummary>
  /** ids by start, as the daemon lists them (a summary that arrived by itself is appended) */
  order: string[]
  /** the last `agents` event (or `GET agents`) was cut at the daemon's cap */
  truncated: boolean
  /** an `agents` event or a `GET agents` filled the table: the counts come from it, not from a (possibly replayed) index */
  loaded: boolean
  /** agent indexes (`a/<id>`), by id */
  index: Record<string, AgentRecord>
  /** runs, keyed `<id>/<k>` */
  runs: Record<string, RunRecord>
}

/** A document's visibility, injectable for tests (the page's `document` by default). */
export interface VisibilitySource {
  hidden(): boolean
  /** subscribe to changes; returns the unsubscribe */
  listen(fn: () => void): () => void
}

const docVisibility = (): VisibilitySource | undefined => {
  if (typeof document === 'undefined') return undefined
  return {
    hidden: () => document.visibilityState === 'hidden',
    listen(fn) { document.addEventListener('visibilitychange', fn); return () => document.removeEventListener('visibilitychange', fn) },
  }
}

export interface AgentsOptions {
  /** the session's index (the gate and the counts before the first `agents` event) */
  index: () => SessionIndex | null
  visibility?: VisibilitySource
  /** sealed runs kept (default 30) */
  maxRuns?: number
}

/** Statuses that count as running for the chip and the list's "Running" group. */
export const RUNNING = new Set(['running', 'waiting'])
export const ACTIVE = new Set(['running', 'waiting', 'idle'])

export interface StopAnswer { result: 'stopped' | 'not-running' }
export type StopOutcome = { ok: true; result: StopAnswer['result'] } | { ok: false; status?: number; code: string; message?: string }

export interface Agents {
  state: AgentsState
  /** the daemon serves agents (`index.agents` is present): every agents surface renders under this */
  on(): boolean
  /** running (and waiting) agents: from the table once it is loaded, else from the index */
  running(): number
  /** every agent the session started: from the table once loaded, else from the index */
  total(): number
  /** the summary of `id`; a missing one is fetched once through `a/<id>` (a list cut at the cap, or an event not in yet) */
  summary(id: string): AgentSummary | undefined
  /** `GET agents` when the list opens on an empty table while the index says there are agents */
  ensureList(): void
  /** the agent's index (its runs), fetched while `active()`; again when its `runs`, `live.k` or `sealed` changes */
  useAgent(id: Accessor<string>, active?: Accessor<boolean>): Accessor<AgentRecord>
  /** run `k` of the agent, fetched only while `active()` and the document is visible (see the module comment) */
  useRun(id: Accessor<string>, k: Accessor<number>, active?: Accessor<boolean>): Accessor<RunRecord>
  /** a fetch failed: try again (the retry line) */
  retryAgent(id: string): void
  retryRun(id: string, k: number): void
  /** `POST agents/<id>/stop` with a request id; one automatic retry after a network error reuses it (D8). For group 11's Stop. */
  stop(id: string, requestId?: string, from?: 'desktop' | 'phone'): Promise<StopOutcome>
  /** the daemon host's clock minus ours (ms), from the last response's `Date` header; 0 while unknown or within the header's resolution */
  clockOffset: Accessor<number>
  applyAgents(e: SseEvents['agents']): void
  applyAgent(e: SseEvents['agent']): void
  /** the stream is back after a break: live runs in use are fetched once */
  onReconnect(): void
  close(): void
}

/** The agent id as a path segment (a teammate's `@` goes as `%40`). */
export const agentPath = (id: string): string => `a/${encodeURIComponent(id)}`

let reqSeq = 0
export const newRequestId = (): string => (globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++reqSeq).toString(36)}`)

export function createAgents(transport: Transport, o: AgentsOptions): Agents {
  const vis = o.visibility ?? docVisibility()
  const maxRuns = o.maxRuns ?? 30
  const [state, setState] = createStore<AgentsState>({ agents: {}, order: [], truncated: false, loaded: false, index: {}, runs: {} })
  const [visible, setVisible] = createSignal(!(vis?.hidden() ?? false))
  const [offset, setOffset] = createSignal(0)
  let closed = false
  const unlisten = vis?.listen(() => setVisible(!vis.hidden()))

  /** keep the host's clock offset (U12): the Date header has a resolution of 1 s, so only a larger skew is applied */
  const noteDate = (r: Response) => {
    const d = r.headers.get('date')
    if (!d) return
    const t = Date.parse(d)
    if (!Number.isFinite(t)) return
    const off = t + 500 - Date.now()
    setOffset(Math.abs(off) > 1500 ? off : 0)
  }
  const get = async (path: string, init?: RequestInit): Promise<Response> => {
    const r = await transport.fetch(path, init)
    noteDate(r)
    return r
  }

  // ---- summaries
  const upsert = (a: AgentSummary) => {
    batch(() => {
      if (!state.agents[a.id]) setState('order', state.order.length, a.id)
      setState('agents', a.id, reconcile(a))
    })
  }
  const applyAgents = (e: SseEvents['agents']) => {
    const list = e.agents ?? []
    batch(() => {
      const next: Record<string, AgentSummary> = {}
      for (const a of list) next[a.id] = a
      setState('agents', reconcile(next, { merge: true }))
      const ids = list.map(a => a.id)
      if (ids.length !== state.order.length || ids.some((id, i) => state.order[i] !== id)) setState('order', ids)
      if (state.truncated !== !!e.truncated) setState('truncated', !!e.truncated)
      if (!state.loaded) setState('loaded', true)
    })
  }
  const applyAgent = (a: SseEvents['agent']) => {
    const cur = state.agents[a.id]
    // an older summary is ignored; the same rev may still carry a new status (the daemon's derived `unknown`)
    if (cur && a.rev < cur.rev) return
    upsert(a)
  }

  // ---- a summary that is not in the table: `a/<id>` once
  const asked = new Set<string>()
  const fetchSummary = async (id: string) => {
    try {
      const r = await get(agentPath(id))
      if (!r.ok) return
      const idx = (await r.json()) as AgentIndex
      if (closed) return
      const { runList, ...sum } = idx
      if (!state.agents[id] || state.agents[id]!.rev <= sum.rev) upsert(sum as AgentSummary)
      setIndex(id, idx)
    } catch { asked.delete(id) /* asked again the next time something reads it */ }
  }

  let listAsked = false
  const ensureList = () => {
    if (listAsked || state.order.length || !(o.index()?.agents?.total)) return
    listAsked = true
    void (async () => {
      try {
        const r = await get('agents')
        if (!r.ok) { listAsked = false; return }
        const body = (await r.json()) as SseEvents['agents']
        if (closed) return
        // an `agents` event that arrived meanwhile is as new: only fill an empty table
        if (!state.loaded) applyAgents(body)
      } catch { listAsked = false }
    })()
  }

  // ---- agent indexes
  const setIndex = (id: string, idx: AgentIndex) => setState('index', id, { state: 'data', rev: idx.rev, value: idx, stale: false })
  const idxGen = new Map<string, number>()
  const fetchIndex = async (id: string) => {
    const g = (idxGen.get(id) ?? 0) + 1
    idxGen.set(id, g)
    const sum = state.agents[id]
    const cur = state.index[id]
    if (cur?.state === 'data') setState('index', id, produce(r => { if (r.state === 'data') r.stale = true }))
    else setState('index', id, { state: 'loading' })
    try {
      // a sealed agent is asked at its own rev: immutable in the browser's cache
      const r = await get(`${agentPath(id)}${sum?.sealed ? `?rev=${sum.rev}` : ''}`)
      if (closed || idxGen.get(id) !== g) return
      if (r.status === 404) return void setState('index', id, { state: 'missing' })
      if (!r.ok) throw new Error(String(r.status))
      const idx = (await r.json()) as AgentIndex
      if (closed || idxGen.get(id) !== g) return
      setState('index', id, reconcile({ state: 'data', rev: idx.rev, value: idx, stale: false } as AgentRecord, { key: 'n', merge: true }))
      const { runList, ...s } = idx
      if (!state.agents[id] || state.agents[id]!.rev < s.rev) upsert(s as AgentSummary)
    } catch {
      if (closed || idxGen.get(id) !== g) return
      if (state.index[id]?.state === 'data') setState('index', id, produce(r => { if (r.state === 'data') r.stale = false }))
      else setState('index', id, { state: 'error' })
    }
  }
  /** what makes an agent index out of date: its run count, its live run, sealing */
  const idxSig = (s: AgentSummary | undefined) => (s ? `${s.runs}/${s.live?.k ?? ''}/${s.sealed}/${s.statusOnly ? 1 : 0}` : '')
  const idxSeen = new Map<string, string>()

  // ---- runs
  const runKey = (id: string, k: number) => `${id}/${k}`
  const sealedLru: string[] = [] // sealed run keys, oldest first
  const users = new Map<string, number>() // run key → components showing it (and active)
  const touchSealed = (key: string) => {
    const i = sealedLru.indexOf(key)
    if (i >= 0) sealedLru.splice(i, 1)
    sealedLru.push(key)
    while (sealedLru.length > maxRuns) {
      const old = sealedLru.find(k => !users.get(k))
      if (!old) break
      sealedLru.splice(sealedLru.indexOf(old), 1)
      setState('runs', produce(r => { delete r[old] }))
    }
  }
  /** the run's line in the agent index, when known */
  const runLine = (id: string, k: number) => {
    const r = state.index[id]
    return r?.state === 'data' ? r.value.runList.find(t => t.n === k) : undefined
  }
  /** the rev the page should have of run k: the live run's from the summary, a sealed run's from the index */
  const wantedRev = (id: string, k: number): { rev: number; sealed: boolean } | undefined => {
    const s = state.agents[id]
    if (s?.live && s.live.k === k) return { rev: s.live.rev, sealed: false }
    const line = runLine(id, k)
    if (line) return { rev: line.rev, sealed: line.sealed }
    return undefined
  }
  const inflight = new Map<string, boolean>() // agent id → a run request is out
  const again = new Map<string, { k: number }>() // agent id → the latest wanted run once the one out returns

  async function fetchRun(id: string, k: number): Promise<void> {
    if (inflight.get(id)) { again.set(id, { k }); return }
    inflight.set(id, true)
    const key = runKey(id, k)
    const want = wantedRev(id, k)
    const cur = state.runs[key]
    if (cur?.state === 'data') setState('runs', key, produce(r => { if (r.state === 'data') r.stale = true }))
    else setState('runs', key, { state: 'loading' })
    try {
      const sealed = !!want?.sealed
      const r = await get(`${agentPath(id)}/r/${k}${sealed ? `?rev=${want!.rev}` : ''}`, sealed ? undefined : { cache: 'no-store' })
      if (closed) return
      if (r.status === 404) { setState('runs', key, { state: 'missing' }); return }
      if (!r.ok) throw new Error(String(r.status))
      const run = (await r.json()) as Turn
      if (closed) return
      const now = state.runs[key]
      if (now?.state === 'data' && now.rev > run.rev) return
      if (now?.state === 'data') {
        // in place: items by position, calls by id, so unchanged items keep their proxies and their DOM (U13)
        batch(() => {
          // (the store's path types cannot narrow the union to its `data` member)
          ;(setState as unknown as (a: 'runs', b: string, c: 'value', d: unknown) => void)('runs', key, 'value', reconcile(run, { key: 'id', merge: true }))
          setState('runs', key, produce(x => { if (x.state === 'data') { x.rev = run.rev; x.stale = false } }))
        })
      } else setState('runs', key, { state: 'data', rev: run.rev, value: run, stale: false })
      if (run.sealed) touchSealed(key)
    } catch {
      if (closed) return
      const now = state.runs[key]
      if (now?.state === 'data') setState('runs', key, produce(x => { if (x.state === 'data') x.stale = false }))
      else setState('runs', key, { state: 'error' })
    } finally {
      inflight.set(id, false)
      const next = again.get(id)
      again.delete(id)
      if (next && !closed) maybeFetchRun(id, next.k)
    }
  }
  /** fetch run k when it is in use, the document visible, and the page's copy is missing or behind */
  function maybeFetchRun(id: string, k: number): void {
    const key = runKey(id, k)
    if (!users.get(key) || !visible()) return
    const rec = state.runs[key]
    const want = wantedRev(id, k)
    if (!rec || rec.state === 'unloaded') {
      if (!want && state.index[id]?.state !== 'data') return // the index first: it says whether the run is sealed
      return void fetchRun(id, k)
    }
    if (rec.state === 'data' && want && want.rev > rec.rev) {
      if (rec.value.sealed) return // a sealed run at a rev never changes (a resync would show as a new rev in the index)
      return void fetchRun(id, k)
    }
    if (rec.state === 'data' && want?.sealed && !rec.value.sealed) return void fetchRun(id, k) // the live run was sealed
  }

  let reconnects = 0
  const [reconnectTick, setReconnectTick] = createSignal(0)

  const self: Agents = {
    state,
    on: () => o.index()?.agents !== undefined,
    running() {
      if (state.loaded) { let n = 0; for (const id of state.order) if (RUNNING.has(state.agents[id]?.status ?? '')) n++; return n }
      return o.index()?.agents?.running ?? 0
    },
    total: () => (state.loaded ? state.order.length : o.index()?.agents?.total ?? 0),
    summary(id) {
      const s = state.agents[id]
      if (!s && !asked.has(id) && self.on()) { asked.add(id); queueMicrotask(() => { if (!state.agents[id]) void fetchSummary(id) }) }
      return s
    },
    ensureList,
    useAgent(id, active = () => true) {
      createEffect(() => {
        const a = id()
        const s = state.agents[a]
        const sig = idxSig(s)
        if (!active() || !visible()) return
        reconnectTick()
        void state.index[a]?.state // a load that ends re-checks the signature (a summary may have moved meanwhile)
        const rec = untrack(() => state.index[a])
        if (s?.statusOnly) return
        if (rec?.state === 'loading' || (rec?.state === 'data' && rec.stale)) return
        if (!rec || rec.state === 'unloaded' || (rec.state === 'data' && idxSeen.get(a) !== sig && !!sig)) {
          idxSeen.set(a, sig)
          void fetchIndex(a)
        } else if (!idxSeen.has(a)) idxSeen.set(a, sig)
      })
      return () => state.index[id()] ?? UNLOADED
    },
    useRun(id, k, active = () => true) {
      createEffect(() => {
        if (!active()) return
        const key = runKey(id(), k())
        users.set(key, (users.get(key) ?? 0) + 1)
        onCleanup(() => {
          const n = (users.get(key) ?? 1) - 1
          if (n <= 0) users.delete(key); else users.set(key, n)
        })
      })
      createEffect(() => {
        const a = id(), n = k()
        if (!active() || !visible()) return
        reconnectTick()
        // what makes the run out of date: the summary's live rev, the index's line, the record falling back
        const s = state.agents[a]
        void (s?.live?.rev, s?.live?.k, runLine(a, n)?.rev, runLine(a, n)?.sealed, state.runs[runKey(a, n)]?.state)
        untrack(() => maybeFetchRun(a, n))
      })
      return () => state.runs[runKey(id(), k())] ?? UNLOADED
    },
    retryAgent(id) { idxSeen.delete(id); void fetchIndex(id) },
    retryRun(id, k) { setState('runs', runKey(id, k), UNLOADED) },
    async stop(id, requestId = newRequestId(), from) {
      // (the daemon takes `from` as desktop or phone only, as for the main stop)
      const send = () => transport.fetch(`agents/${encodeURIComponent(id)}/stop`, {
        method: 'POST', body: JSON.stringify(from ? { from } : {}), headers: { 'content-type': 'application/json', 'x-request-id': requestId },
      })
      let r: Response
      try { r = await send() } catch {
        try { r = await send() } catch { return { ok: false, code: 'network' } } // the same id: the daemon answers it once
      }
      const body = (await r.json().catch(() => ({}))) as Partial<StopAnswer> & { error?: string; message?: string }
      if (r.ok && (body.result === 'stopped' || body.result === 'not-running')) return { ok: true, result: body.result }
      return { ok: false, status: r.status, code: body.error ?? (r.status === 404 ? 'not_found' : 'http'), message: body.message }
    },
    clockOffset: offset,
    applyAgents,
    applyAgent,
    onReconnect() { reconnects++; setReconnectTick(reconnects) },
    close() { closed = true; unlisten?.() },
  }
  return self
}
