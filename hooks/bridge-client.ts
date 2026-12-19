// The mod's side of the prompt bridge (openspec prompt-bridge, D5): a plain plugin client of
// agents-bridge over its HTTP transport (SPEC 7.3). It finds the bridge through
// `mdp bridge --ensure`, says hello and registers the session (`plugin.register`, SPEC 8.5),
// holds GET /v1/stream and answers the bridge's read/fill/submit/steer requests (SPEC 8.8)
// through the `$.prompt` API. Pure: no `$`, no Node; register.tsx wires the deps. Wire
// format: src/shared/prompt-protocol.ts (types only are imported, so nothing from src/ is
// needed at run time).
import type { Op, PluginApplyResult, PluginReadResult, PluginRegisterArgs } from '../src/shared/prompt-protocol'

const PROTOCOL = { major: 1, minor: 0 } as const
export const OPS: Op[] = ['read', 'fill', 'submit', 'steer']
export const BACKOFF_MS = [1000, 2000, 5000] as const
/** the bridge ends a stream at 50 s (SPEC 7.3); one that ended well before that was cut */
export const STREAM_FULL_MS = 45_000

/** `/name args`: the name has no whitespace or slash; the arguments are everything after the first whitespace run, newlines included */
const SLASH = /^\/([^\s/]+)(?:\s+([\s\S]*))?$/

/** The agent key from the environment, in SPEC 5.2's order (the first match wins). */
export function agentKeyFromEnv(env: Record<string, string | undefined>): string | undefined {
  if (env.AGENTS_BRIDGE_AGENT) return env.AGENTS_BRIDGE_AGENT
  if (env.HERDR_PANE_ID) return `herdr:${env.HERDR_PANE_ID}${env.HERDR_SOCKET_PATH ? `@${env.HERDR_SOCKET_PATH}` : ''}`
  if (env.HC_TERMINAL_ID) return `app:${env.HC_TERMINAL_ID}${env.HC_TERMINAL_SOCKET ? `@${env.HC_TERMINAL_SOCKET}` : ''}`
  return undefined
}

/** What `mdp bridge --ensure` found: the bridge's port and token, or no agents-bridge at all. */
export type Ensured = { port: number; token: string } | { missing: true }

export interface BridgeDeps {
  sessionId: string
  /** the Claude process id, when the mod can tell; goes in the hello name */
  pid?: number
  /** the session's agent key, when it runs in a host pane */
  agent?: string
  /** run `mdp bridge --ensure`; throws on `{error}` or a failed run */
  ensure: () => Promise<Ensured>
  /** POST `body` (a JSON string) to `url` with these headers; resolves status and body text, throws when unreachable */
  post: (url: string, headers: Record<string, string>, body: string) => Promise<{ status: number; text: string }>
  /** open GET `url`; yields text pieces until the bridge ends it; throws on failure (any non-200 status too); ends at `signal` */
  stream: (url: string, headers: Record<string, string>, signal: AbortSignal) => AsyncIterable<string>
  sleep: (ms: number, signal: AbortSignal) => Promise<void>
  now: () => Promise<number>
  prompt: {
    read: () => Promise<{ text: string; cursor: number }>
    fill: (a: { text: string; mode: 'replace' }) => Promise<{ isFilled: boolean; refusal?: string }>
    submit: (a: { text: string; wait?: boolean }) => Promise<unknown>
  }
  /**
   * The session's slash commands (composer-controls D6): a submit or steer of `/name args` runs the command as the person
   * typing it would, through `$.command.run`, which waits for idle. Without it, text goes to `prompt.submit` as before.
   */
  command?: {
    /** the names `$.command.list()` gives */
    names: () => Promise<string[]>
    run: (a: { command: string; args: string }) => Promise<unknown>
  }
  /** told about each detached submit (not steer: it enters the running turn), so the pages can show it waiting; never awaited */
  onSubmit?: (session: string, text: string, result: Promise<unknown>) => void
  /** one line per step; the caller adds the timestamp */
  log: (line: string) => void
}

