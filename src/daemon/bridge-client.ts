// The viewer daemon's agents-bridge client (design D3): one JSON-lines TCP session, `hello` as role `ui`, then
// `subscribe {}`. Requests are matched to replies by id with a 10 s timeout. When the session drops (or the bridge is
// not there yet) bridge.json is read again, because the port and token change on every bridge start, and the client
// reconnects with a 0.5/1/2/5 s backoff; a watch on the state dir finds a new bridge.json at once. A bridge that
// speaks another protocol major is treated as missing (logged once). It never starts the bridge.
import fs from 'node:fs'
import net from 'node:net'
import { BridgeError } from './bridge-error.ts'
import { BRIDGE_FILE, readBridgeFile, stateDir, type DiscoveryEnv } from './bridge-discovery.ts'
import { PROTOCOL, REQ, sessionKey, versionOk, type AgentKey, type DraftGetResult, type DraftState, type Evt, type HelloResult, type Msg } from '../shared/prompt-protocol.ts'

export const REQUEST_TIMEOUT_MS = 10_000
/** agent.* ops can take the editor path: the bridge answers after the key press (~5 s) and its round-trip timer (15 s, SPEC 10.1) */
export const AGENT_REQUEST_TIMEOUT_MS = 30_000
export const BACKOFF_MS: readonly number[] = [500, 1000, 2000, 5000]
const HELLO_TIMEOUT_MS = 3000

export interface BridgeClientOptions extends DiscoveryEnv {
  /** the hello `name`; default `mdp-viewer` */
  name?: string
  requestTimeoutMs?: number
  /** timeout of `agent.*` ops; default 30000 */
  agentRequestTimeoutMs?: number
  backoffMs?: readonly number[]
  /** watch the state dir for bridge.json; default true */
  watch?: boolean
  log?: (line: string) => void
}

interface Pending { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: NodeJS.Timeout }

export class BridgeClient {
  private opts: BridgeClientOptions
  private socket?: net.Socket
  private up = false
  private closed = true
  private connecting = false
  private retry?: NodeJS.Timeout
  private failures = 0
  private nextId = 1
  private pending = new Map<number, Pending>()
  private changeFns = new Set<(connected: boolean) => void>()
  private eventFns = new Set<(e: Evt) => void>()
  private watcher?: fs.FSWatcher
  private debounce?: NodeJS.Timeout
  private warned = new Set<string>()
  private lastPort?: number

  constructor(opts: BridgeClientOptions = {}) { this.opts = opts }

  /** Is the session open (hello done, subscribed)? */
  get connected(): boolean { return this.up }

  /** Called when `connected` changes. Returns the unsubscribe. */
  onChange(fn: (connected: boolean) => void): () => void { this.changeFns.add(fn); return () => { this.changeFns.delete(fn) } }
  /** Called with every event the bridge sends (all agents). Returns the unsubscribe. */
  onEvent(fn: (e: Evt) => void): () => void { this.eventFns.add(fn); return () => { this.eventFns.delete(fn) } }

  /** Begin connecting, and keep at it until `close`. */
  start(): void {
    if (!this.closed) return
    this.closed = false
    this.failures = 0
    if (this.opts.watch !== false) this.watch()
    void this.attempt()
  }

  close(): void {
    this.closed = true
    clearTimeout(this.retry); this.retry = undefined
    clearTimeout(this.debounce)
    this.watcher?.close(); this.watcher = undefined
    this.drop(this.socket, 'client closed')
  }

  /** One request. Rejects with BridgeError: the bridge's code, or `unavailable` when disconnected, on timeout or when the session drops. */
  request<R = unknown>(op: string, args: object = {}): Promise<R> {
    const s = this.socket
    if (!this.up || !s) return Promise.reject(new BridgeError('unavailable', 'not connected to agents-bridge'))
    const began = Date.now()
    return this.send<R>(s, op, args, op.startsWith('agent.') ? (this.opts.agentRequestTimeoutMs ?? AGENT_REQUEST_TIMEOUT_MS) : (this.opts.requestTimeoutMs ?? REQUEST_TIMEOUT_MS)).catch(e => {
      this.log(`request ${op} failed after ${Date.now() - began} ms: ${e instanceof BridgeError ? e.code : 'error'}`)
      throw e
    })
  }

