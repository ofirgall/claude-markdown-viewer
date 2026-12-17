// Finding agents-bridge (agents-bridge SPEC 4): the state dir, its discovery file bridge.json, and the live check,
// a JSON-lines `hello` within a second. Used by the viewer's bridge client and by `mdp bridge --ensure`.
// Platform, env and home are injectable so the per-OS rules can be tested anywhere.
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { execFile, execFileSync } from 'node:child_process'
import { PROTOCOL, versionOk, type BridgeFile, type HelloResult, type Res } from '../shared/prompt-protocol.ts'

export const BRIDGE_FILE = 'bridge.json'
export const LIVE_CHECK_MS = 1000

export interface DiscoveryEnv {
  platform?: NodeJS.Platform
  env?: NodeJS.ProcessEnv
  home?: string
}

/** SPEC 4.1: the first match wins. */
export function stateDir(o: DiscoveryEnv = {}): string {
  const env = o.env ?? process.env
  const platform = o.platform ?? process.platform
  const home = o.home ?? os.homedir()
  if (env.AGENTS_BRIDGE_DIR) return env.AGENTS_BRIDGE_DIR
  if (platform === 'darwin') return path.posix.join(home, 'Library', 'Application Support', 'agents-bridge')
  if (platform === 'win32') return path.win32.join(env.LOCALAPPDATA || path.win32.join(home, 'AppData', 'Local'), 'agents-bridge')
  return path.posix.join(env.XDG_STATE_HOME || path.posix.join(home, '.local', 'state'), 'agents-bridge')
}

export const bridgeFilePath = (o?: DiscoveryEnv): string => path.join(stateDir(o), BRIDGE_FILE)

/** SPEC 4.3. Undefined when the file is missing, unreadable or not a bridge.json (a half-written one is never seen: the bridge renames it into place). */
export function readBridgeFile(o?: DiscoveryEnv): BridgeFile | undefined {
  try {
    const j = JSON.parse(fs.readFileSync(bridgeFilePath(o), 'utf8'))
    if (!j || typeof j !== 'object' || !Number.isInteger(j.port) || j.port <= 0 || typeof j.token !== 'string' || !j.token) return undefined
    return j as BridgeFile
  } catch { return undefined }
}

export type Liveness =
  | { ok: true }
  /** nothing answers on the port (a stale file), or not within the timeout */
  | { ok: false; reason: 'down' }
  /** the bridge is there but refused our token */
  | { ok: false; reason: 'unauthorized' }
  /** the bridge speaks another protocol major */
  | { ok: false; reason: 'version'; speaks?: unknown }

/** One JSON-lines `hello` (role ui) against the bridge named by `f`, answered within `timeoutMs`. */
export function checkLive(f: Pick<BridgeFile, 'port' | 'token'>, timeoutMs = LIVE_CHECK_MS): Promise<Liveness> {
  return new Promise(resolve => {
    const c = net.connect({ host: '127.0.0.1', port: f.port })
    let buf = ''
    let done = false
    const finish = (r: Liveness) => { if (done) return; done = true; clearTimeout(timer); c.destroy(); resolve(r) }
    const timer = setTimeout(() => finish({ ok: false, reason: 'down' }), timeoutMs)
    c.setEncoding('utf8')
    c.once('error', () => finish({ ok: false, reason: 'down' }))
    c.once('close', () => finish({ ok: false, reason: 'down' }))
    c.once('connect', () => {
      c.write(JSON.stringify({ t: 'req', id: 1, op: 'hello', args: { version: PROTOCOL, role: 'ui', name: 'mdp-probe', token: f.token } }) + '\n')
    })
    c.on('data', chunk => {
      buf += chunk
      const nl = buf.indexOf('\n')
      if (nl < 0) return
      let m: Res<HelloResult> | undefined
      try { m = JSON.parse(buf.slice(0, nl)) } catch { return finish({ ok: false, reason: 'down' }) }
      if (m!.t !== 'res') return finish({ ok: false, reason: 'down' })
      if (m!.ok) return finish(versionOk(m!.result?.version) ? { ok: true } : { ok: false, reason: 'version', speaks: m!.result?.version })
      const e = m!.error
      if (e?.code === 'unauthorized') return finish({ ok: false, reason: 'unauthorized' })
      if (e?.code === 'version') return finish({ ok: false, reason: 'version', speaks: (e.data as { speaks?: unknown } | undefined)?.speaks })
      finish({ ok: false, reason: 'down' })
    })
  })
}

