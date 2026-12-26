// Session data layer (design D6): the index store, per-turn records (unloaded | loading | data),
// loading by rev, and live updates from SSE. The virtual list reads it through `useTurn`.
import { batch, createEffect, createRoot, type Accessor } from 'solid-js'
import { createStore, produce, reconcile } from 'solid-js/store'
import type { Item, SessionIndex, SseEvents, Turn } from '../../../shared/model'
import type { Ask, AskDone, Protocol } from '../../../shared/ask-protocol'
import type { QueueEnded, QueuedSend } from '../../../shared/queue-protocol'
import type { ControlsView, PublicControlsState } from '../../../shared/controls-protocol'
import type { SessionStatus } from '../../../shared/status-protocol'
import type { NvimEvent } from '../../../shared/nvim-protocol'
import { mergeAnswerState, mergeControls } from './controls'
import { connectEvents, type SseClient, type SseStatus } from './sse'
import { sameOrigin, type Transport } from './transport'
import { createAgents, type Agents, type VisibilitySource } from './agents'

export type TurnRecord =
  | { state: 'unloaded' }
  | { state: 'loading'; /** rev wanted */ rev: number }
  | { state: 'data'; rev: number; turn: Turn; /** a newer rev is being fetched */ stale: boolean }

const UNLOADED: TurnRecord = { state: 'unloaded' }

export interface SessionState {
  /** null until the first index arrives */
  index: SessionIndex | null
  /** 'missing' while the daemon has no such session yet (it is retried) */
  status: SseStatus | 'missing'
  turns: Record<number, TurnRecord>
  /** the prompt bridge's view of the agent (from the fetched index; the SSE index carries none), kept apart so index updates keep it */
  prompt: SessionIndex['prompt'] | null
  /** the asks open for the session (open or being delivered), oldest first */
  asks: Ask[]
  /** the sends Claude has not taken yet (the mod's detached submits), oldest first */
  queued: QueuedSend[]
  /** the session's controls (composer-controls): from the index and `controls` events, the newer `rev` kept; null until known (an older daemon never sends them) */
  controls: ControlsView | null
  /** the daemon's data protocol, from the fetched index (the index events carry none, so it is kept apart); null until known or from a daemon that names none */
  protocol: Protocol | null
  /** the session's status line figures (session-status D6): from the fetched index and the sticky `status` event; the `index` events carry none, so
   * it is kept apart. Named `sessionStatus` because `status` is the event stream's state. null when the session never reported one */
  sessionStatus: SessionStatus | null
}

export interface Session {
  readonly id: string
  state: SessionState
  /** Reactive record of turn `n`; reading it while `unloaded` starts the load. */
  useTurn(n: number | Accessor<number>): Accessor<TurnRecord>
  /** Load turn n if it is unloaded (no-op otherwise). */
  ensureLoaded(n: number): void
  /** Called for style events and (re)connect; see theme.ts. */
  onStyle(fn: () => void): void
  /** Called when an edited Markdown file changed on disk. */
  onFile(fn: (e: { path: string; hash: string }) => void): () => void
  /** Called when the linked agent's draft changed (the `draft` event). */
  onDraft(fn: (e: SseEvents['draft']) => void): void
  /** Called when an ask closes (an `ask-done`), also for one the page never showed. Replays are not repeated. */
  onAskDone(fn: (e: AskDone) => void): () => void
  /** Called once for each queued send that ended (entered, dropped or failed). Replays are not repeated. */
  onQueueEnded(fn: (e: QueueEnded) => void): () => void
  /** Called when the session's workspace may have changed (the `worktree` hint: an edit or Bash call completed; change-review D9). */
  onWorktree(fn: () => void): () => void
  /** this page's id, which its event stream and the composer's nvim carry; only the daemon's own page has one (composer-nvim D5) */
  readonly page?: string
  /** Called for the `nvim` events of the session, other pages' too. */
  onNvim(fn: (e: NvimEvent) => void): () => void
  /** Called when the event stream is back after being away. */
  onReconnect(fn: () => void): () => void
  /** Called on every live/turn update. `added` is the number of new messages and tool calls it brought
   * (a new turn counts its prompt too); 0 for in-place changes such as a call finishing. */
  onActivity(fn: (e: { n: number; live: boolean; added: number }) => void): void
  /** A control answer's state (POST stop/controls): applied like an event when it is not older than what the page has. */
  applyControlsState(st: PublicControlsState): void
  /** the session's agents (subagent-view): summaries from the event stream, indexes and runs on demand */
  readonly agents: Agents
  close(): void
}

