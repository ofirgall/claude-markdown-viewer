// The mod's side of the ask pipeline (mobile-viewer D4, D6): publish an ask to the daemon's ingest socket,
// hold its wait stream for the first remote answer, and close it. Pure: no `$`, no Node; register.tsx wires the
// deps. Routes and shapes: src/daemon/asks.ts (types only are imported from src/shared, so nothing from src/ is
// needed at run time).
//
//   open(ask)  POST /ask               fire and forget: nothing here delays the caller (the terminal's dialog)
//              GET  /ask/<id>/wait     one answer line, then the stream ends; re-opened (after a republish) when it
//                                      breaks, the daemon restarted (404) or it ended with no answer
//   done(by)   POST /ask/<id>/done
//
// A failing daemon never reaches the caller: every error is logged and retried, and `answer` simply never settles.
import type { AskBy, AskKind } from '../src/shared/ask-protocol'

export const BACKOFF_MS = [1000, 2000, 5000] as const
/** an ask id the daemon accepts (src/daemon/ask-registry.ts ASK_ID); anything else is not published */
export const ASK_ID = /^[A-Za-z0-9._:@-]{1,200}$/
/** how long close-everything at session end waits for the daemon before letting the session end go on */
export const CLOSE_ALL_MS = 1500

export interface AskInput { id: string; kind: AskKind; payload: unknown; answerable: boolean }
export interface RemoteAnswer { answer: unknown; from: 'desktop' | 'phone' }

/** What the wait stream's `deps.wait` throws for a response that is no stream. */
export class AskHttpError extends Error {
  constructor(public status: number, message = `status ${status}`) { super(message) }
}

export interface AskDeps {
  /** the session the mod is bound to now (read when an ask opens) */
  session: () => string
  /** POST a JSON body to the daemon's socket; resolves the status, throws when unreachable */
  post: (path: string, body: unknown) => Promise<{ status: number }>
  /** GET `path` on the socket; yields text pieces until the daemon ends it; throws on failure (an {@link AskHttpError} for a non-200 status); ends at `signal` */
  wait: (path: string, signal: AbortSignal) => AsyncIterable<string>
  sleep: (ms: number, signal: AbortSignal) => Promise<void>
  now: () => Promise<number>
  /** start the daemon again when it did not answer (`mdp daemon --ensure`); errors are logged by the caller of this */
  reensure?: () => Promise<void>
  log: (line: string) => void
}

export interface AskHandle {
  readonly id: string
  readonly session: string
  /** resolves with the first remote answer; never rejects; never settles if the ask closes first */
  readonly answer: Promise<RemoteAnswer>
  /** who answered, once an answer arrived (the closer reports it as `by`) */
  answeredBy(): 'desktop' | 'phone' | undefined
  isOpen(): boolean
  /** close the ask on the daemon (idempotent): `by` defaults to who answered, else the terminal */
  done(by?: AskBy, outcome?: string): Promise<void>
}

