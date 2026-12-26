// The composer's nvim: one `--embed` process per page and its msgpack-RPC (composer-nvim D5, D8). No composer logic here.
//
//   parseCommand   the `nvimCommand` setting to words and environment, without a shell
//   startNvim      spawn, attach the UI, requests and notifications, ending
//   killAll        sync, for the daemon's exit
//   sweepLeftovers ends the nvims a crashed daemon left, from the pid files in <runDir>/nvim
//
// The child leads its own process group and every signal goes to the group: the command may be a launcher that forks nvim.
// The log gets starts, exits and errors only: no arguments, keys, text, stderr or nvim's error messages.
import { execFile, execFileSync, spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Socket } from 'node:net'
import { Decoder, encode } from './msgpack.ts'

export const START_TIMEOUT_MS = 10_000
export const TERM_AFTER_MS = 1000
export const KILL_AFTER_MS = 3000
/** after the child exits, what its pipes (or a forked nvim holding them) get to finish */
const DRAIN_MS = 500
const STDERR_BYTES = 8192
/** notifications kept until the first listener */
const BACKLOG = 10_000

export type NvimErrorCode = 'command' | 'not-found' | 'cwd' | 'spawn' | 'exited' | 'timeout' | 'closed' | 'protocol' | 'rpc'
export class NvimError extends Error {
  code: NvimErrorCode
  constructor(code: NvimErrorCode, message: string) { super(message); this.name = 'NvimError'; this.code = code }
}

export interface Command { argv: string[]; env: Record<string, string> }

/** Words with '…', "…" and backslash, leading NAME=value words as environment, `~` at the start of a word. Nothing else of a shell. */
export function parseCommand(s: string, home = os.homedir()): Command {
  const argv: string[] = []
  const env: Record<string, string> = {}
  const bad = (why: string) => new NvimError('command', `nvim command: ${why}`)
  let i = 0
  const space = (c: string) => c === ' ' || c === '\t' || c === '\n' || c === '\r'
  while (i < s.length) {
    if (space(s[i]!)) { i++; continue }
    let word = ''
    /** length of the leading part written without quotes or backslash: only there do NAME= and ~ count */
    let plain = -1
    const quoted = () => { if (plain < 0) plain = word.length }
    while (i < s.length && !space(s[i]!)) {
      const c = s[i++]!
      if (c === '\\') {
        if (i >= s.length) throw bad('ends in a backslash')
        quoted(); word += s[i++]
      } else if (c === "'" || c === '"') {
        quoted()
        for (;;) {
          if (i >= s.length) throw bad(`unterminated ${c} quote`)
          const d = s[i++]!
          if (d === c) break
          // inside "…" a backslash only escapes " and itself
          if (c === '"' && d === '\\' && (s[i] === '"' || s[i] === '\\')) word += s[i++]
          else word += d
        }
      } else word += c
    }
    if (plain < 0) plain = word.length
    const tilde = (w: string, unquoted: number) =>
      w[0] === '~' && unquoted > 0 && (w.length === 1 ? unquoted === 1 : w[1] === '/' && unquoted > 1) ? home + w.slice(1) : w
    const set = argv.length ? null : /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(word.slice(0, plain))
    if (set) env[set[1]!] = tilde(word.slice(set[0].length), plain - set[0].length)
    else argv.push(tilde(word, plain))
  }
  if (!argv[0]) throw bad(Object.keys(env).length ? 'only environment values, no program' : 'empty')
  return { argv, env }
}

/** D8: the agent's and its pane's variables, or a config that knows agents-bridge would sync the draft a second time. */
const AGENT_VARS = /^(HERDR_|HC_|AGENTS_BRIDGE_|KOALA_EDIT_PROMPT_|CLAUDE)|^(NVIM|NVIM_LISTEN_ADDRESS)$/
export function cleanEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([k]) => !AGENT_VARS.test(k)))
}

export interface ExitInfo { code: number | null; signal: NodeJS.Signals | null; stderr: string }
export type NotificationFn = (method: string, args: unknown[]) => void
export type RequestFn = (method: string, args: unknown[]) => unknown

