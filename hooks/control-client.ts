// The mod's side of the control channel (composer-controls D1, D11): the daemon cannot call the mod, so the mod holds
// `GET /control/wait?session=<id>` on the ingest socket, an NDJSON stream of `ControlRelay` lines, and answers each with
// `POST /control/<id>/result` (a `ControlRelayResult`). State goes the other way as plain pushes (`POST /controls`,
// `POST /commands`; see `report*`). Pure: no `$`, no Node; register.tsx wires the deps. Types only come from src/shared.
//
// Wire details this side relies on (design.md "Wire details (apply)"):
//   - a line that is not a request (no `id` and `op`) is ignored, so the daemon may send blank heartbeat lines;
//   - the stream ending is not an error: it is opened again (at once after a long one, with a backoff after a short one);
//   - a 404 on the stream is an older daemon (or one that does not know the session yet): one retry after the first
//     backoff, then every 60 s, logged once.
import type { ControlErrorCode, ControlOp, ControlRelay, ControlRelayResult, ControlsState, CommandEntry } from '../src/shared/controls-protocol'

export const BACKOFF_MS = [1000, 2000, 5000] as const
/** an older daemon has no `/control/wait`: look again once a minute (D11) */
export const OLD_DAEMON_BACKOFF_MS = 60_000
/** a stream that ended sooner than this was cut, not finished: back off before opening it again */
export const STREAM_MIN_MS = 1000

/** What `deps.wait` throws for a response that is no stream. */
export class ControlHttpError extends Error {
  constructor(public status: number, message = `status ${status}`) { super(message) }
}

/** The mod's answer to one relay, without the session (the client adds it). */
export type ControlReply =
  | { ok: true; result: Extract<ControlRelayResult, { ok: true }>['result']; state?: ControlsState }
  | { ok: false; error: { code: ControlErrorCode; message?: string }; state?: ControlsState }

const OPS: readonly string[] = ['stop', 'stop-agent', 'mode', 'model', 'effort', 'thinking', 'commands'] satisfies ControlOp[]

export interface ControlDeps {
  /** POST a JSON body to the daemon's socket; resolves the status, throws when unreachable */
  post: (path: string, body: unknown) => Promise<{ status: number }>
  /** GET `path` on the socket; yields text pieces until the daemon ends it; throws on failure ({@link ControlHttpError} for a non-200 status); ends at `signal` */
  wait: (path: string, signal: AbortSignal) => AsyncIterable<string>
  sleep: (ms: number, signal: AbortSignal) => Promise<void>
  now: () => Promise<number>
  /** start the daemon again when it did not answer (`mdp daemon --ensure`) */
  reensure?: () => Promise<void>
  /** answer one request; a throw is reported as `unavailable` */
  handle: (relay: ControlRelay, session: string) => Promise<ControlReply>
  /** the stream is being opened (first time, after a daemon restart, after a re-bind): report the controls and the command list again */
  onConnect?: (session: string) => void
  log: (line: string) => void
}