export type Found =
  | { state: 'live'; file: BridgeFile }
  /** no bridge.json */
  | { state: 'missing' }
  /** bridge.json is there but nothing live answers with it (stale port, or wrong token) */
  | { state: 'stale'; reason: 'down' | 'unauthorized' }
  | { state: 'version'; file: BridgeFile; speaks?: unknown }

/** Read bridge.json and check it is live. */
export async function findBridge(o: DiscoveryEnv & { timeoutMs?: number } = {}): Promise<Found> {
  const file = readBridgeFile(o)
  if (!file) return { state: 'missing' }
  const r = await checkLive(file, o.timeoutMs)
  if (r.ok) return { state: 'live', file }
  if (r.reason === 'version') return { state: 'version', file, speaks: r.speaks }
  return { state: 'stale', reason: r.reason }
}

export type EnsureResult = { port: number; token: string; editor: string } | { missing: true } | { error: string }

export interface EnsureOptions extends DiscoveryEnv {
  /** how long to wait for a started bridge to answer; default 3000 (SPEC 4.4) */
  startMs?: number
  /** one line per step (found, starting serve --detach, outcome) */
  log?: (line: string) => void
}

/** Run `agents-bridge serve --detach` found on PATH. 'absent' when there is no such program. */
function startBridge(env: NodeJS.ProcessEnv, timeoutMs: number, log: (line: string) => void): Promise<'started' | 'absent' | { error: string }> {
  return new Promise(resolve => {
    const child = execFile('agents-bridge', ['serve', '--detach'], { env, timeout: timeoutMs, windowsHide: true }, (err, _out, stderr) => {
      if (!err) return resolve('started')
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') return resolve('absent')
      resolve({ error: `agents-bridge serve --detach failed: ${String(stderr).trim().split('\n')[0] || err.message}` })
    })
    log(`running agents-bridge serve --detach (launcher pid=${child.pid ?? '?'}, parent pid=${process.pid})`)
  })
}

/**
 * `mdp bridge --ensure` (design D2): the live bridge's {port, token, editor}; when there is none, start it from PATH
 * and look again; {missing} when agents-bridge isn't installed, or speaks another protocol major.
 */
export async function ensureBridge(o: EnsureOptions = {}): Promise<EnsureResult> {
  const env = o.env ?? process.env
  const log = o.log ?? (() => {})
  const find = () => findBridge({ ...o, env })
  const result = (f: { port: number; token: string; editor?: string }): EnsureResult => ({ port: f.port, token: f.token, editor: f.editor ?? '' })
  let r = await find()
  if (r.state === 'live') { log(`found live bridge port=${r.file.port}`); return result(r.file) }
  if (r.state === 'version') { log('bridge speaks another protocol major: missing'); return { missing: true } }
  log(`no live bridge (${r.state === 'stale' ? `stale bridge.json: ${r.reason}` : 'no bridge.json'}); starting one`)
  const started = await startBridge(env, o.startMs ?? 3000, log)
  if (started === 'absent') { log('agents-bridge not found on PATH: missing'); return { missing: true } }
  if (started !== 'started') { log(`error: ${started.error}`); return started }
  const deadline = Date.now() + (o.startMs ?? 3000)
  for (;;) {
    r = await find()
    if (r.state === 'live') { log(`started bridge, live on port=${r.file.port}`); return result(r.file) }
    if (r.state === 'version') { log('started bridge speaks another protocol major: missing'); return { missing: true } }
    if (Date.now() >= deadline) { log('error: agents-bridge did not come up'); return { error: 'agents-bridge did not come up' } }
    await new Promise(res => setTimeout(res, 100))
  }
}

const CMD_MAX = 120

/** The parent process's command line (`ps -o command= -p <ppid>`), one line, truncated; undefined on Windows or on failure. */
export function parentCommand(ppid = process.ppid, platform = process.platform): string | undefined {
  if (platform === 'win32') return undefined
  try {
    const out = execFileSync('ps', ['-o', 'command=', '-p', String(ppid)], { encoding: 'utf8', timeout: 1000, stdio: ['ignore', 'pipe', 'ignore'] })
    const cmd = out.replace(/\s+/g, ' ').trim()
    return cmd ? (cmd.length > CMD_MAX ? `${cmd.slice(0, CMD_MAX)}...` : cmd) : undefined
  } catch { return undefined }
}

/** The first log line of an ensure: who called (parent pid and command, and the caller's own `--by` name when given). */
export function callerLine(by?: string, ppid = process.ppid, cmd: string | undefined = parentCommand(ppid)): string {
  return `caller: ppid=${ppid}${cmd ? ` cmd="${cmd}"` : ''}${by ? ` by="${by.replace(/[\r\n]+/g, ' ').slice(0, 80)}"` : ''}`
}