  draftGet(agent: AgentKey): Promise<DraftGetResult> { return this.request(REQ.draftGet, { agent }) }
  draftPut(agent: AgentKey, text: string, base: number, force?: boolean): Promise<DraftState> {
    return this.request(REQ.draftPut, { agent, text, base, ...(force ? { force: true } : {}) })
  }
  /** `text` omitted: the bridge sends its current draft. */
  submit(agent: AgentKey, text?: string): Promise<DraftState> { return this.request(REQ.agentSubmit, { agent, ...(text !== undefined ? { text } : {}) }) }
  steer(agent: AgentKey, text?: string): Promise<DraftState> { return this.request(REQ.agentSteer, { agent, ...(text !== undefined ? { text } : {}) }) }
  /** The alias for a session id. */
  sessionAgent(id: string): AgentKey { return sessionKey(id) }

  // ---- internals

  private log(line: string): void { this.opts.log?.(`mdp bridge: ${line}`) }
  private warnOnce(key: string, line: string): void { if (!this.warned.has(key)) { this.warned.add(key); this.log(line) } }

  private send<R>(s: net.Socket, op: string, args: object, timeoutMs: number): Promise<R> {
    return new Promise<R>((resolve, reject) => {
      const id = this.nextId++
      const timer = setTimeout(() => { this.pending.delete(id); reject(new BridgeError('unavailable', `${op} timed out`)) }, timeoutMs)
      this.pending.set(id, { resolve: resolve as (v: unknown) => void, reject, timer })
      s.write(JSON.stringify({ t: 'req', id, op, args }) + '\n', e => {
        if (!e) return
        clearTimeout(timer); this.pending.delete(id)
        reject(new BridgeError('unavailable', `write failed: ${e.message}`))
      })
    })
  }

  private setUp(v: boolean): void {
    if (this.up === v) return
    this.up = v
    for (const f of [...this.changeFns]) { try { f(v) } catch (e) { this.log(`change listener failed: ${(e as Error).message}`) } }
  }

  /** Forget a socket: fail its requests, report the drop, and (unless closed) schedule the next attempt. */
  private drop(s: net.Socket | undefined, why: string): void {
    if (!s) return
    s.destroy()
    if (s !== this.socket) return
    this.socket = undefined
    if (this.up) this.log(`disconnected: ${why}`)
    for (const [id, p] of this.pending) { clearTimeout(p.timer); this.pending.delete(id); p.reject(new BridgeError('unavailable', 'connection to agents-bridge lost')) }
    const wasUp = this.up
    this.setUp(false)
    if (!this.closed) this.schedule(wasUp ? 0 : this.failures)
  }

  private schedule(failures: number): void {
    if (this.closed) return
    const b = this.opts.backoffMs ?? BACKOFF_MS
    clearTimeout(this.retry)
    const wait = b[Math.min(failures, b.length - 1)] ?? 5000
    // the first few waits only: a bridge that stays away for hours must not fill the log
    if (failures <= b.length) this.log(`reconnect in ${wait} ms (failure ${failures})`)
    this.retry = setTimeout(() => { this.retry = undefined; void this.attempt() }, wait)
    // a pending retry timer must not keep the process alive on its own
    this.retry.unref?.()
  }

  private fail(): void { this.failures++; this.schedule(this.failures) }

