// The mod's side of the ingest protocol (design D3): diff the session's messages
// against the last acknowledged state and push only the changed tail, one push
// in flight at a time. Pure: no `$`, no Node. register.tsx wires it to the engine.
// The daemon's rules are in src/daemon/ingest.ts.

/** The fields of a message the daemon reads (src/shared/messages.ts). */
export interface Msg {
  role: 'user' | 'assistant'
  text: string
  toolUses: {
    tool_use_id: string
    tool: string
    input: Record<string, unknown>
    result?: unknown
    text?: string
    isError?: true
  }[]
  toolResults?: { tool_use_id: string; text: string; isError: boolean; result?: unknown }[]
}

export interface PushBody {
  session: string
  base: number
  from: number
  messages: Msg[]
  meta?: unknown
  options?: Record<string, unknown>
  version?: string
  ended?: true
  /** the session's agents-bridge agent key (prompt-bridge D4) */
  agent?: string
}

export type PostResult = { status: number; seq?: number }

/** What the daemon has acknowledged, as far as the mod knows. */
export interface Acked {
  seq: number
  /** hash of every message acknowledged */
  hashes: string[]
  /** index of the first message of the last turn (the daemon refuses an earlier `from`) */
  liveStart: number
  meta?: string
  options?: string
  ended: boolean
}

export const emptyAcked = (): Acked => ({ seq: 0, hashes: [], liveStart: 0, ended: false })

/** Messages the daemon sees: only the fields it reads, in a fixed order (hash and body agree). */
export function mirror(m: {
  role: 'user' | 'assistant'
  text: string
  toolUses: readonly Msg['toolUses'][number][]
  toolResults?: readonly NonNullable<Msg['toolResults']>[number][]
}): Msg {
  const out: Msg = {
    role: m.role,
    text: m.text,
    toolUses: m.toolUses.map(t => {
      const u: Msg['toolUses'][number] = { tool_use_id: t.tool_use_id, tool: t.tool, input: t.input }
      if (t.result !== undefined) u.result = t.result
      if (t.text !== undefined) u.text = t.text
      if (t.isError) u.isError = true
      return u
    }),
  }
  if (m.toolResults?.length) {
    out.toolResults = m.toolResults.map(r => {
      const x: NonNullable<Msg['toolResults']>[number] = { tool_use_id: r.tool_use_id, text: r.text, isError: r.isError }
      if (r.result !== undefined) x.result = r.result
      return x
    })
  }
  return out
}

// cyrb53: fast, 53 bits; a collision only delays a push until the message changes again
export function hashString(s: string): string {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36) + s.length.toString(36)
}

export const hashMsg = (m: Msg) => hashString(JSON.stringify(m))

// same cleaning as the daemon's turn split (src/daemon/turns.ts)
const clean = (s: string) =>
  s
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<\/?(command-name|command-message|command-args|local-command-stdout)>/g, '')
    .trim()

/** Index of the last turn's first message: a user message with prompt text, else 0. */
export function liveStartOf(messages: readonly Msg[]): number {
  for (let i = messages.length - 1; i > 0; i--) {
    const m = messages[i]!
    if (m.role === 'user' && clean(m.text)) return i
  }
  return 0
}

/** Messages kept in the rehash window behind the acknowledged count. */
export const WINDOW = 2

export interface Plan {
  /** nothing to send: no message, meta, options or seal change */
  empty: boolean
  body: PushBody
  /** the acknowledged state if the push succeeds */
  next: Acked
}

export interface PlanInput {
  session: string
  version?: string
  messages: readonly Msg[]
  meta?: unknown
  options?: Record<string, unknown>
  ended?: boolean
  /** resend everything (after a 409) */
  full?: boolean
}

/**
 * Plan one push. Hashes only messages from `ackCount - WINDOW` on (earlier ones
 * are taken as unchanged) unless the count shrank (compaction), then rehashes all.
 * `from` is the first changed index; a change before the last turn's first
 * message goes as `from: 0`, since the daemon no longer keeps older raw messages.
 */
export function planPush(acked: Acked, input: PlanInput): Plan {
  const msgs = input.messages
  const ackCount = acked.hashes.length
  const shrank = msgs.length < ackCount
  const start = input.full || shrank ? 0 : Math.max(0, ackCount - WINDOW)
  const hashes = input.full ? [] : acked.hashes.slice(0, start)
  let first = input.full ? 0 : -1
  for (let i = start; i < msgs.length; i++) {
    const h = hashMsg(msgs[i]!)
    hashes.push(h)
    if (first < 0 && acked.hashes[i] !== h) first = i
  }
  // shrunk with an identical prefix: the daemon drops everything from msgs.length on
  if (first < 0 && shrank) first = msgs.length
  const changed = first >= 0
  if (!changed) first = msgs.length
  let from = first
  if (from < acked.liveStart) from = 0

  const meta = input.meta === undefined ? undefined : JSON.stringify(input.meta)
  const options = input.options === undefined ? undefined : JSON.stringify(input.options)
  const sendMeta = meta !== undefined && meta !== acked.meta
  const sendOptions = options !== undefined && options !== acked.options
  const seal = input.ended === true && (changed || !acked.ended)

  const body: PushBody = {
    session: input.session,
    base: acked.seq,
    from,
    messages: msgs.slice(from) as Msg[],
  }
  if (sendMeta) body.meta = input.meta
  if (sendOptions) body.options = input.options
  if (input.version) body.version = input.version
  if (seal) body.ended = true

  return {
    empty: !changed && !sendMeta && !sendOptions && !seal,
    body,
    next: {
      seq: acked.seq,
      hashes,
      liveStart: liveStartOf(msgs),
      meta: sendMeta ? meta : acked.meta,
      options: sendOptions ? options : acked.options,
      ended: changed ? seal : acked.ended || seal,
    },
  }
}