export interface StartOptions {
  command: string
  cwd: string
  /** base environment, default process.env; cleaned either way, then the command's NAME=value words and MDP_COMPOSER=1 */
  env?: NodeJS.ProcessEnv
  cols: number
  rows: number
  runDir: string
  log?: (line: string) => void
  /** `nvim_ui_attach` options on top of UI_OPTIONS */
  ui?: Record<string, unknown>
  /** listeners in place before the first byte; see also the methods of the same names */
  onNotification?: NotificationFn
  onRequest?: RequestFn
  startTimeoutMs?: number
  termAfterMs?: number
  killAfterMs?: number
}

export const UI_OPTIONS = { rgb: true, ext_linegrid: true, ext_multigrid: true, ext_cmdline: true, ext_messages: true, ext_popupmenu: true, ext_hlstate: true }

export interface Nvim {
  readonly pid: number
  /** no timeout: nvim may be waiting for the person's next key. Rejects with NvimError when the process ends. */
  request<R = unknown>(method: string, ...args: unknown[]): Promise<R>
  requestWithin<R = unknown>(timeoutMs: number, method: string, ...args: unknown[]): Promise<R>
  notify(method: string, ...args: unknown[]): void
  /** The first listener also gets what arrived before it. Returns the unsubscribe. */
  onNotification(fn: NotificationFn): () => void
  /** Answers nvim's `rpcrequest`; without one nvim gets an error. */
  onRequest(fn: RequestFn): void
  /** Called once, also when registered after the end. Returns the unsubscribe. */
  onExit(fn: (info: ExitInfo) => void): () => void
  /** stdin EOF, SIGTERM, SIGKILL. Resolves when the process has ended. */
  close(): Promise<void>
}

const live = new Set<NvimProcess>()
let hooked = false

/** SIGKILL to every nvim, synchronously: for the daemon's exit. */
export function killAll(): void { for (const p of live) p.killNow() }

export async function startNvim(opts: StartOptions): Promise<Nvim> {
  const cmd = parseCommand(opts.command)
  const [bin, ...args] = cmd.argv as [string, ...string[]]
  // before `--`, after a launcher's own arguments
  const at = args.indexOf('--')
  args.splice(at < 0 ? args.length : at, 0, '--embed')
  // spawn says ENOENT for a missing cwd too, which must not read as a missing nvim
  let dir = false
  try { dir = fs.statSync(opts.cwd).isDirectory() } catch {}
  if (!dir) throw new NvimError('cwd', `no such directory: ${opts.cwd}`)
  const env = { ...cleanEnv(opts.env ?? process.env), ...cmd.env, MDP_COMPOSER: '1' }
  const failed = (e: NodeJS.ErrnoException) => {
    opts.log?.(`mdp nvim: cannot start ${path.basename(bin)}: ${e.code ?? 'error'}`)
    return e.code === 'ENOENT'
      ? new NvimError('not-found', `command not found: ${bin}`)
      : new NvimError('spawn', `cannot start ${bin}: ${e.code ?? e.message}`)
  }
  let child: ChildProcess
  try {
    child = spawn(bin, args, { cwd: opts.cwd, env, stdio: 'pipe', detached: true })
  } catch (e) { throw failed(e as NodeJS.ErrnoException) }
  if (child.pid === undefined) throw failed(await new Promise<NodeJS.ErrnoException>(r => child.once('error', r)))

  const nvim = new NvimProcess(child, opts)
  if (!hooked) { hooked = true; process.on('exit', killAll) }
  live.add(nvim)
  void nvim.record()
  try {
    // the first request: with --embed nvim waits for the UI before it loads the config
    await nvim.requestWithin(opts.startTimeoutMs ?? START_TIMEOUT_MS, 'nvim_ui_attach', opts.cols, opts.rows, { ...UI_OPTIONS, ...opts.ui })
  } catch (e) {
    opts.log?.(`mdp nvim: start failed pid=${nvim.pid}: ${(e as NvimError).code}`)
    await nvim.close()
    throw e
  }
  // again: a launcher has exec'd or forked nvim by now, and the pid file must name what runs
  await nvim.record()
  opts.log?.(`mdp nvim: started pid=${nvim.pid} (${path.basename(bin)})`)
  return nvim
}