export function createAskClient(deps: AskDeps) {
  const open = new Map<string, Handle>() // `${session}\0${id}`
  /** done posts that failed (an interrupt aborts the calls of the hook that ran them): retried by `flush` */
  const unsent: { path: string; body: unknown }[] = []
  const log = (line: string) => deps.log(`ask: ${line}`)

  class Handle implements AskHandle {
    readonly ctl = new AbortController()
    private closed = false
    private from: 'desktop' | 'phone' | undefined
    readonly answer: Promise<RemoteAnswer>
    private resolve!: (a: RemoteAnswer) => void
    constructor(readonly session: string, private readonly input: AskInput) {
      this.answer = new Promise<RemoteAnswer>(r => { this.resolve = r })
    }
    get id() { return this.input.id }
    key() { return `${this.session}\0${this.id}` }
    answeredBy() { return this.from }
    isOpen() { return !this.closed }

    private async publish(): Promise<void> {
      const r = await deps.post('/ask', { session: this.session, ...this.input })
      if (r.status !== 200) throw new AskHttpError(r.status, `publish: status ${r.status}`)
    }

    /** publish, then wait for the answer; on any break publish again and wait again, until closed */
    async run(): Promise<void> {
      let failures = 0
      let republish = false // the first pass publishes too; the name says why later ones do
      while (!this.closed) {
        try {
          await this.publish()
          log(`${republish ? 'republished' : 'published'} id=${this.id} kind=${this.input.kind} answerable=${this.input.answerable}`)
          const began = await deps.now()
          const got = await this.waitOnce()
          if (got) { this.from = got.from; this.resolve(got); return } // the daemon ends the stream; the closer reports done
          if (this.closed) return
          // ended with no answer (a newer waiter took over, or the 10 minute limit): look again, without spinning
          if ((await deps.now()) - began < 1000) throw new Error('wait ended at once')
          failures = 0
        } catch (e) {
          if (this.closed) return
          const wait = BACKOFF_MS[Math.min(failures++, BACKOFF_MS.length - 1)]!
          log(`id=${this.id}: ${String((e as Error)?.message ?? e)}; republish in ${wait} ms`)
          if (e instanceof AskHttpError && (e.status === 409 || e.status === 400)) return // closed under us, or a body the daemon will never take
          if (!(e instanceof AskHttpError)) await Promise.resolve(deps.reensure?.()).catch(err => log(`reensure failed: ${String(err)}`)) // unreachable: the daemon may have gone idle
          const slept = await deps.sleep(wait, this.ctl.signal).then(() => true, () => false)
          if (!slept) return // closed, or the mod was unloaded
        }
        republish = true
      }
    }

    private async waitOnce(): Promise<RemoteAnswer | undefined> {
      let buf = ''
      const path = `/ask/${this.id}/wait?session=${encodeURIComponent(this.session)}`
      for await (const piece of deps.wait(path, this.ctl.signal)) buf += piece
      for (const line of buf.split('\n')) {
        if (!line.trim()) continue
        try {
          const m = JSON.parse(line) as { answer?: unknown; from?: unknown }
          if (m && 'answer' in m && (m.from === 'desktop' || m.from === 'phone')) return { answer: m.answer, from: m.from }
        } catch { /* a line cut short: no answer */ }
      }
      return undefined
    }

    async done(by?: AskBy, outcome?: string): Promise<void> {
      if (this.closed) return
      this.closed = true
      this.ctl.abort() // ends the wait stream and any backoff
      open.delete(this.key())
      const body = { session: this.session, by: by ?? this.from ?? 'terminal', ...(outcome !== undefined ? { outcome } : {}) }
      const path = `/ask/${this.id}/done?session=${encodeURIComponent(this.session)}`
      try {
        const r = await deps.post(path, body)
        log(`done id=${this.id} by=${body.by}${outcome ? ` outcome=${outcome}` : ''}: status ${r.status}`)
      } catch (e) {
        log(`done id=${this.id} failed, kept to retry: ${String(e)}`)
        if (unsent.length < 100) unsent.push({ path, body }) // or the daemon is gone, and its registry with it
        void retryLater()
      }
    }
  }

  /** post the done messages that failed before; one that fails again stays for the next flush */
  async function flush(): Promise<void> {
    const todo = unsent.splice(0)
    for (const m of todo) {
      try { await deps.post(m.path, m.body); log(`retried ${m.path}: sent`) } catch { unsent.push(m) }
    }
  }

  /** an interrupt aborts the calls in flight for an instant: try again soon, then leave it to the next flush */
  let retrying = false
  async function retryLater(): Promise<void> {
    if (retrying) return
    retrying = true
    try {
      for (const ms of [500, 2000, 5000]) {
        if (!unsent.length) return
        const slept = await deps.sleep(ms, new AbortController().signal).then(() => true, () => false)
        if (!slept) return
        await flush()
      }
    } finally { retrying = false }
  }

  return {
    flush,
    /**
     * Publish an ask and start waiting for its remote answer. Returns at once (never awaits the daemon), or
     * undefined when the id is not one the daemon takes. Opening an id that is already open returns that handle.
     */
    open(input: AskInput, session = deps.session()): AskHandle | undefined {
      if (!ASK_ID.test(input.id) || !session) return undefined
      const had = open.get(`${session}\0${input.id}`)
      if (had) return had
      void flush()
      const h = new Handle(session, input)
      open.set(h.key(), h)
      void h.run().catch(e => log(`id=${input.id}: ${String(e)}`))
      return h
    },
    get(id: string, session = deps.session()): AskHandle | undefined { return open.get(`${session}\0${id}`) },
    /** the ids still open for a session */
    openIds(session: string): string[] { return [...open.values()].filter(h => h.session === session).map(h => h.id) },
    /**
     * Close every open ask of a session (it ended, or was swapped for another): the daemon cannot see a session end.
     * `by` is the terminal and the outcome says why (AskBy has no value of its own for it).
     */
    async closeSession(session: string, outcome = 'session-end'): Promise<void> {
      const all = [...open.values()].filter(h => h.session === session)
      if (!all.length) return
      const limit = new AbortController()
      const timer = deps.sleep(CLOSE_ALL_MS, limit.signal).then(() => undefined, () => undefined)
      await Promise.race([Promise.all(all.map(h => h.done('terminal', outcome))), timer])
      limit.abort()
    },
  }
}

export type AskClient = ReturnType<typeof createAskClient>
