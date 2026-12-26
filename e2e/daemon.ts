// Starts a real daemon from dist/mdp.mjs (run `npm run build` first) and pushes ingest bodies to it.
import { spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
export const MDP = path.join(root, 'dist', 'mdp.mjs')

export interface DaemonHandle {
  runDir: string
  sessionsDir: string
  port: number
  token: string
  pid: number
  /** page URL with the token, as `mdp open` prints it */
  url(session: string, hash?: string): string
  /** POST /ingest over the unix socket */
  push(body: object): Promise<{ status: number; body: any }>
  /** POST /status over the unix socket (session-status): `report` is a StatusReport, its `session` set from the argument */
  status(session: string, report: object): Promise<{ status: number; body: any }>
  /** SIGKILL: no clean shutdown, as a crash or a plugin upgrade would look to the page */
  kill(): Promise<void>
  /** SIGTERM and wait */
  stop(): Promise<void>
}

export interface Dirs { base: string; runDir: string; sessionsDir: string; /** AGENTS_BRIDGE_DIR of the daemon: never the real state dir */ bridgeDir: string; /** MDP_PROJECTS_DIR: transcripts are searched here, never in the real ~/.claude */ projectsDir: string }

/** A short base (a Unix socket path must stay under ~100 bytes), so /tmp rather than os.tmpdir(). */
export function makeDirs(): Dirs {
  const base = fs.mkdtempSync('/tmp/mdp-')
  return { base, runDir: path.join(base, 'r'), sessionsDir: path.join(base, 's'), bridgeDir: path.join(base, 'b'), projectsDir: path.join(base, 'p') }
}

export function rmDirs(d: Dirs): void {
  fs.rmSync(d.base, { recursive: true, force: true })
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export function socketPost(sock: string, p: string, body: object): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body)
    const req = http.request(
      { socketPath: sock, path: p, method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } },
      res => {
        const chunks: Buffer[] = []
        res.on('data', c => chunks.push(c))
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8')
          try { resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }) } catch { resolve({ status: res.statusCode ?? 0, body: text }) }
        })
      },
    )
    req.on('error', reject)
    req.end(data)
  })
}

/** Spawn `node dist/mdp.mjs daemon` on the given dirs and wait until its daemon.json names it. */
export async function startDaemon(dirs: Dirs, opts: { version?: string; webRoot?: string } = {}): Promise<DaemonHandle> {
  if (!fs.existsSync(MDP)) throw new Error('dist/mdp.mjs missing: run `npm run build` first')
  const args = [MDP, 'daemon', '--run-dir', dirs.runDir, '--sessions-dir', dirs.sessionsDir, '--idle-ms', '600000']
  if (opts.version) args.push('--version', opts.version)
  if (opts.webRoot) args.push('--web-root', opts.webRoot)
  const child: ChildProcess = spawn('node', args, { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, AGENTS_BRIDGE_DIR: dirs.bridgeDir, MDP_PROJECTS_DIR: dirs.projectsDir } })
  let stderr = ''
  child.stderr!.on('data', c => { stderr += c })
  const exited = new Promise<void>(r => child.once('exit', () => r()))
  const info = path.join(dirs.runDir, 'daemon.json')
  const sock = path.join(dirs.runDir, 'ingest.sock')
  let port = 0
  let token = ''
  for (let i = 0; i < 200; i++) {
    if (child.exitCode !== null) throw new Error(`daemon exited early: ${stderr}`)
    try {
      const j = JSON.parse(fs.readFileSync(info, 'utf8'))
      if (j.pid === child.pid) { port = j.port; token = j.token; break }
    } catch { /* not yet */ }
    await sleep(50)
  }
  if (!port) throw new Error(`daemon did not start: ${stderr}`)
  const finish = async (sig: NodeJS.Signals) => {
    if (child.exitCode === null) child.kill(sig)
    await exited
  }
  return {
    ...dirs,
    port,
    token,
    pid: child.pid!,
    url: (session, hash = '') => `http://127.0.0.1:${port}/s/${session}?k=${token}${hash}`,
    push: body => socketPost(sock, '/ingest', body),
    status: (session, report) => socketPost(sock, '/status', { ...report, session }),
    kill: () => finish('SIGKILL'),
    stop: () => finish('SIGTERM'),
  }
}