interface Pending { resolve: (v: unknown) => void; reject: (e: Error) => void; timer?: NodeJS.Timeout }

class NvimProcess implements Nvim {
  readonly pid: number
  private child: ChildProcess
  private opts: StartOptions
  private decoder = new Decoder()
  private nextId = 1
  private pending = new Map<number, Pending>()
  private notes = new Set<NotificationFn>()
  private backlog: [string, unknown[]][] | undefined = []
  private requestFn?: RequestFn
  private exitFns = new Set<(info: ExitInfo) => void>()
  private stderr = Buffer.alloc(0)
  private ended?: ExitInfo
  private gone?: NvimError
  private closing?: Promise<void>
  private timers: NodeJS.Timeout[] = []
  private holds = 0
  private recording: Promise<void> = Promise.resolve()
  private file: string
  private done: Promise<void>

  constructor(child: ChildProcess, opts: StartOptions) {
    this.child = child
    this.opts = opts
    this.pid = child.pid!
    this.file = path.join(opts.runDir, 'nvim', `${this.pid}.json`)
    if (opts.onNotification) this.onNotification(opts.onNotification)
    this.requestFn = opts.onRequest
    // EPIPE and friends: the exit that follows is what gets reported
    for (const s of [child.stdin!, child.stdout!, child.stderr!]) s.on('error', () => {})
    child.on('error', () => {})
    child.stdout!.on('data', (c: Buffer) => this.read(c))
    child.stderr!.on('data', (c: Buffer) => {
      this.stderr = Buffer.concat([this.stderr, c.subarray(-STDERR_BYTES)]).subarray(-STDERR_BYTES)
    })
    this.done = new Promise(resolve => {
      let drain: NodeJS.Timeout | undefined
      const end = (code: number | null, signal: NodeJS.Signals | null) => {
        clearTimeout(drain)
        if (this.ended) return
        this.finish(code, signal)
        resolve()
      }
      child.once('exit', (code, signal) => { drain = setTimeout(end, DRAIN_MS, code, signal) })
      child.once('close', end)
    })
    // an idle nvim does not keep the daemon running; pending requests and a close do
    this.ref(false)
  }

  private ref(on: boolean): void {
    for (const h of [this.child, this.child.stdin, this.child.stdout, this.child.stderr] as unknown as Socket[]) on ? h.ref() : h.unref()
  }
  private hold(n: 1 | -1): void {
    this.holds += n
    if (this.holds === (n > 0 ? 1 : 0)) this.ref(n > 0)
  }

  request<R = unknown>(method: string, ...args: unknown[]): Promise<R> { return this.call<R>(0, method, args) }
  requestWithin<R = unknown>(timeoutMs: number, method: string, ...args: unknown[]): Promise<R> { return this.call<R>(timeoutMs, method, args) }

  private call<R>(timeoutMs: number, method: string, args: unknown[]): Promise<R> {
    if (this.gone) return Promise.reject(this.gone)
    return new Promise<R>((resolve, reject) => {
      const id = this.nextId++
      const bytes = encode([0, id, method, args]) // throws before anything is pending
      const p: Pending = { resolve: resolve as (v: unknown) => void, reject }
      if (timeoutMs) p.timer = setTimeout(() => { this.take(id)?.reject(new NvimError('timeout', `${method} got no answer in ${timeoutMs} ms`)) }, timeoutMs)
      this.pending.set(id, p)
      this.hold(1)
      this.child.stdin!.write(bytes)
    })
  }

  private take(id: number): Pending | undefined {
    const p = this.pending.get(id)
    if (!p) return
    this.pending.delete(id)
    clearTimeout(p.timer)
    this.hold(-1)
    return p
  }

  notify(method: string, ...args: unknown[]): void {
    if (!this.gone) this.child.stdin!.write(encode([2, method, args]))
  }

  onNotification(fn: NotificationFn): () => void {
    this.notes.add(fn)
    const early = this.backlog
    this.backlog = undefined
    for (const [m, a] of early ?? []) this.emit(fn, m, a)
    return () => { this.notes.delete(fn) }
  }

