// The `mdp` commands that show Markdown: `mdp <file>`, `mdp url <file>`, `mdp open <url|path>`, `... | mdp [-]`.
// Each ensures the daemon, registers the document on the socket (POST /doc) and opens or prints its page.
import fs from 'node:fs'
import path from 'node:path'
import { ensure } from './lifecycle.ts'
import { defaultRunDir, sockPathOf } from './run.ts'
import { sockRequest } from './socket.ts'
import { openUrl } from './open.ts'
import { ensureBridge, callerLine } from './bridge-discovery.ts'
import { createDaemonLog } from './daemon-log.ts'

export const USAGE = `usage: mdp <file.md> [--browser] [--down] [--no-open]   show a Markdown file, live
       mdp url <file.md>                              print the page's address
       mdp open <url|path> [--browser] [--down]       open a page (a path is shown as a document)
       some-cmd | mdp [-]                             show piped Markdown (a snapshot)
       mdp bridge --ensure [--by <name>]              find agents-bridge (starting it when installed); print {port,token,editor},
                                                      {"missing":true} or {"error":"..."} as one JSON line
       mdp daemon [--ensure] [--run-dir D] [--version X] [--idle-ms N]`

export interface CliContext { version: string; script: string; /** default process.env; `mdp bridge` reads PATH and AGENTS_BRIDGE_DIR from it */ env?: NodeJS.ProcessEnv }

interface Args { flags: Set<string>; rest: string[]; runDir: string; by?: string }
function parse(argv: string[]): Args {
  const flags = new Set<string>()
  const rest: string[] = []
  let runDir = defaultRunDir()
  let by: string | undefined
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!
    if (a === '--run-dir') runDir = argv[++i] ?? runDir
    else if (a === '--by') by = argv[++i]
    else if (a.startsWith('--')) flags.add(a)
    else rest.push(a)
  }
  flags.delete('--full') // gh markdown-preview's flag: the page is always full
  flags.delete('--fg') // the per-file watcher is gone: the daemon watches while a page is open
  return { flags, rest, runDir, by }
}

const maskToken = (u: string) => u.replace(/([?&]k=)[^&#]*/, '$1…')

/** Ensure the daemon, register the document, and return its page address (with the access token). */
export async function documentUrl(c: CliContext, runDir: string, doc: { path: string } | { snapshot: { name: string; md: string } }): Promise<string> {
  const d = await ensure({ runDir, version: c.version, script: c.script, extraArgs: [] })
  const r = await sockRequest(sockPathOf(runDir), 'POST', '/doc', doc, 20000)
  if (r.status !== 200 || typeof r.json?.hash !== 'string') throw new Error(r.json?.error ?? `daemon answered ${r.status}`)
  return `http://127.0.0.1:${d.port}/f/${r.json.hash}?k=${d.token}`
}

function show(url: string, a: Args): number {
  if (a.flags.has('--no-open')) { console.log(url); return 0 }
  const { how, pane } = openUrl(url, { browser: a.flags.has('--browser'), down: a.flags.has('--down') })
  // the token is not echoed; `mdp url` or --no-open print the full address
  console.log(`opened in ${how}${pane ? ` (pane ${pane})` : ''}: ${maskToken(url)}`)
  return 0
}

function readStdin(): string | null {
  if (process.stdin.isTTY) return null
  try { return fs.readFileSync(0, 'utf8') } catch { return null }
}

const fileOf = (p: string) => path.resolve(p)

export async function cli(argv: string[], c: CliContext): Promise<number> {
  const a = parse(argv)
  try {
    if (a.flags.has('--help') || a.flags.has('-h')) { console.log(USAGE); return 0 }
    const [cmd, ...more] = a.rest
    if (cmd === 'bridge') {
      if (!a.flags.has('--ensure')) { console.error(USAGE); return 2 }
      const log = createDaemonLog(argv.includes('--run-dir') ? a.runDir : (c.env?.MDP_RUN_DIR || a.runDir), 'mdp-bridge-ensure')
      log(callerLine(a.by)) // first line: who asked
      const r = await ensureBridge({ env: c.env, log })
      console.log(JSON.stringify(r))
      return 'error' in r ? 1 : 0
    }
    if (cmd === 'open') {
      const target = more[0]
      if (!target) { console.error(USAGE); return 2 }
      if (/^[a-z][\w+.-]*:/i.test(target)) return show(target, a)
      const file = fileOf(target)
      if (!fs.existsSync(file)) { console.error(`mdp: no file ${file}`); return 1 }
      return show(await documentUrl(c, a.runDir, { path: file }), a)
    }
    if (cmd === 'url') {
      if (!more[0]) { console.error(USAGE); return 2 }
      const file = fileOf(more[0])
      if (!fs.existsSync(file)) { console.error(`mdp: no file ${file}`); return 1 }
      console.log(await documentUrl(c, a.runDir, { path: file }))
      return 0
    }
    if (cmd === undefined || cmd === '-') {
      const md = readStdin()
      if (md === null || (cmd === undefined && md === '')) { console.error(USAGE); return 1 }
      return show(await documentUrl(c, a.runDir, { snapshot: { name: 'stdin.md', md } }), a)
    }
    const file = fileOf(cmd)
    if (!fs.existsSync(file)) { console.error(`mdp: no file ${file}`); return 1 }
    return show(await documentUrl(c, a.runDir, { path: file }), a)
  } catch (e) {
    console.error(`mdp: ${(e as Error).message}`)
    return 1
  }
}
