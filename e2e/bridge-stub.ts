// A stand-in for agents-bridge (openspec prompt-bridge design D8), in process: just enough of protocol 1.0 for the
// viewer's client and the e2e specs. It speaks JSON lines on 127.0.0.1:<random port> and writes bridge.json (SPEC 4.3)
// into a given dir. Implemented: hello (token and major check), subscribe, unsubscribe, draft.get, draft.put (rev and
// conflict, SPEC 6.2), agent.submit, agent.steer, emitting draft.changed. Drafts, ops and links survive stop/start,
// as the real bridge's drafts do; the port and token do not.
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import crypto from 'node:crypto'
import type { AgentKey, DraftState, ErrorCode, EventName, OpsInfo } from '../src/shared/prompt-protocol.ts'

export const NO_OPS: OpsInfo = { read: null, fill: null, submit: null, steer: null }

export interface StubOptions {
  /** where bridge.json goes; default a fresh temp dir (removed by `dispose`) */
  dir?: string
  /** the protocol major the stub speaks and writes to bridge.json; default 1 */
  major?: number
  /** start listening at once; default true */
  start?: boolean
}

interface Conn { socket: net.Socket; name: string; helloed: boolean; all: boolean; agents: Set<AgentKey> }

export interface BridgeStub {
  /** the dir bridge.json is in: pass it as AGENTS_BRIDGE_DIR */
  readonly dir: string
  readonly port: number
  readonly token: string
  readonly running: boolean
  /** every submit and steer the stub accepted, in order */
  readonly sent: { op: 'submit' | 'steer'; agent: AgentKey; text: string }[]
  /** the hello names of the connected, authenticated clients */
  clients(): string[]
  /** listen on a new port with a new token and write bridge.json */
  start(): Promise<void>
  /** close every connection and remove bridge.json */
  stop(): Promise<void>
  /** stop, then start on a new port and token */
  restart(): Promise<void>
  /** Set what an agent can do (as a registering plugin or a driver would); emits draft.changed with the new ops. */
  setOps(agent: AgentKey, ops: Partial<OpsInfo>): void
  /** Make `session:<id>` an alias of a host key (SPEC 5.3); the draft moves with it. Emits draft.changed. */
  link(session: string, agent: AgentKey): void
  /** the canonical key of a key */
  canonical(key: AgentKey): AgentKey
  /** the current draft */
  draft(agent: AgentKey): DraftState
  /** A write by someone else (an editor client): no revision check, emits draft.changed with `by`. */
  write(agent: AgentKey, text: string, by?: string): void
  /** Answer the next agent.submit / agent.steer with this error instead of accepting it. */
  failNext(code: ErrorCode, message?: string, data?: unknown): void
  /** While muted, requests after hello get no answer (to test timeouts). */
  mute(on: boolean): void
  /** Answer every request after hello this many ms late (to test timeouts). */
  delay(ms: number): void
  /** stop and delete the temp dir */
  dispose(): Promise<void>
}