  onRequest(fn: RequestFn): void { this.requestFn = fn }

  onExit(fn: (info: ExitInfo) => void): () => void {
    const info = this.ended
    if (info) queueMicrotask(() => fn(info))
    else this.exitFns.add(fn)
    return () => { this.exitFns.delete(fn) }
  }

  private emit(fn: NotificationFn, method: string, args: unknown[]): void {
    try { fn(method, args) } catch (e) { this.opts.log?.(`mdp nvim: notification listener failed: ${(e as Error).name}`) }
  }

  private read(chunk: Buffer): void {
    let messages: unknown[]
    try {
      messages = this.decoder.push(chunk)
      for (const m of messages) this.message(m)
    } catch {
      if (this.gone) return
      // a launcher that prints to stdout ends up here
      this.fail(new NvimError('protocol', 'output on stdout is not msgpack-RPC'))
      this.opts.log?.(`mdp nvim: bad output pid=${this.pid}`)
      void this.close()
    }
  }

  private message(m: unknown): void {
    if (!Array.isArray(m)) throw new Error('not rpc')
    const [type, a, b, c] = m as [unknown, unknown, unknown, unknown]
    if (type === 1) {
      const p = this.take(a as number)
      if (b === null) p?.resolve(c)
      else p?.reject(new NvimError('rpc', String(Array.isArray(b) ? b[1] : b)))
    } else if (type === 2) {
      const method = String(a), args = b as unknown[]
      if (this.backlog) { if (this.backlog.length < BACKLOG) this.backlog.push([method, args]) }
      else for (const f of [...this.notes]) this.emit(f, method, args)
    } else if (type === 0) void this.answer(a as number, String(b), c as unknown[])
    else throw new Error('not rpc')
  }

  /** nvim blocks until its request is answered, so it always is. */
  private async answer(id: number, method: string, args: unknown[]): Promise<void> {
    let reply: Buffer
    try {
      if (!this.requestFn) throw new Error(`no handler for ${method}`)
      reply = encode([1, id, null, await this.requestFn(method, args)])
    } catch (e) { reply = encode([1, id, (e as Error).message ?? 'failed', null]) }
    if (!this.gone) this.child.stdin!.write(reply)
  }

  private fail(e: NvimError): void {
    this.gone ??= e
    for (const id of [...this.pending.keys()]) this.take(id)?.reject(this.gone)
  }

  private signal(sig: NodeJS.Signals): void {
    try { process.kill(-this.pid, sig) } catch {}
  }

  killNow(): void {
    this.signal('SIGKILL')
    fs.rmSync(this.file, { force: true })
  }

  close(): Promise<void> {
    if (this.closing) return this.closing
    if (this.ended) return this.done
    this.fail(new NvimError('closed', 'nvim was closed'))
    this.hold(1)
    this.child.stdin!.end()
    this.timers = [
      setTimeout(() => this.signal('SIGTERM'), this.opts.termAfterMs ?? TERM_AFTER_MS),
      setTimeout(() => this.signal('SIGKILL'), this.opts.killAfterMs ?? KILL_AFTER_MS),
    ]
    return this.closing = this.done
  }

  private finish(code: number | null, signal: NodeJS.Signals | null): void {
    for (const t of this.timers) clearTimeout(t)
    // whatever is left of the group: a launcher that went without its nvim
    this.signal('SIGKILL')
    for (const s of [this.child.stdin!, this.child.stdout!, this.child.stderr!]) s.destroy()
    const info = this.ended = { code, signal, stderr: this.stderr.toString('utf8') }
    live.delete(this)
    fs.rmSync(this.file, { force: true })
    this.fail(new NvimError('exited', `nvim exited (${signal ?? `code ${code}`})${info.stderr ? `: ${info.stderr.trim().slice(-500)}` : ''}`))
    this.opts.log?.(`mdp nvim: exited pid=${this.pid} ${signal ? `signal=${signal}` : `code=${code}`}`)
    for (const f of this.exitFns) { try { f(info) } catch (e) { this.opts.log?.(`mdp nvim: exit listener failed: ${(e as Error).name}`) } }
    this.exitFns.clear()
  }