export function createBridgeClient(deps: BridgeDeps) {
  const ctl = new AbortController()
  /** the connection that is up now (handshaken, stream running), for `rpc` */
  let live: Conn | undefined
  /** the protocol version the bridge answered hello with, while connected */
  let bridgeVersion: { major: number; minor: number } | undefined
  const clientId = `claude-${deps.sessionId}`.replace(/[^A-Za-z0-9_.:-]/g, '_').slice(0, 128)
  let nextId = 0
  let started = false
  let stopped = false
  const helloName = `claude-mod session=${deps.sessionId}${deps.pid ? ` pid=${deps.pid}` : ''}`.replace(/[\r\n]+/g, ' ')
  const log = (line: string) => deps.log(`bridge: ${line}`)

  /** one bridge incarnation: where it is, and a way to cut the connection when a reply fails */
  interface Conn { base: string; headers: Record<string, string>; cut: AbortController }

  const call = async (c: Conn, op: string, args: unknown): Promise<{ ok: boolean; result?: any; error?: { code?: string; message?: string; data?: unknown } }> => {
    const r = await deps.post(`${c.base}/v1/rpc?client=${encodeURIComponent(clientId)}`, c.headers,
      JSON.stringify({ t: 'req', id: `m${++nextId}`, op, args }))
    if (r.status !== 200) throw new Error(`rpc ${op}: status ${r.status}`)
    let m: any
    try { m = JSON.parse(r.text) } catch { throw new Error(`bad reply to ${op}`) }
    if (!m || typeof m !== 'object' || typeof m.ok !== 'boolean') throw new Error(`bad reply to ${op}`)
    return m
  }

  /** hello and register; false when the bridge speaks another major (treated as missing) */
  async function handshake(c: Conn): Promise<boolean> {
    const hello = await call(c, 'hello', { version: PROTOCOL, role: 'plugin', name: helloName, token: c.headers.authorization!.slice(7) })
    if (!hello.ok) {
      if (hello.error?.code === 'version') return false
      throw new Error(`hello refused: ${hello.error?.code ?? ''} ${hello.error?.message ?? ''}`)
    }
    const hv = (hello.result as { version?: { major?: unknown; minor?: unknown } } | undefined)?.version
    bridgeVersion = hv && typeof hv.major === 'number' && typeof hv.minor === 'number' ? { major: hv.major, minor: hv.minor } : undefined
    log(`hello ok as ${JSON.stringify(helloName)} on ${c.base}`)
    const reg: PluginRegisterArgs = { session: deps.sessionId, ops: OPS }
    if (deps.agent) reg.agent = deps.agent
    const r = await call(c, 'plugin.register', reg)
    if (!r.ok) throw new Error(`register refused: ${r.error?.code ?? ''} ${r.error?.message ?? ''}`)
    log(`registered session=${deps.sessionId}${deps.agent ? ` agent=${deps.agent}` : ' (no agent key)'} ops=${OPS.join(',')}`)
    return true
  }

  const detach = (p: Promise<unknown>, what: string) =>
    void Promise.resolve(p).catch(e => log(`${what} failed: ${String(e)}`))

  async function perform(op: string, args: { text?: unknown }): Promise<unknown> {
    const given = typeof args?.text === 'string' ? args.text : undefined
    switch (op) {
      case 'read': {
        const { text, cursor } = await deps.prompt.read()
        return { text, cursor } satisfies PluginReadResult
      }
      case 'fill': {
        const r = await deps.prompt.fill({ text: given ?? '', mode: 'replace' })
        return (r.isFilled
          ? { applied: true }
          : { applied: false, reason: r.refusal ?? 'the prompt box did not take the text' }) satisfies PluginApplyResult
      }
      case 'submit':
      case 'steer': {
        const text = given ?? (await deps.prompt.read()).text
        if (deps.command && text.startsWith('/')) return slash(text)
        // resolves only once the turn has run: accepted here, so reply now (SPEC 8.8)
        const result = deps.prompt.submit(op === 'steer' ? { text, wait: false } : { text })
        detach(result, op)
        if (op === 'submit') try { deps.onSubmit?.(deps.sessionId, text, Promise.resolve(result)) } catch (e) { log(`queue report failed: ${String(e)}`) }
        return { applied: true } satisfies PluginApplyResult
      }
      default:
        throw new Error(`unknown op ${op}`)
    }
  }

  /** D6: a leading `/` is a command (run it) or a refusal; `$.prompt.submit` would throw on it */
  async function slash(text: string): Promise<PluginApplyResult> {
    const m = SLASH.exec(text)
    if (!m) return { applied: false, reason: 'starts with / but is not a command' }
    const name = m[1]!
    const known = await deps.command!.names()
    if (!known.includes(name)) return { applied: false, reason: `unknown command /${name}` }
    // a steer is a submit here: a command waits for idle. Resolves once it has run: accepted now, so reply now (SPEC 8.8)
    const result = deps.command!.run({ command: name, args: m[2] ?? '' })
    detach(result, 'command')
    try { deps.onSubmit?.(deps.sessionId, text, Promise.resolve(result)) } catch (e) { log(`queue report failed: ${String(e)}`) }
    return { applied: true }
  }

  async function reply(c: Conn, id: unknown, ok: boolean, payload: unknown): Promise<void> {
    const body = JSON.stringify(ok ? { t: 'res', id, ok: true, result: payload } : { t: 'res', id, ok: false, error: payload })
    try {
      const r = await deps.post(`${c.base}/v1/rpc?client=${encodeURIComponent(clientId)}`, c.headers, body)
      if (r.status !== 200) throw new Error(`status ${r.status}`)
    } catch (e) {
      log(`reply failed: ${String(e)}`)
      c.cut.abort() // the bridge is gone or turned us away: reconnect from ensure
    }
  }

  async function onMessage(c: Conn, m: any): Promise<void> {
    if (!m || m.t !== 'req') return // events (draft.changed ...) are not for the plugin
    const began = await deps.now()
    const op = String(m.op)
    const took = async () => `${(await deps.now()) - began} ms`
    try {
      const out = await perform(op, m.args)
      const o = out as { applied?: boolean; reason?: string } | undefined
      log(`request ${op}: ${o && o.applied === false ? `refused (${o.reason})` : 'ok'} in ${await took()}`)
      await reply(c, m.id, true, out)
    } catch (e) {
      log(`request ${op}: failed in ${await took()}: ${String((e as Error)?.message ?? e)}`)
      await reply(c, m.id, false, { code: 'unavailable', message: String((e as Error)?.message ?? e) })
    }
  }

  /** one stream, until the bridge ends it; true when it lived its full length */
  async function pump(c: Conn): Promise<boolean> {
    const began = await deps.now()
    log(`stream open ${c.base}`)
    const signal = AbortSignal.any([ctl.signal, c.cut.signal])
    let buf = ''
    for await (const piece of deps.stream(`${c.base}/v1/stream?client=${encodeURIComponent(clientId)}`, c.headers, signal)) {
      buf += piece
      let nl: number
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim()
        buf = buf.slice(nl + 1)
        if (!line) continue
        let m: unknown
        try { m = JSON.parse(line) } catch { continue }
        detach(onMessage(c, m), 'request') // never hold the stream while a request runs
      }
    }
    const lasted = (await deps.now()) - began
    if (c.cut.signal.aborted) throw new Error(`connection cut after ${lasted} ms`)
    log(`stream ended after ${lasted} ms${lasted >= STREAM_FULL_MS ? ' (the bridge\'s own limit)' : ' (early)'}`)
    return lasted >= STREAM_FULL_MS
  }

  async function run(): Promise<void> {
    let conn: Conn | undefined
    let failures = 0
    let everUp = false
    while (!stopped) {
      try {
        if (!conn) {
          const t0 = await deps.now()
          log(`${failures || everUp ? 're-ensuring' : 'ensuring'} the bridge (mdp bridge --ensure)`)
          const found = await deps.ensure() // port and token change when the bridge restarts
          log(`ensure: ${'missing' in found ? 'missing' : `live port=${found.port}`} in ${(await deps.now()) - t0} ms`)
          if ('missing' in found) { log('agents-bridge is not installed; prompt bridge off for this session'); return }
          const c: Conn = {
            base: `http://127.0.0.1:${found.port}`,
            headers: { authorization: `Bearer ${found.token}`, 'content-type': 'application/json' },
            cut: new AbortController(),
          }
          if (!(await handshake(c))) { log('agents-bridge speaks another protocol major; prompt bridge off for this session'); return }
          conn = c
          live = c
          everUp = true
        }
        const full = await pump(conn)
        if (stopped) return
        if (full) { failures = 0; continue } // the bridge's own 50 s end: reopen at once
        throw new Error('stream ended early')
      } catch (e) {
        if (stopped) return
        conn?.cut.abort()
        conn = undefined
        live = undefined
        bridgeVersion = undefined
        const wait = BACKOFF_MS[Math.min(failures++, BACKOFF_MS.length - 1)]!
        log(`${String((e as Error)?.message ?? e)}; backoff ${wait} ms (failure ${failures}), then re-ensure`)
        // A sleep that fails means stop() ran or the engine unloaded this mod's environment, where every `$` call
        // fails at once: looping on would spin without ever yielding and wedge the hooks worker. A new load starts
        // a new client from session.start.
        const slept = await deps.sleep(wait, ctl.signal).then(() => true, () => false)
        if (!slept) { log('backoff sleep failed (stopped, or the mod was unloaded); bridge client ends'); return }
      }
    }
  }

  return {
    /** start the loop once; resolves when it stops */
    start(): Promise<void> {
      if (started) return Promise.resolve()
      started = true
      return run()
    },
    stop() { stopped = true; live = undefined; bridgeVersion = undefined; ctl.abort() },
    /** the bridge's protocol version from its hello, while connected */
    version: () => (live ? bridgeVersion : undefined),
    /**
     * Calls any op of the bridge over the live connection (the ask key delivery's `agent.keys`).
     * Throws when the client is not connected; an op the bridge refuses resolves `{ ok: false, error }`.
     */
    rpc(op: string, args: unknown): Promise<{ ok: boolean; result?: any; error?: { code?: string; message?: string; data?: unknown } }> {
      const c = live
      if (!c || c.cut.signal.aborted) return Promise.reject(new Error('bridge not connected'))
      return call(c, op, args)
    },
  }
}