export function createControlClient(deps: ControlDeps) {
  const log = (line: string) => deps.log(`control: ${line}`)
  let bound = ''
  let ctl: AbortController | undefined
  let stopped = false

  async function postResult(session: string, id: string, reply: ControlReply, took: string, op: string) {
    try {
      const r = await deps.post(`/control/${encodeURIComponent(id)}/result`, { session, ...reply } satisfies ControlRelayResult)
      log(`${op} ${reply.ok ? 'ok' : `refused (${reply.error.code})`} in ${took}: result status ${r.status}`)
    } catch (e) {
      log(`${op} result not delivered: ${String((e as Error)?.message ?? e)}`) // the daemon fails the request at 10 s
    }
  }

  async function answer(session: string, relay: ControlRelay) {
    const began = await deps.now()
    let reply: ControlReply
    try { reply = await deps.handle(relay, session) } catch (e) {
      reply = { ok: false, error: { code: 'unavailable', message: String((e as Error)?.message ?? e).slice(0, 200) } }
    }
    await postResult(session, relay.id, reply, `${(await deps.now()) - began} ms`, relay.op)
  }

  /** one stream, until the daemon ends it; requests are answered as they come, never one behind another */
  async function pump(session: string, signal: AbortSignal): Promise<void> {
    let buf = ''
    let first = true
    for await (const piece of deps.wait(`/control/wait?session=${encodeURIComponent(session)}`, signal)) {
      if (first) { first = false; safeConnect(session) } // the stream is up: the daemon now counts the controls available
      buf += piece
      let nl: number
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim()
        buf = buf.slice(nl + 1)
        if (!line) continue
        let m: Partial<ControlRelay> | undefined
        try { m = JSON.parse(line) } catch { continue }
        if (!m || typeof m.id !== 'string' || typeof m.op !== 'string' || !OPS.includes(m.op)) continue
        const relay: ControlRelay = { id: m.id, op: m.op as ControlOp, args: m.args && typeof m.args === 'object' ? m.args : {} }
        void answer(session, relay).catch(e => log(`answer failed: ${String(e)}`))
      }
    }
  }

  const safeConnect = (session: string) => { try { deps.onConnect?.(session) } catch (e) { log(`onConnect failed: ${String(e)}`) } }

  async function run(session: string, signal: AbortSignal): Promise<void> {
    let failures = 0
    let notFound = 0
    let warned = false
    while (!signal.aborted) {
      try {
        safeConnect(session)
        const began = await deps.now()
        await pump(session, signal)
        if (signal.aborted) return
        failures = 0
        notFound = 0
        if ((await deps.now()) - began < STREAM_MIN_MS) throw new Error('stream ended at once')
        log(`stream ended after ${(await deps.now()) - began} ms; opening again`)
      } catch (e) {
        if (signal.aborted) return
        let wait: number
        if (e instanceof ControlHttpError && e.status === 404) {
          wait = ++notFound <= 1 ? BACKOFF_MS[0] : OLD_DAEMON_BACKOFF_MS
          if (!warned) { warned = true; log('the daemon has no control stream for this session (404): an older daemon, or it does not know the session yet; looking again') }
        } else {
          wait = BACKOFF_MS[Math.min(failures++, BACKOFF_MS.length - 1)]!
          log(`${String((e as Error)?.message ?? e)}; backoff ${wait} ms`)
          if (!(e instanceof ControlHttpError)) await Promise.resolve(deps.reensure?.()).catch(err => log(`reensure failed: ${String(err)}`)) // unreachable: the daemon may have gone idle
        }
        // a sleep that fails means the mod was unloaded (every `$` call fails at once): end rather than spin
        const slept = await deps.sleep(wait, signal).then(() => true, () => false)
        if (!slept) return
      }
    }
  }

  return {
    /** Serve this session. The same id again changes nothing; another id (`/clear`, `/resume`) closes the old stream and opens one for it. */
    bind(session: string): void {
      if (stopped || !session) return
      if (session === bound && ctl && !ctl.signal.aborted) return
      ctl?.abort()
      bound = session
      const c = (ctl = new AbortController())
      void run(session, c.signal).catch(e => log(`loop ended: ${String(e)}`))
    },
    /** the session ended: close the stream */
    unbind(): void { ctl?.abort(); ctl = undefined; bound = '' },
    stop(): void { stopped = true; ctl?.abort(); ctl = undefined; bound = '' },
    session: () => bound,
    /** `POST /controls`; resolves whether the daemon took it */
    async reportState(session: string, state: ControlsState): Promise<boolean> {
      return send('/controls', { session, state })
    },
    /** `POST /commands` */
    async reportCommands(session: string, commands: CommandEntry[]): Promise<boolean> {
      return send('/commands', { session, commands })
    },
  }

  async function send(path: string, body: unknown): Promise<boolean> {
    try {
      const r = await deps.post(path, body)
      if (r.status === 200) return true
      log(`POST ${path}: status ${r.status}`)
      return false
    } catch (e) {
      log(`POST ${path} failed: ${String((e as Error)?.message ?? e)}`)
      return false
    }
  }
}

export type ControlClient = ReturnType<typeof createControlClient>