  /** Writes the pid file with each process of the group. Calls run in order; a failure only costs the sweep. */
  record(): Promise<void> {
    return this.recording = this.recording.then(async () => {
      const procs = (await processes()).filter(p => p.pgid === this.pid)
      if (this.ended || !procs.length) return
      fs.mkdirSync(path.dirname(this.file), { recursive: true, mode: 0o700 })
      fs.writeFileSync(this.file, JSON.stringify({ pgid: this.pid, owner: process.pid, procs }), { mode: 0o600 })
    }).catch(() => { this.opts.log?.(`mdp nvim: cannot write the pid file of pid=${this.pid}`) })
  }
}

interface Proc { pid: number; pgid: number; start: string; command: string }

// TZ and locale fixed: the daemon that reads the start time may have others than the one that wrote it
const PS = ['-axww', '-o', 'pid=', '-o', 'pgid=', '-o', 'lstart=', '-o', 'command=']
const PS_OPTS = { env: { LC_ALL: 'C', TZ: 'UTC' }, encoding: 'utf8' as const, maxBuffer: 16 * 1024 * 1024, timeout: 5000 }
const parsePs = (out: string): Proc[] => out.split('\n').flatMap(line => {
  const m = /^\s*(\d+)\s+(\d+)\s+(\S+\s+\S+\s+\d+\s+[\d:]+\s+\d+)\s+(.*)$/.exec(line)
  return m ? [{ pid: Number(m[1]), pgid: Number(m[2]), start: m[3]!, command: m[4]!.trimEnd() }] : []
})

/** Linux: /proc, whose start time in ticks does not move with the clock as `ps lstart` can. */
function procfs(): Proc[] {
  return fs.readdirSync('/proc').flatMap(name => {
    if (!/^\d+$/.test(name)) return []
    try {
      const stat = fs.readFileSync(`/proc/${name}/stat`, 'utf8')
      const f = stat.slice(stat.lastIndexOf(')') + 2).split(' ') // from field 3, the state
      const command = fs.readFileSync(`/proc/${name}/cmdline`, 'utf8').replaceAll('\0', ' ').trimEnd()
      return [{ pid: Number(name), pgid: Number(f[2]), start: f[19]!, command }]
    } catch { return [] }
  })
}

function processes(): Promise<Proc[]> {
  if (process.platform === 'linux') return Promise.resolve(procfs())
  return new Promise((resolve, reject) => execFile('/bin/ps', PS, PS_OPTS, (e, out) => e ? reject(e) : resolve(parsePs(out))))
}

/**
 * For a starting daemon (it holds the run dir's lock): ends the groups the pid files of an earlier one name, but only
 * while a recorded process is still there with the same group, start time and command line, so a reused pid is safe.
 */
export function sweepLeftovers(runDir: string, log?: (line: string) => void): void {
  const dir = path.join(runDir, 'nvim')
  let names: string[]
  try { names = fs.readdirSync(dir) } catch { return }
  if (!names.length) return
  let table: Proc[]
  try { table = process.platform === 'linux' ? procfs() : parsePs(execFileSync('/bin/ps', PS, PS_OPTS)) } catch {
    log?.('mdp nvim: cannot list processes; leftovers not swept')
    return
  }
  for (const name of names) {
    const file = path.join(dir, name)
    try {
      const r = JSON.parse(fs.readFileSync(file, 'utf8')) as { pgid: number; owner: number; procs: Proc[] }
      if (r.owner === process.pid) continue
      const ours = r.pgid > 1 && r.procs.some(p => table.some(t =>
        t.pid === p.pid && t.pgid === r.pgid && t.start === p.start && t.command === p.command))
      if (ours) {
        process.kill(-r.pgid, 'SIGKILL')
        log?.(`mdp nvim: ended leftover pid=${r.pgid}`)
      }
    } catch { log?.(`mdp nvim: bad pid file ${name}`) }
    fs.rmSync(file, { force: true })
  }
}
