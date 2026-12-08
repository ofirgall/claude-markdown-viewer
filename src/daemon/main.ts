// mdp: `mdp daemon` runs the preview daemon in the foreground;
// `mdp daemon --ensure` starts one detached if none answers and prints
// {port, token, version} as JSON; `mdp open <url|path> [--browser] [--down]` opens a page.
// Options: --run-dir D (env MDP_RUN_DIR), --version X (env MDP_VERSION, else
// the plugin.json next to this script), --idle-ms N (env MDP_IDLE_MS),
// --sessions-dir D (env MDP_SESSIONS_DIR; default ~/.claude/markdown-preview/sessions),
// --web-root D (env MDP_WEB_ROOT; default dist/web beside the script).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDaemon, ensure, DEFAULT_IDLE_MS } from './lifecycle.ts'
import { AlreadyRunning } from './lock.ts'
import { defaultRunDir } from './run.ts'
import { SessionStore } from './store.ts'
import { openCommand } from './open.ts'
import { registerRoutes } from './routes.ts'

const here = path.dirname(fileURLToPath(import.meta.url))

function pluginVersion(): string {
  for (const rel of ['../.claude-plugin/plugin.json', '../../.claude-plugin/plugin.json']) {
    try { return JSON.parse(fs.readFileSync(path.resolve(here, rel), 'utf8')).version } catch {}
  }
  return '0.0.0'
}

function opt(argv: string[], name: string): string | undefined {
  const i = argv.indexOf(name)
  return i >= 0 ? argv[i + 1] : undefined
}

export async function main(argv: string[]): Promise<number> {
  if (argv[0] === 'open') return openCommand(argv.slice(1))
  if (argv[0] !== 'daemon') { console.error('usage: mdp daemon [--ensure] [--run-dir D] [--version X] [--idle-ms N]\n       mdp open <url|path> [--browser] [--down]'); return 2 }
  const runDir = opt(argv, '--run-dir') ?? defaultRunDir()
  const version = opt(argv, '--version') ?? process.env.MDP_VERSION ?? pluginVersion()
  const idle = Number(opt(argv, '--idle-ms') ?? process.env.MDP_IDLE_MS)
  const idleMs = idle > 0 ? idle : DEFAULT_IDLE_MS
  if (argv.includes('--ensure')) {
    try {
      const r = await ensure({ runDir, version, script: process.argv[1]!, idleMs: idle > 0 ? idle : undefined })
      console.log(JSON.stringify({ port: r.port, token: r.token, version: r.version }))
      return 0
    } catch (e) { console.error(`mdp: ${(e as Error).message}`); return 1 }
  }
  try {
    const d = await createDaemon({ runDir, idleMs, version })
    const store = new SessionStore({ root: opt(argv, '--sessions-dir') ?? process.env.MDP_SESSIONS_DIR })
    const routes = registerRoutes(d, { store, webRoot: opt(argv, '--web-root') ?? process.env.MDP_WEB_ROOT })
    void d.closed.then(() => routes.close())
    console.error(`mdp daemon ${version} on 127.0.0.1:${d.port}`)
    for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => void d.close())
    await d.closed
    return 0
  } catch (e) {
    if (e instanceof AlreadyRunning) { console.error('mdp daemon: already running'); return 0 }
    throw e
  }
}

main(process.argv.slice(2)).then(code => process.exit(code), e => { console.error(e); process.exit(1) })