export interface PusherDeps {
  session: () => Promise<string>
  /** the current messages, already in the daemon's shape */
  messages: () => Promise<readonly Msg[]>
  /** fresh meta (the caller throttles); undefined when unknown */
  meta: (force: boolean) => Promise<unknown>
  options: () => Record<string, unknown>
  version: () => string
  /** the session's agent key, when it runs in a host pane */
  agent?: () => string | undefined
  /** POST to the daemon; throws when it cannot be reached */
  post: (body: PushBody) => Promise<PostResult>
  /** start the daemon again after a connection failure */
  reensure: () => Promise<void>
  log: (line: string) => void
}

/**
 * Coalescing pusher: at most one push in flight; a request that arrives during
 * one marks it dirty and one more push follows (the latest state wins).
 */
export function createPusher() {
  let deps!: PusherDeps // the latest request's (each hook has its own engine handle)
  let acked = emptyAcked()
  let running: Promise<void> | undefined
  let dirty = false
  let ended = false
  let forceMeta = false
  let session: string | undefined

  async function once(wantEnded: boolean, force: boolean): Promise<void> {
    session ??= await deps.session()
    const [messages, meta] = await Promise.all([deps.messages(), deps.meta(force)])
    let full = false
    let reensured = false
    for (let attempt = 0; attempt < 4; attempt++) {
      const plan = planPush(acked, {
        session, version: deps.version(), messages, meta, options: deps.options(), ended: wantEnded, full,
      })
      if (plan.empty) return
      const agent = deps.agent?.()
      if (agent) plan.body.agent = agent
      let res: PostResult
      try {
        res = await deps.post(plan.body)
      } catch (e) {
        if (reensured) { deps.log(`push failed: ${String(e)}`); return }
        reensured = true
        try { await deps.reensure() } catch (e2) { deps.log(`ensure failed: ${String(e2)}`); return }
        continue
      }
      if (res.status === 200 && typeof res.seq === 'number') {
        acked = { ...plan.next, seq: res.seq }
        return
      }
      if (res.status === 409 && !full) { full = true; continue }
      deps.log(`push refused: ${res.status}`)
      return
    }
  }

  async function loop() {
    try {
      while (dirty) {
        dirty = false
        const e = ended, f = forceMeta
        ended = false
        forceMeta = false
        try { await once(e, f) } catch (err) { deps.log(`push error: ${String(err)}`) }
      }
    } finally { running = undefined }
  }

  return {
    /** Ask for a push; resolves when the push that includes this state has finished. */
    request(d: PusherDeps, opts: { ended?: boolean } = {}): Promise<void> {
      deps = d
      dirty = true
      if (opts.ended) { ended = true; forceMeta = true }
      if (!running) running = loop()
      return running
    },
    /** forget the acknowledged state (a new session in the same module) */
    reset() { acked = emptyAcked(); session = undefined },
    get acked() { return acked },
  }
}

/** The reply being streamed in the current step, not yet in the transcript. */
export interface Draft {
  turnId: string
  /** the content block being streamed (TurnStepTextChunk.index) */
  block: number
  /** that block's text so far */
  text: string
}

/**
 * The messages with the streamed draft as a trailing assistant message. The
 * engine records a response's content blocks one by one, each when the next
 * starts, and never the block still streaming: so the draft is only that block,
 * and it is dropped once the transcript's last message already holds its text
 * (design D2, observed in task 1.1).
 */
export function withDraft(messages: readonly Msg[], draft: Draft | undefined): readonly Msg[] {
  if (!draft || !draft.text) return messages
  const last = messages[messages.length - 1]
  if (last && last.role === 'assistant' && last.text === draft.text) return messages
  return [...messages, { role: 'assistant', text: draft.text, toolUses: [] }]
}

export interface ThrottleDeps {
  now: () => number
  /** run `f` after `ms`; returns a canceller */
  after: (f: () => void, ms: number) => () => void
}

/**
 * Leading and trailing throttle: the first poke fires at once, pokes inside
 * the window collapse into one trailing fire at the window's end.
 */
export function createThrottle(fire: () => void, ms: number, deps: ThrottleDeps) {
  let last = -Infinity
  let cancelTimer: (() => void) | undefined
  const run = () => { cancelTimer = undefined; last = deps.now(); fire() }
  return {
    poke() {
      if (cancelTimer) return
      const wait = last + ms - deps.now()
      if (wait <= 0) run()
      else cancelTimer = deps.after(run, wait)
    },
    /** drop a pending trailing fire and reopen the window */
    cancel() { cancelTimer?.(); cancelTimer = undefined; last = -Infinity },
  }
}