  private async attempt(): Promise<void> {
    if (this.closed || this.connecting || this.up) return
    this.connecting = true
    clearTimeout(this.retry); this.retry = undefined
    try {
      this.watch() // the state dir may only exist now
      const f = readBridgeFile(this.opts)
      if (!f) { this.warnOnce('nofile', `no usable ${BRIDGE_FILE} in ${stateDir(this.opts)}`); return this.fail() }
      if (this.lastPort !== f.port) { this.log(`${BRIDGE_FILE} port=${f.port}${this.lastPort ? ` (was ${this.lastPort})` : ''}`); this.lastPort = f.port }
      this.warned.delete('nofile')
      const s = await this.open(f.port)
      if (!s) { this.warnOnce(`refused${f.port}`, `connect to 127.0.0.1:${f.port} failed`); return this.fail() }
      this.log(`connected to 127.0.0.1:${f.port}`)
      if (this.closed) { s.destroy(); return }
      this.socket = s
      this.read(s)
      try {
        const name = this.opts.name ?? `mdp-viewer pid=${process.pid}`
        const h = await this.send<HelloResult>(s, REQ.hello, { version: PROTOCOL, role: 'ui', name, token: f.token }, HELLO_TIMEOUT_MS)
        if (!versionOk(h.version)) throw new BridgeError('version', 'protocol major mismatch', { speaks: [(h.version as { major?: number } | undefined)?.major] })
        this.log(`hello ok as ${JSON.stringify(name)} session=${h.session ?? '?'}`)
        await this.send(s, REQ.subscribe, {}, HELLO_TIMEOUT_MS)
      } catch (e) {
        if (!(e instanceof BridgeError && (e.code === 'version' || e.code === 'unauthorized'))) this.log(`handshake failed: ${e instanceof BridgeError ? e.code : (e as Error).message}`)
        if (e instanceof BridgeError && e.code === 'version') this.warnOnce('version', `agents-bridge speaks protocol major ${JSON.stringify((e.data as { speaks?: unknown } | undefined)?.speaks)}, this viewer speaks ${PROTOCOL.major}: treating the bridge as missing`)
        else if (e instanceof BridgeError && e.code === 'unauthorized') this.log('agents-bridge refused the token (a stale bridge.json?)')
        if (this.socket === s) { this.socket = undefined; s.destroy() }
        return this.fail()
      }
      if (this.socket !== s || this.closed) return
      this.failures = 0
      this.warned.clear()
      this.log('subscribed; connection up')
      this.setUp(true)
    } finally { this.connecting = false }
  }

  private open(port: number): Promise<net.Socket | undefined> {
    return new Promise(resolve => {
      const s = net.connect({ host: '127.0.0.1', port })
      const t = setTimeout(() => { s.destroy(); resolve(undefined) }, HELLO_TIMEOUT_MS)
      s.once('connect', () => { clearTimeout(t); s.removeAllListeners('error'); resolve(s) })
      s.once('error', () => { clearTimeout(t); resolve(undefined) })
    })
  }

  private read(s: net.Socket): void {
    let buf = ''
    s.setEncoding('utf8')
    s.on('data', chunk => {
      buf += chunk
      for (let nl = buf.indexOf('\n'); nl >= 0; nl = buf.indexOf('\n')) {
        const line = buf.slice(0, nl).trim()
        buf = buf.slice(nl + 1)
        if (line) this.onMessage(s, line)
      }
      if (buf.length > 4 * 1024 * 1024) this.drop(s, 'message too large')
    })
    s.on('error', e => this.drop(s, `socket error: ${e.message}`))
    s.on('close', () => this.drop(s, 'socket closed by the bridge'))
  }

  private onMessage(s: net.Socket, line: string): void {
    let m: Msg
    try { m = JSON.parse(line) } catch { return }
    if (m.t === 'res') {
      const p = typeof m.id === 'number' ? this.pending.get(m.id) : undefined
      if (!p) return
      this.pending.delete(m.id as number)
      clearTimeout(p.timer)
      if (m.ok) p.resolve(m.result)
      else p.reject(BridgeError.from(m.error))
    } else if (m.t === 'evt' && s === this.socket && this.up) {
      for (const f of [...this.eventFns]) { try { f(m) } catch (e) { this.log(`event listener failed: ${(e as Error).message}`) } }
    }
    // the bridge never sends requests to a `ui` client; unknown messages are ignored (SPEC 8.2)
  }

  private watch(): void {
    if (this.opts.watch === false || this.watcher || this.closed) return
    try {
      this.watcher = fs.watch(stateDir(this.opts), (_ev, name) => {
        if (name && name !== BRIDGE_FILE && !String(name).startsWith(`${BRIDGE_FILE}.`)) return
        this.log(`state dir change: ${String(name ?? '?')}`)
        clearTimeout(this.debounce)
        this.debounce = setTimeout(() => { if (!this.up && !this.connecting && !this.closed) void this.attempt() }, 30)
      })
      this.watcher.on('error', () => { this.watcher?.close(); this.watcher = undefined })
    } catch { /* no state dir yet; tried again on the next attempt */ }
  }
}