export async function createBridgeStub(o: StubOptions = {}): Promise<BridgeStub> {
  const ownDir = !o.dir
  const dir = o.dir ?? fs.mkdtempSync(path.join('/tmp', 'ab-stub-'))
  fs.mkdirSync(dir, { recursive: true })
  const major = o.major ?? 1
  const drafts = new Map<AgentKey, DraftState>()
  const opsOf = new Map<AgentKey, OpsInfo>()
  const alias = new Map<string, AgentKey>()
  const sent: BridgeStub['sent'] = []
  let failure: { code: ErrorCode; message: string; data?: unknown } | undefined
  let server: net.Server | undefined
  let conns = new Set<Conn>()
  let port = 0
  let token = ''
  let counter = 0
  let muted = false
  let delayMs = 0

  const canonical = (k: AgentKey): AgentKey => alias.get(k) ?? k
  const cur = (k: AgentKey): DraftState => drafts.get(canonical(k)) ?? { text: '', rev: 0 }
  const opsFor = (k: AgentKey): OpsInfo => opsOf.get(canonical(k)) ?? NO_OPS
  const send = (c: Conn, m: object) => { if (!c.socket.destroyed) c.socket.write(JSON.stringify(m) + '\n') }
  const emit = (ev: EventName, agent: AgentKey, data: object) => {
    for (const c of conns) if (c.helloed && (c.all || c.agents.has(agent))) send(c, { t: 'evt', ev, agent, data })
  }
  const changed = (agent: AgentKey, by?: string) => emit('draft.changed', agent, { ...cur(agent), ops: opsFor(agent), ...(by ? { by } : {}) })
  const bad = (code: ErrorCode, message: string, data?: unknown) => ({ ok: false, error: { code, message, ...(data !== undefined ? { data } : {}) } })
  const wellFormed = (k: unknown): k is AgentKey => typeof k === 'string' && /^[a-z][a-z0-9-]{0,31}:[^@]+(@.*)?$/s.test(k)

  function handle(c: Conn, m: any): object {
    const a = m.args ?? {}
    if (m.op === 'hello') {
      const given = Buffer.from(String(a.token ?? ''))
      const want = Buffer.from(token)
      if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) { setTimeout(() => c.socket.end(), 0); return bad('unauthorized', 'bad token') }
      if (a.version?.major !== major) { setTimeout(() => c.socket.end(), 0); return bad('version', `protocol major ${a.version?.major} not supported`, { speaks: [major] }) }
      c.helloed = true
      c.name = typeof a.name === 'string' && a.name ? a.name : `s${++counter}`
      return { ok: true, result: { version: { major, minor: 0 }, session: `s${++counter}` } }
    }
    if (!c.helloed) return bad('bad_request', 'hello first')
    if (m.op === 'subscribe') {
      if (a.agent === undefined) c.all = true
      else if (wellFormed(a.agent)) c.agents.add(canonical(a.agent))
      else return bad('bad_request', 'bad agent key')
      return { ok: true, result: { claims: {} } }
    }
    if (m.op === 'unsubscribe') {
      if (a.agent === undefined) { c.all = false; c.agents.clear() } else c.agents.delete(canonical(a.agent))
      return { ok: true, result: {} }
    }
    if (!['draft.get', 'draft.put', 'agent.submit', 'agent.steer'].includes(m.op)) return bad('bad_request', `unknown op ${String(m.op)}`)
    if (!wellFormed(a.agent)) return bad('bad_request', 'bad agent key')
    const key = canonical(a.agent)
    if (m.op === 'draft.get') return { ok: true, result: { agent: key, ...cur(key), ops: opsFor(key) } }
    if (m.op === 'draft.put') {
      if (typeof a.text !== 'string' || !Number.isInteger(a.base)) return bad('bad_request', 'text and base are required')
      const d = cur(key)
      if (a.text === d.text) return { ok: true, result: d }
      if (a.base !== d.rev && a.force !== true) return bad('conflict', 'stale base', d)
      drafts.set(key, { text: a.text, rev: d.rev + 1 })
      changed(key, c.name)
      return { ok: true, result: cur(key) }
    }
    const op = m.op === 'agent.submit' ? 'submit' : 'steer'
    const text = typeof a.text === 'string' ? a.text : cur(key).text
    if (!text.trim()) return bad('bad_request', 'nothing to send')
    if (failure) { const f = failure; failure = undefined; return bad(f.code, f.message, f.data) }
    if (!opsFor(key)[op]) return bad('unsupported', `no adapter can ${op} this agent`)
    sent.push({ op, agent: key, text })
    drafts.set(key, { text: '', rev: cur(key).rev + 1 })
    changed(key, c.name)
    return { ok: true, result: cur(key) }
  }

  function onConnection(socket: net.Socket) {
    const c: Conn = { socket, name: '', helloed: false, all: false, agents: new Set() }
    conns.add(c)
    let buf = ''
    socket.setEncoding('utf8')
    socket.on('data', chunk => {
      buf += chunk
      for (let nl = buf.indexOf('\n'); nl >= 0; nl = buf.indexOf('\n')) {
        const line = buf.slice(0, nl).trim()
        buf = buf.slice(nl + 1)
        if (!line) continue
        let m: any
        try { m = JSON.parse(line) } catch { send(c, { t: 'res', id: null, ...bad('bad_request', 'not JSON') }); continue }
        if (!m || m.t !== 'req' || m.id === undefined || typeof m.op !== 'string') { send(c, { t: 'res', id: m?.id ?? null, ...bad('bad_request', 'bad request') }); continue }
        const r = handle(c, m)
        if (muted && c.helloed && m.op !== 'hello') continue
        if (delayMs && c.helloed && m.op !== 'hello') setTimeout(() => send(c, { t: 'res', id: m.id, ...r }), delayMs)
        else send(c, { t: 'res', id: m.id, ...r })
      }
    })
    socket.on('error', () => {})
    socket.on('close', () => conns.delete(c))
  }

  const file = path.join(dir, 'bridge.json')
  const stub: BridgeStub = {
    dir,
    get port() { return port },
    get token() { return token },
    get running() { return !!server },
    sent,
    clients: () => [...conns].filter(c => c.helloed).map(c => c.name),
    async start() {
      if (server) return
      token = crypto.randomBytes(32).toString('base64url')
      const s = net.createServer(onConnection)
      await new Promise<void>((resolve, reject) => { s.once('error', reject); s.listen(0, '127.0.0.1', resolve) })
      server = s
      port = (s.address() as net.AddressInfo).port
      const tmp = `${file}.${process.pid}.tmp`
      fs.writeFileSync(tmp, JSON.stringify({ pid: process.pid, port, token, version: '0.0.0-stub', protocol: { major, minor: 0 }, editor: `${path.join(dir, 'agents-bridge')} editor` }), { mode: 0o600 })
      fs.renameSync(tmp, file)
    },
    async stop() {
      const s = server
      if (!s) return
      server = undefined
      for (const c of conns) c.socket.destroy()
      conns = new Set()
      await new Promise<void>(resolve => s.close(() => resolve()))
      fs.rmSync(file, { force: true })
    },
    async restart() { await stub.stop(); await stub.start() },
    setOps(agent, ops) {
      const k = canonical(agent)
      opsOf.set(k, { ...opsFor(k), ...ops })
      changed(k)
    },
    link(session, agent) {
      const sk = `session:${session}`
      const k = canonical(agent)
      const old = drafts.get(sk)
      if (old && !drafts.has(k)) drafts.set(k, old)
      drafts.delete(sk)
      const oldOps = opsOf.get(sk)
      if (oldOps && !opsOf.has(k)) opsOf.set(k, oldOps)
      opsOf.delete(sk)
      alias.set(sk, k)
      changed(k)
    },
    canonical,
    draft: cur,
    write(agent, text, by = 'editor') {
      const k = canonical(agent)
      drafts.set(k, { text, rev: cur(k).rev + (text === cur(k).text ? 0 : 1) })
      changed(k, by)
    },
    mute(on) { muted = on },
    delay(ms) { delayMs = ms },
    failNext(code, message = code, data) { failure = { code, message, data } },
    async dispose() { await stub.stop(); if (ownDir) fs.rmSync(dir, { recursive: true, force: true }) },
  }
  if (o.start !== false) await stub.start()
  return stub
}