/** What the "N new" pill counts: a text item is one message, a tools item is one per call. */
export const itemWeight = (items: readonly Item[]): number => items.reduce((a, i) => a + (i.kind === 'text' ? 1 : i.calls.length), 0)

export interface SessionOptions {
  /** how the session reaches the daemon (transport.ts); the page's own origin when omitted */
  transport?: Transport
  page?: string
  maxConcurrent?: number
  reload?: () => void
  minDelay?: number
  maxDelay?: number
  /** the document's visibility for the agents' live runs (tests) */
  visibility?: VisibilitySource
}

export function createSession(id: string, opts: SessionOptions = {}): Session {
  const transport = opts.transport ?? sameOrigin(id)
  const maxConcurrent = opts.maxConcurrent ?? 6
  const [state, setState] = createStore<SessionState>({ index: null, status: 'connecting', turns: {}, prompt: null, asks: [], queued: [], controls: null, protocol: null, sessionStatus: null })
  const styleFns: (() => void)[] = []
  const fileFns = new Set<(e: { path: string; hash: string }) => void>()
  const draftFns: ((e: SseEvents['draft']) => void)[] = []
  const askDoneFns = new Set<(e: AskDone) => void>()
  const queueEndedFns = new Set<(e: QueueEnded) => void>()
  const endedSends = new Set<string>() // an `ended` replayed on reconnect is not told twice
  const closedAsks = new Set<string>() // an `ask` replayed after its `ask-done` must not reopen it
  const worktreeFns = new Set<() => void>()
  const nvimFns = new Set<(e: NvimEvent) => void>()
  const reconnectFns = new Set<() => void>()
  let wasLive = false
  const activityFns: ((e: { n: number; live: boolean; added: number }) => void)[] = []
  let sse: SseClient | undefined
  let closed = false
  const agents = createAgents(transport, { index: () => state.index, visibility: opts.visibility })

  // ---- fetching turns, a few at a time, latest request per turn wins
  const gen = new Map<number, number>()
  const queue: (() => void)[] = []
  let running = 0
  const pump = () => {
    while (running < maxConcurrent && queue.length) {
      running++
      queue.shift()!()
    }
  }

  const wantedRev = (n: number): number | undefined => {
    const t = state.index?.turns[n - 1]
    return t && t.n === n && t.sealed ? t.rev : undefined
  }

  const attachmentsDiffer = (n: number, turn: Turn): boolean => {
    const t = state.index?.turns[n - 1]
    return !!t && t.n === n && (t.attachments ?? 0) !== (turn.attachments?.length ?? 0)
  }

  function fetchTurn(n: number, rev: number | undefined): void {
    const g = (gen.get(n) ?? 0) + 1
    gen.set(n, g)
    queue.push(async () => {
      try {
        // sealed turns are immutable per rev; the live turn is fetched without one
        const res = await transport.fetch(`t/${n}${rev !== undefined ? `?rev=${rev}` : ''}`)
        if (!res.ok) throw new Error(`turn ${n}: ${res.status}`)
        const turn = (await res.json()) as Turn
        if (closed || gen.get(n) !== g) return
        const cur = state.turns[n]
        // a live event that raced ahead of this response wins
        if (cur?.state === 'data' && cur.rev > turn.rev) {
          // but it carries no attachments: ask again while the index counts others (terminal-prompt-images D8)
          if (attachmentsDiffer(n, cur.turn)) refetch(n)
          return
        }
        setState('turns', n, { state: 'data', rev: turn.rev, turn, stale: false })
      } catch {
        // stay `loading`/`stale` for a moment, then fall back so the next read retries
        setTimeout(() => {
          if (closed || gen.get(n) !== g) return
          const cur = state.turns[n]
          if (cur?.state === 'data') setStale(n, false)
          else setState('turns', n, UNLOADED)
        }, 2000)
      } finally {
        running--
        pump()
      }
    })
    pump()
  }

  const setStale = (n: number, stale: boolean) =>
    setState('turns', n, produce(r => { if (r.state === 'data') r.stale = stale }))

  function load(n: number): void {
    setState('turns', n, { state: 'loading', rev: wantedRev(n) ?? 0 })
    fetchTurn(n, wantedRev(n))
  }

  function refetch(n: number): void {
    const cur = state.turns[n]
    if (!cur || cur.state === 'unloaded') return
    if (cur.state === 'data') setStale(n, true)
    fetchTurn(n, wantedRev(n))
  }

  // ---- event handlers
  const applyDraft = (e: SseEvents['draft']) => {
    if (e.ops) setState('prompt', { reachable: Object.values(e.ops).some(Boolean), ops: e.ops })
    for (const f of draftFns) f(e)
  }
  // asks: by id, so events replayed on reconnect change nothing
  const applyAsk = (a: Ask) => {
    if (closedAsks.has(a.id) || a.state === 'closed') return
    const i = state.asks.findIndex(x => x.id === a.id)
    if (i < 0) setState('asks', state.asks.length, a)
  }
  const applyAskDone = (e: AskDone) => {
    const first = !closedAsks.has(e.id)
    closedAsks.add(e.id)
    if (first) for (const f of askDoneFns) f(e) // before the ask leaves the state, so a listener can still see which one it was
    setState('asks', state.asks.filter(a => a.id !== e.id))
  }
  const applyQueue = (e: SseEvents['queue']) => {
    setState('queued', reconcile(e.pending, { key: 'id' }))
    if (e.ended && !endedSends.has(e.ended.id)) { endedSends.add(e.ended.id); for (const f of queueEndedFns) f(e.ended) }
  }
  const applyControls = (v: ControlsView) => {
    const next = mergeControls(state.controls, v)
    if (next !== state.controls) setState('controls', reconcile(next))
  }
  const applyStatus = (st: SessionStatus) => { setState('sessionStatus', reconcile(st)) }
  const applyIndex = (full: SessionIndex) => {
    const { prompt, asks, queued, controls, status, ...idx } = full
    if (status) applyStatus(status)
    if (full.protocol) setState('protocol', { ...full.protocol })
    if (controls) applyControls(controls)
    if (queued) setState('queued', reconcile(queued, { key: 'id' }))
    if (asks) for (const a of asks) applyAsk(a)
    if (prompt) setState('prompt', prompt)
    const prevCount = state.index?.turns.length
    batch(() => {
      setState('index', reconcile(idx, { key: 'n', merge: true }))
      // a sealed turn whose rev moved (resync, compaction) is fetched again; one that vanished is dropped
      for (const k of Object.keys(state.turns)) {
        const n = Number(k)
        const t = idx.turns[n - 1]
        const rec = state.turns[n]!
        if (!t || t.n !== n) {
          gen.set(n, (gen.get(n) ?? 0) + 1)
          setState('turns', n, UNLOADED)
        } else if (rec.state === 'data' && t.sealed && rec.rev < t.rev) refetch(n)
        else if (rec.state === 'data' && rec.turn.sealed !== t.sealed && t.sealed) refetch(n)
        else if (rec.state === 'data' && attachmentsDiffer(n, rec.turn)) refetch(n) // images found later (terminal-prompt-images D8)
      }
    })
    // the live turn is always kept loaded, so live events can be diffed (the pill counts what they add)
    const last = idx.turns.at(-1)
    if (last && !last.sealed && (state.turns[last.n]?.state ?? 'unloaded') === 'unloaded') load(last.n)
    if (prevCount !== undefined && idx.turns.length > prevCount) {
      for (const f of activityFns) f({ n: idx.turns.length, live: false, added: idx.turns.length - prevCount })
    }
  }

  const applyTurn = ({ n }: { n: number; rev: number }) => {
    refetch(n)
    for (const f of activityFns) f({ n, live: false, added: 0 })
  }

  const applyLive = (e: { n: number; rev: number; fromItem: number; items: Item[] }) => {
    const rec = state.turns[e.n]
    let added = itemWeight(e.items)
    if (rec?.state === 'data') {
      if (e.rev <= rec.rev) return
      if (e.fromItem <= rec.turn.items.length) added = Math.max(0, added - itemWeight(rec.turn.items.slice(e.fromItem)))
      if (e.fromItem > rec.turn.items.length) refetch(e.n) // a gap: take the whole turn
      else {
        batch(() => {
          // tail splice: items before fromItem keep their store proxies (and so their DOM)
          setState('turns', e.n, produce(r => {
            if (r.state !== 'data') return
            r.turn.items.splice(e.fromItem, r.turn.items.length - e.fromItem, ...e.items)
            r.rev = e.rev
            r.turn.rev = e.rev
          }))
        })
      }
    } else if (rec?.state === 'loading') {
      fetchTurn(e.n, undefined) // the response in flight may predate this event
    }
    for (const f of activityFns) f({ n: e.n, live: true, added })
  }

  // ---- bootstrap: the index, then events from its seq
  let retry: ReturnType<typeof setTimeout> | undefined
  async function start(attempt = 0): Promise<void> {
    if (closed) return
    try {
      const res = await transport.fetch('index')
      if (res.status === 404) throw new Error('missing')
      if (!res.ok) throw new Error(String(res.status))
      const idx = (await res.json()) as SessionIndex
      if (closed) return
      applyIndex(idx)
      if (closed) return // a listener of the index (the embed's protocol check) closed the session
      sse = connectEvents(transport, {
        since: idx.seq,
        page: opts.page,
        reload: opts.reload,
        minDelay: opts.minDelay,
        maxDelay: opts.maxDelay,
        onStatus: s => {
          if (s === 'live' && state.status !== 'live') { agents.onReconnect(); if (wasLive) reconnectFns.forEach(f => f()); wasLive = true }
          setState('status', s)
        },
        handlers: {
          index: applyIndex,
          turn: applyTurn,
          live: applyLive,
          style: () => styleFns.forEach(f => f()),
          file: e => fileFns.forEach(f => f(e)),
          draft: applyDraft,
          prompt: p => setState('prompt', p),
          ask: applyAsk,
          'ask-done': applyAskDone,
          queue: applyQueue,
          controls: applyControls,
          worktree: () => worktreeFns.forEach(f => f()),
          nvim: e => nvimFns.forEach(f => f(e)),
          status: applyStatus,
          agents: agents.applyAgents,
          agent: agents.applyAgent,
        },
      })
    } catch (e) {
      if (closed) return
      setState('status', (e as Error).message === 'missing' ? 'missing' : 'offline')
      retry = setTimeout(() => void start(attempt + 1), Math.min(5000, 500 * 2 ** attempt))
    }
  }
  void start()

  const self: Session = {
    id,
    state,
    ensureLoaded(n) {
      if ((state.turns[n]?.state ?? 'unloaded') === 'unloaded' && state.index?.turns[n - 1]) load(n)
    },
    useTurn(n) {
      const get = typeof n === 'function' ? n : () => n
      createEffect(() => {
        const k = get()
        // also re-runs when the index arrives or the record falls back to unloaded
        if ((state.turns[k]?.state ?? 'unloaded') === 'unloaded' && state.index?.turns[k - 1]) load(k)
      })
      return () => state.turns[get()] ?? UNLOADED
    },
    onStyle: fn => void styleFns.push(fn),
    onFile(fn) { fileFns.add(fn); return () => void fileFns.delete(fn) },
    onDraft: fn => void draftFns.push(fn),
    onAskDone(fn) { askDoneFns.add(fn); return () => void askDoneFns.delete(fn) },
    onQueueEnded(fn) { queueEndedFns.add(fn); return () => void queueEndedFns.delete(fn) },
    onWorktree(fn) { worktreeFns.add(fn); return () => void worktreeFns.delete(fn) },
    onActivity: fn => void activityFns.push(fn),
    page: opts.page,
    onNvim(fn) { nvimFns.add(fn); return () => void nvimFns.delete(fn) },
    onReconnect(fn) { reconnectFns.add(fn); return () => void reconnectFns.delete(fn) },
    applyControlsState(st) {
      const next = mergeAnswerState(state.controls, st)
      if (next && next !== state.controls) setState('controls', reconcile(next))
    },
    agents,
    close() {
      closed = true
      agents.close()
      clearTimeout(retry)
      sse?.close()
    },
  }
  return self
}

/** createSession inside a reactive root that lives as long as the page. */
export function createSessionRoot(id: string, opts?: SessionOptions): Session {
  return createRoot(dispose => {
    const s = createSession(id, opts)
    const close = s.close
    s.close = () => { close(); dispose() } // closing also ends the session's effects
    return s
  })
}
