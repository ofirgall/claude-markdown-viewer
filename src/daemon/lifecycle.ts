import http from 'node:http'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { Router, createTcpServer, send } from './http.ts'
import { createSocketServer, probe, sockRequest, unlinkQuiet } from './socket.ts'
import { acquire } from './lock.ts'
import { PROTOCOL, type Protocol } from '../shared/ask-protocol.ts'
import { ensureRunDir, loadToken, readInfo, sockPathOf, writeInfo, defaultRunDir } from './run.ts'

export const DEFAULT_IDLE_MS = 30 * 60 * 1000
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/
/** Is version a strictly newer than b? Unparseable versions are never newer. */
export function newer(a: string, b: string): boolean {
  const x = SEMVER.exec(a), y = SEMVER.exec(b)
  if (!x || !y) return false
  for (let i = 1; i <= 3; i++) if (x[i] !== y[i]) return Number(x[i]) > Number(y[i])
  return false
}

export interface DaemonOptions {
  runDir?: string
  idleMs?: number
  version: string
  /** Preferred TCP port; defaults to the one in daemon.json. */
  port?: number
  /** one line per refused request (daemon.log); never a token */
  log?: (line: string) => void
}

export interface Daemon {
  tcp: Router
  sock: Router
  port: number
  token: string
  runDir: string
  /** extra fields `/health` reports (registerRoutes sets `sessionsRoot`: the root of the session store, where attachments live) */
  health: Record<string, unknown>
  touch(): void
  sseClientOpened(): void
  sseClientClosed(): void
  close(): Promise<void>
  /** Resolves once the daemon has shut down (idle, /admin/exit or close()). */
  closed: Promise<void>
}

function listenTcp(server: http.Server, port: number): Promise<boolean> {
  return new Promise(resolve => {
    const onErr = (e: NodeJS.ErrnoException) => { if (e.code === 'EADDRINUSE') resolve(false); else throw e }
    server.once('error', onErr)
    server.listen(port, '127.0.0.1', () => { server.off('error', onErr); resolve(true) })
  })
}

/** Starts a daemon. Throws AlreadyRunning (lock.ts) when one is alive in runDir. */
export async function createDaemon(opts: DaemonOptions): Promise<Daemon> {
  const runDir = opts.runDir ?? defaultRunDir()
  const idleMs = opts.idleMs ?? DEFAULT_IDLE_MS
  const sockPath = sockPathOf(runDir)
  ensureRunDir(runDir)
  const token = loadToken(runDir)
  const prev = readInfo(runDir)

  const tcp = new Router()
  const sock = new Router()
  let port = 0
  const sockServer = createSocketServer(sock)
  await acquire(sockServer, sockPath) // the lock

  const tcpServer = createTcpServer(tcp, token, () => port, opts.log)
  const want = opts.port ?? prev?.port ?? 0
  if (!(want && await listenTcp(tcpServer, want))) await listenTcp(tcpServer, 0)
  port = (tcpServer.address() as net.AddressInfo).port
  writeInfo(runDir, { pid: process.pid, port, version: opts.version, token })

  let sse = 0
  let timer: NodeJS.Timeout | undefined
  let done = false
  let resolveClosed!: () => void
  const closed = new Promise<void>(r => { resolveClosed = r })

  const arm = () => {
    clearTimeout(timer)
    if (done) return
    timer = setTimeout(() => { if (sse > 0) arm(); else void close() }, idleMs)
  }
  const close = async () => {
    if (done) return closed
    done = true
    clearTimeout(timer)
    for (const s of [tcpServer, sockServer]) s.close()
    for (const s of [tcpServer, sockServer]) s.closeAllConnections()
    unlinkQuiet(sockPath)
    resolveClosed()
    return closed
  }

  const healthExtra: Record<string, unknown> = {}
  sock.get('/health', ({ res }) => send(res, 200, { version: opts.version, pid: process.pid, port, protocol: PROTOCOL, ...healthExtra }))
  sock.post('/admin/exit', ({ res }) => { send(res, 200, { ok: true }); res.once('finish', () => void close()) })

  arm()
  return {
    tcp, sock, port, token, runDir, closed, close, health: healthExtra,
    touch: arm,
    sseClientOpened() { sse++ },
    sseClientClosed() { sse = Math.max(0, sse - 1); arm() },
  }
}

export interface EnsureOptions {
  runDir?: string
  /** The caller's plugin version. */
  version: string
  /** The script to run as `node <script> daemon ...` when starting one. */
  script: string
  idleMs?: number
  timeoutMs?: number
  /** Extra args for the spawned daemon, appended after `daemon`. */
  extraArgs?: string[]
}
/** `protocol` is the running daemon's data protocol (D9); {0,0} for a daemon from before it existed. */
export interface EnsureResult { port: number; token: string; version: string; protocol: Protocol; started: boolean }

async function health(sockPath: string): Promise<{ version: string; pid: number; port: number; protocol?: Protocol } | null> {
  try {
    const r = await sockRequest(sockPath, 'GET', '/health', undefined, 1500)
    return r.status === 200 && r.json && typeof r.json.version === 'string' ? r.json : null
  } catch { return null }
}

/** Makes sure a daemon at least as new as opts.version answers; starts or replaces one when needed. */
export async function ensure(opts: EnsureOptions): Promise<EnsureResult> {
  const runDir = opts.runDir ?? defaultRunDir()
  const timeout = opts.timeoutMs ?? 5000
  const sockPath = sockPathOf(runDir)
  ensureRunDir(runDir)
  let started = false

  let h = await health(sockPath)
  if (h && newer(opts.version, h.version)) {
    // a newer caller replaces the daemon; an older or equal one never does
    await sockRequest(sockPath, 'POST', '/admin/exit', {}).catch(() => {})
    const end = Date.now() + timeout
    while (Date.now() < end && await probe(sockPath, 300)) await sleep(25)
    h = null
  }
  if (!h) {
    const args = [opts.script, 'daemon', '--run-dir', runDir, '--version', opts.version, ...(opts.idleMs ? ['--idle-ms', String(opts.idleMs)] : []), ...(opts.extraArgs ?? [])]
    spawn(process.execPath, args, { detached: true, stdio: 'ignore' }).unref()
    started = true
    const end = Date.now() + timeout
    while (Date.now() < end && !(h = await health(sockPath))) await sleep(25)
    if (!h) throw new Error('daemon did not become ready')
  }
  const info = readInfo(runDir)
  return { port: h.port, token: String(info?.token ?? ''), version: h.version, protocol: h.protocol ?? { major: 0, minor: 0 }, started }
}

