// mdp: `mdp daemon` runs the preview daemon in the foreground;
// `mdp daemon --ensure` starts one detached if none answers and prints
// {port, token, version, protocol} as JSON. Everything else is cli.ts: `mdp <file>`, `mdp url <file>`,
// `mdp open <url|path>`, `... | mdp` (usage: `mdp --help`).
// Options: --run-dir D (env MDP_RUN_DIR), --version X (env MDP_VERSION, else
// the plugin.json next to this script), --idle-ms N (env MDP_IDLE_MS),
// --sessions-dir D (env MDP_SESSIONS_DIR; default ~/.claude/markdown-preview/sessions),
// --web-root D (env MDP_WEB_ROOT; default dist/web beside the script),
// --docs-file F (env MDP_DOCS_FILE; default docs.json beside the run dir).
// env MDP_PROJECTS_DIR: where transcripts are searched for terminal images; default <CLAUDE_CONFIG_DIR or ~/.claude>/projects.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDaemon, ensure, DEFAULT_IDLE_MS } from './lifecycle.ts'
import { AlreadyRunning } from './lock.ts'
import { defaultRunDir } from './run.ts'
import { SessionStore } from './store.ts'
import { cli } from './cli.ts'
import { registerRoutes } from './routes.ts'
import { BridgeClient } from './bridge-client.ts'
import { createDaemonLog } from './daemon-log.ts'
import { BridgeBackend } from './bridge-backend.ts'
import { defaultProjectsDir } from './transcript-images.ts'

const self = fileURLToPath(import.meta.url)
const here = path.dirname(self)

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
  if (argv[0] !== 'daemon') return cli(argv, { version: opt(argv, '--version') ?? process.env.MDP_VERSION ?? pluginVersion(), script: self })
  const runDir = opt(argv, '--run-dir') ?? defaultRunDir()
  const version = opt(argv, '--version') ?? process.env.MDP_VERSION ?? pluginVersion()
  const idle = Number(opt(argv, '--idle-ms') ?? process.env.MDP_IDLE_MS)
  const idleMs = idle > 0 ? idle : DEFAULT_IDLE_MS
  if (argv.includes('--ensure')) {
    try {
      const r = await ensure({ runDir, version, script: self, idleMs: idle > 0 ? idle : undefined })
      console.log(JSON.stringify({ port: r.port, token: r.token, version: r.version, protocol: r.protocol }))
      return 0
    } catch (e) { console.error(`mdp: ${(e as Error).message}`); return 1 }
  }
  try {
    const fileLog = createDaemonLog(runDir, 'mdp-viewer')
    const d = await createDaemon({ runDir, idleMs, version, log: fileLog })
    const store = new SessionStore({ root: opt(argv, '--sessions-dir') ?? process.env.MDP_SESSIONS_DIR })
    // the daemon only connects to agents-bridge (it never starts it), and keeps trying while it is not there
    const client = new BridgeClient({ log: line => { console.error(line); fileLog(line) } })
    const backend = new BridgeBackend(client)
    client.start()
    const routes = registerRoutes(d, { store, prompt: backend, log: fileLog, webRoot: opt(argv, '--web-root') ?? process.env.MDP_WEB_ROOT, docsFile: opt(argv, '--docs-file') ?? process.env.MDP_DOCS_FILE, projectsDir: process.env.MDP_PROJECTS_DIR || defaultProjectsDir() })
    void d.closed.then(() => { routes.close(); backend.dispose(); client.close() })
    console.error(`mdp daemon ${version} on 127.0.0.1:${d.port}`)
    for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => void d.close())
    await d.closed
    await routes.nvim.close() // process.exit would cut their ends short
    return 0
  } catch (e) {
    if (e instanceof AlreadyRunning) { console.error('mdp daemon: already running'); return 0 }
    throw e
  }
}

main(process.argv.slice(2)).then(code => process.exit(code), e => { console.error(e); process.exit(1) })
