import type { EngineInterface, Register } from 'claude-code'
import { agentKeyFromEnv, createBridgeClient, type Ensured } from './bridge-client'
import { AskHttpError, createAskClient } from './ask-client'
import { createAskHooks, type AskHooks } from './ask-hooks'
import { createDialogTracker, createKeyDelivery } from './ask-keys'
import { createAttachmentRead } from './attachment-read'
import { createQueueClient } from './queue-client'
import { ControlHttpError, createControlClient } from './control-client'
import { createControls } from './controls'
import { createModeKeys } from './mode-keys'
import { createStatusCollector, createStatusReporter } from './status'
import { createPusher, createThrottle, mirror, withDraft, createLinks, createEditResults, EDIT_TOOLS, type Draft, type MirrorCtx, type PostResult, type PusherDeps } from './push'
import { createAgents, isPaneAddress, type AgentListEntry, type Agents } from './agent-push'
import { AGENTS_MINOR, PROTOCOL } from '../src/shared/ask-protocol'

// Pushes the conversation to the preview daemon (dist/mdp.mjs) over its Unix
// socket: the mod diffs $.session.messages() against what the daemon has
// acknowledged and sends the changed tail (push.ts). The page, the model and
// the storage live in the daemon; /mdp opens its page.

const COMMAND = 'mdp'

let home = ''
let runDir = ''
let info: { port: number; token: string } | undefined
let sessionId = ''
let pluginVersion = '0.0.0'
let agentKey: string | undefined // the session's agents-bridge key (SPEC 5.2), when it runs in a host pane

const sockPath = () => `${runDir}/ingest.sock`
let agentsDaemonOk: boolean | undefined // the daemon's /health protocol speaks agents (subagent-view D4); undefined: not asked yet

async function readVersion($: EngineInterface, root: string): Promise<string> {
  return $.fs.read(`${root}/.claude-plugin/plugin.json`).then(t => String(JSON.parse(t).version ?? '0.0.0'), () => '0.0.0')
}

// Start the daemon if none answers (from the newest installed root) and learn
// its port and token.
async function ensureDaemon($: EngineInterface): Promise<typeof info> {
  const root = await newestRoot($)
  pluginVersion = await readVersion($, root)
  const r = await $.process.run(['node', `${root}/dist/mdp.mjs`, 'daemon', '--ensure', '--version', pluginVersion], { timeoutMs: 20_000 })
  if (r.exitCode !== 0) throw new Error(`mdp --ensure exited ${r.exitCode}: ${(r.stderr ?? '').trim().slice(0, 200)}`)
  const parsed = JSON.parse(r.stdout.trim().split('\n').at(-1) ?? '')
  info = { port: Number(parsed.port), token: String(parsed.token) }
  agentsDaemonOk = undefined // the daemon may be a different one: ask its protocol again before the next agent push
  return info
}

// ---- the old file:// page: a shared _assets/app.js that loaded every
// conversation's data.js. Replaced once by a notice, and version.js changed so
// pages still open reload into it.
const MOVED = 'mdp-moved-notice'
const NOTICE_JS = `/* ${MOVED} */
(function () {
  function show() {
    document.title = 'Markdown Preview moved';
    document.body.innerHTML = '<div style="font:16px/1.6 system-ui,sans-serif;max-width:32em;margin:20vh auto;padding:0 1em;text-align:center">' +
      '<h2>This preview moved</h2><p>Run <code>/mdp</code> in Claude Code to open the new one.</p></div>';
  }
  window.__mdpData = function () {}; window.__mdpAssets = function () {}; window.__mdpFile = function () {};
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
`
async function replaceOldAssets($: EngineInterface) {
  const dir = `${home}/.claude/markdown-preview/_assets`
  const js = await $.fs.read(`${dir}/app.js`).catch(() => undefined)
  if (js === undefined || js.includes(MOVED)) return
  await $.fs.write(`${dir}/app.js`, NOTICE_JS)
  await $.fs.write(`${dir}/version.js`, `window.__mdpAssets && window.__mdpAssets(${JSON.stringify({ version: MOVED, plugin: pluginVersion })});\n`)
}

// The daemon and CLI come from the newest version of the plugin installed next
// to the running one (cache/<marketplace>/markdown-preview/<version>/), so an
// update reaches the daemon without restarting the session. A plugin loaded
// from a folder that is not a version (a local checkout) uses its own files.
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/
const semver = (v: string) => (SEMVER.exec(v) ?? []).slice(1).map(Number)
const newer = (a: string, b: string) => {
  const [x, y] = [semver(a), semver(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! > y[i]!
  return false
}
async function newestRoot($: EngineInterface): Promise<string> {
  const root = $.plugin.root.replace(/\/+$/, '')
  const cut = root.lastIndexOf('/')
  const parent = root.slice(0, cut)
  let best = root.slice(cut + 1)
  if (!SEMVER.test(best)) return root
  try {
    for (const entry of await $.fs.list(parent)) {
      if (entry.kind !== 'dir' || !SEMVER.test(entry.name) || !newer(entry.name, best)) continue
      if (await $.fs.exists(`${parent}/${entry.name}/dist/mdp.mjs`)) best = entry.name
    }
  } catch { return root }
  return `${parent}/${best}`
}

// ---- the conversation's details for the page's header: its title, id,
// workspace, git branch and the branch's pull request.
type Meta = {
  title: string | null
  id: string
  workspace: string
  branch: string | null
  repoUrl: string | null
  pr: { number: number; title: string; url: string; state: string } | null
}
let transcript: { id: string; path: string } | undefined // the session's .jsonl, once found: a miss is looked for again (terminal-prompt-images D2)
let meta: Meta | undefined
let metaAt = 0
let prKey = '' // branch the PR was looked up for, and when
let prAt = 0
const META_MS = 5_000
const PR_MS = 120_000

async function findTranscript($: EngineInterface, id: string): Promise<string | null> {
  const { stdout } = await $.process.run(['printenv', 'CLAUDE_CONFIG_DIR']).catch(() => ({ stdout: '' }))
  const config = stdout.trim() || `${home}/.claude`
  const found = await $.process.run(['find', `${config}/projects`, '-maxdepth', '2', '-name', `${id}.jsonl`])
    .catch(() => ({ stdout: '' }))
  return found.stdout.split('\n').find(Boolean) ?? null
}

// The title Claude Code shows for the session: one set with /rename, else
// the one it generated. Both are lines in the transcript, the latest winning.
async function readTitle($: EngineInterface, id: string): Promise<string | null> {
  let path = transcript?.id === id ? transcript.path : undefined
  if (!path) {
    path = (await findTranscript($, id)) ?? undefined
    if (!path) return null
    transcript = { id, path }
  }
  const { stdout } = await $.process.run(['grep', '-E', '"type":"(custom-title|ai-title)"', path])
    .catch(() => ({ stdout: '' }))
  let custom: string | null = null
  let ai: string | null = null
  for (const line of stdout.split('\n')) {
    if (!line) continue
    try {
      const row = JSON.parse(line) as { type?: string; customTitle?: string; aiTitle?: string; title?: string }
      if (row.type === 'custom-title') custom = row.customTitle ?? row.title ?? custom
      else if (row.type === 'ai-title') ai = row.aiTitle ?? row.title ?? ai
    } catch { /* a line cut short: skip it */ }
  }
  return custom || ai
}

// owner/name's web address from an origin URL (https or ssh), for GitHub-like hosts
const webUrl = (remote: string | null) => {
  const m = remote && /^(?:https?:\/\/(?:[^@/]+@)?|ssh:\/\/(?:[^@/]+@)?|[^@/]+@)([^/:]+)[/:](.+?)(?:\.git)?\/?$/.exec(remote.trim())
  return m ? `https://${m[1]}/${m[2]}` : null
}

async function readMeta($: EngineInterface, force = false): Promise<Meta> {
  const now = await $.clock.now()
  if (meta && !force && now - metaAt < META_MS) return meta
  const [id, cwd, repo] = await Promise.all([$.session.id(), $.session.cwd(), $.session.repo().catch(() => null)])
  const [title, branchOut] = await Promise.all([
    readTitle($, id),
    $.process.run(['git', '-C', cwd, 'symbolic-ref', '--short', '-q', 'HEAD']).catch(() => ({ stdout: '' })),
  ])
  const branch = branchOut.stdout.trim() || null
  let pr = meta?.pr ?? null
  const key = `${cwd}\n${branch}`
  if (branch && (key !== prKey || now - prAt > PR_MS)) {
    prKey = key
    prAt = now
    const out = await $.process.run(['gh', 'pr', 'view', branch, '--json', 'number,title,url,state'], { cwd, timeoutMs: 15_000 })
      .catch(() => ({ stdout: '' }))
    try { pr = out.stdout.trim() ? JSON.parse(out.stdout) : null } catch { pr = null }
  } else if (!branch) pr = null
  meta = {
    title, id,
    workspace: cwd.startsWith(home + '/') ? `~${cwd.slice(home.length)}` : cwd,
    branch, repoUrl: webUrl(repo?.remote ?? null), pr,
  }
  metaAt = now
  return meta
}

// The user's theme and composer options, sent when they change (the daemon serves the CSS).
let settings: Readonly<Record<string, unknown>> = {}
const optionsOf = () => {
  const o: Record<string, unknown> = {}
  for (const k of ['theme', 'inlineCodeColor', 'strongColor', 'textFont', 'monoFont', 'customCss', 'vimMode', 'nvimCommand']) if (settings[k] !== undefined) o[k] = settings[k]
  return o
}

// `$` is only ever used as $.noun.event(...) inside a hook, so each hook
// builds the pusher's dependencies from its own handle.
const pusher = createPusher()
// the links an Agent or SendMessage call has to its agent, and the results of subagents' edit calls (subagent-view D2, D9)
const links = createLinks()
const editResults = createEditResults()
const mirrorCtx: MirrorCtx = { agentOf: (id, engine) => links.agentOf(id, engine), resultOf: id => editResults.get(id) }
const DRAFT_PUSH_MS = 400 // design D3
let draft: Draft | undefined // the streamed reply of the main loop's current step
const depsOf = ($: EngineInterface): PusherDeps => ({
  session: async () => sessionId,
  messages: async () => withDraft((await $.session.messages()).map(m => mirror(m, mirrorCtx)), draft),
  meta: async force => readMeta($, force),
  options: optionsOf,
  transcript: session => (transcript?.id === session ? transcript.path : undefined),
  version: () => pluginVersion,
  agent: () => agentKey,
  post: async body => {
    const r = await $.http.fetch('http://mdp/ingest', {
      method: 'POST',
      socketPath: sockPath(),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    let json: { seq?: number } = {}
    try { json = JSON.parse(r.text) } catch { /* not JSON: report the status */ }
    return { status: r.status, seq: json.seq } satisfies PostResult
  },
  reensure: async () => { await ensureDaemon($) },
  log: line => void $.ui.log(`markdown-preview: ${line}`, { to: 'debug' }),
})

// ---- the prompt bridge (bridge-client.ts): fill, read and submit the prompt box on the page's behalf,
// as a plugin client of agents-bridge over loopback HTTP (/v1/stream and /v1/rpc)
let bridge: ReturnType<typeof createBridgeClient> | undefined

async function readAgentKey($: EngineInterface): Promise<string | undefined> {
  const env: Record<string, string> = {}
  await Promise.all(['AGENTS_BRIDGE_AGENT', 'HERDR_PANE_ID', 'HERDR_SOCKET_PATH', 'HC_TERMINAL_ID', 'HC_TERMINAL_SOCKET'].map(async name => {
    const r = await $.process.run(['printenv', name]).catch(() => undefined)
    if (r && r.exitCode === 0 && r.stdout.trim()) env[name] = r.stdout.trim() // printenv exits 1 for an unset variable
  }))
  return agentKeyFromEnv(env)
}

// the Claude process id for the hello name, when this runtime exposes one
const claudePid: number | undefined = (globalThis as { process?: { pid?: number } }).process?.pid

// ---- queued sends (queue-client.ts): each detached submit is reported to the daemon, so the pages show it waiting
let queueClient: ReturnType<typeof createQueueClient> | undefined
function queueOf($: EngineInterface): ReturnType<typeof createQueueClient> {
  return queueClient ??= createQueueClient({
    post: async (path, body) => {
      const r = await $.http.fetch(`http://mdp${path}`, {
        method: 'POST', socketPath: sockPath(), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), timeoutMs: 5_000,
      })
      return { status: r.status }
    },
    now: () => $.clock.now(),
    log: line => void $.ui.log(`markdown-preview: ${line}`, { to: 'debug' }),
  })
}

async function startBridge($: EngineInterface) {
  bridge?.stop()
  const b = createBridgeClient({
    sessionId,
    agent: agentKey,
    ensure: async () => {
      const root = await newestRoot($)
      const r = await $.process.run(['node', `${root}/dist/mdp.mjs`, 'bridge', '--ensure', '--by', `claude-mod session=${sessionId || '?'}`], { timeoutMs: 20_000 })
      const parsed = JSON.parse(r.stdout.trim().split('\n').at(-1) ?? '')
      if (parsed.missing) return { missing: true } satisfies Ensured
      if (parsed.error || r.exitCode !== 0) throw new Error(`mdp bridge --ensure: ${parsed.error ?? `exit ${r.exitCode}`}`)
      return { port: Number(parsed.port), token: String(parsed.token) } satisfies Ensured
    },
    post: async (url, headers, body) => {
      // 20 s: agent.keys may queue up to 15 s behind another delivery in the bridge
      const r = await $.http.fetch(url, { method: 'POST', headers, body, timeoutMs: 20_000 })
      return { status: r.status, text: r.text }
    },
    stream: async function* (url, headers, signal) {
      const feed = $.http.stream(url, { headers, timeoutMs: 60_000 }, { signal })
      for await (const piece of feed) if (piece.text) yield piece.text
      const end = await feed.result // the body of a 401 or 403 is no stream
      if (!end.ok) throw new Error(`stream: status ${end.status}`)
    },
    sleep: (ms, signal) => $.clock.sleep(ms, { signal }),
    now: () => $.clock.now(),
    prompt: {
      read: () => $.prompt.read(),
      fill: a => $.prompt.fill(a),
      submit: a => $.prompt.submit(a),
    },
    command: {
      names: async () => (await $.command.list()).map(c => c.name),
      run: a => $.command.run(a),
    },
    pid: claudePid,
    onSubmit: (session, text, result) => queueOf($).track(session, text, result),
    log: line => void $.ui.log(`markdown-preview: ${new Date().toISOString()} ${line}`, { to: 'debug' }),
  })
  bridge = b
  void b.start()
}

// ---- asks (ask-client.ts, ask-keys.ts, ask-hooks.ts): published to the daemon, answered from its pages and the phone.
// Built lazily from the first hook that needs them: the wait streams outlive the hook, like the bridge client's.
let askHooks: AskHooks | undefined
let askClient: ReturnType<typeof createAskClient> | undefined
let dialogs: ReturnType<typeof createDialogTracker> | undefined

// The daemon's sessions root (/health `sessionsRoot`), asked over the ingest socket and kept once known.
let sessionsRoot: string | undefined
let attachmentReadHook: ReturnType<typeof createAttachmentRead> | undefined
function attachmentRead($: EngineInterface) {
  return attachmentReadHook ??= createAttachmentRead({
    sessionId: () => sessionId,
    root: async () => {
      if (sessionsRoot) return sessionsRoot
      const r = await $.http.fetch('http://mdp/health', { method: 'GET', socketPath: sockPath(), timeoutMs: 1_500 })
      const root = r.status === 200 ? (JSON.parse(r.text) as { sessionsRoot?: unknown }).sessionsRoot : undefined
      return (sessionsRoot = typeof root === 'string' && root.startsWith('/') ? root : undefined)
    },
    realpath: async p => (await $.fs.stat(p, { resolve: true }).catch(() => undefined))?.realPath,
  })
}

function asksOf($: EngineInterface): { hooks: AskHooks; client: NonNullable<typeof askClient>; dialogs: NonNullable<typeof dialogs> } | undefined {
  if (!runDir) return undefined // session.start has not run: the daemon's socket is unknown
  if (!askHooks || !askClient || !dialogs) {
    const log = (line: string) => void $.ui.log(`markdown-preview: ${line}`, { to: 'debug' })
    const client = createAskClient({
      session: () => sessionId,
      post: async (path, body) => {
        const r = await $.http.fetch(`http://mdp${path}`, {
          method: 'POST', socketPath: sockPath(), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
        })
        return { status: r.status }
      },
      wait: async function* (path, signal) {
        const feed = $.http.stream(`http://mdp${path}`, { socketPath: sockPath(), timeoutMs: 600_000 }, { signal })
        for await (const piece of feed) if (piece.text) yield piece.text
        const end = await feed.result
        if (!end.ok) throw new AskHttpError(end.status)
      },
      // after an interrupt the engine's clock refuses for a moment: fall back to a plain timer for the retry of a closing
      sleep: (ms, signal) => $.clock.sleep(ms, { signal }).catch(err => {
        const t = (globalThis as { setTimeout?: (f: () => void, ms: number) => unknown }).setTimeout
        if (signal.aborted || !t) throw err
        return new Promise<void>(r => { t(r, ms) })
      }),
      now: () => $.clock.now(),
      reensure: async () => { await ensureDaemon($) },
      log,
    })
    const tracker = createDialogTracker(ms => $.clock.sleep(ms), () => Date.now())
    const keys = createKeyDelivery({
      agent: () => agentKey,
      version: () => bridge?.version(),
      rpc: (op, args) => bridge ? bridge.rpc(op, args) : Promise.reject(new Error('no bridge')),
      sleep: ms => $.clock.sleep(ms),
      now: () => Date.now(),
      log,
    })
    askClient = client
    dialogs = tracker
    askHooks = createAskHooks({ client, keys, dialogs: tracker, now: () => Date.now(), log })
  }
  return { hooks: askHooks, client: askClient, dialogs }
}


// ---- session controls (control-client.ts, controls.ts, mode-keys.ts): Stop, mode, model, effort, thinking and the command
// list, served to the daemon over the ingest socket's control stream. Built like the asks: from a context that lives as long
// as the session, since the stream outlives the hook.
const afterOf = ($: EngineInterface) => (f: () => void, ms: number): (() => void) => {
  let live = true
  const fire = () => { if (live) f() }
  $.clock.sleep(ms).then(fire, () => {
    // the engine's clock refuses for a moment after an interrupt: a plain timer then
    const t = (globalThis as { setTimeout?: (f: () => void, ms: number) => unknown }).setTimeout
    if (t) t(fire, ms)
    else fire()
  })
  return () => { live = false }
}

let controlsCtx: { client: ReturnType<typeof createControlClient>; controls: ReturnType<typeof createControls> } | undefined

function controlsOf($: EngineInterface): NonNullable<typeof controlsCtx> | undefined {
  if (!runDir) return undefined // session.start has not run: the daemon's socket is unknown
  if (controlsCtx) return controlsCtx
  const log = (line: string) => void $.ui.log(`markdown-preview: ${new Date().toISOString()} ${line}`, { to: 'debug' })
  const post = async (path: string, body: unknown) => {
    const r = await $.http.fetch(`http://mdp${path}`, {
      method: 'POST', socketPath: sockPath(), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), timeoutMs: 5_000,
    })
    return { status: r.status }
  }
  const keys = createModeKeys({
    agent: () => agentKey,
    version: () => bridge?.version(),
    rpc: (op, args) => bridge ? bridge.rpc(op, args) : Promise.reject(new Error('no bridge')),
    sleep: (ms, signal) => $.clock.sleep(ms, { signal }),
    log,
  })
  let controls: ReturnType<typeof createControls> | undefined
  const client = createControlClient({
    post,
    wait: async function* (path, signal) {
      const feed = $.http.stream(`http://mdp${path}`, { socketPath: sockPath(), timeoutMs: 600_000 }, { signal })
      for await (const piece of feed) if (piece.text) yield piece.text
      const end = await feed.result
      if (!end.ok) throw new ControlHttpError(end.status)
    },
    sleep: (ms, signal) => $.clock.sleep(ms, { signal }),
    now: () => $.clock.now(),
    reensure: async () => { await ensureDaemon($) },
    handle: relay => controls!.handle(relay),
    onConnect: () => controls?.reconnected(),
    log,
  })
  controls = createControls({
    engine: {
      sessionInfo: async () => {
        const st = (await $.session.info()).state
        return { status: st?.status ?? 'idle', ...(st?.waitingFor ? { waitingFor: st.waitingFor } : {}) }
      },
      model: () => $.session.model(),
      cwd: () => $.session.cwd(),
      mode: async () => { const { value } = await $.state.get({ plugin: 'engine', key: 'mode' }); return value },
      configList: () => $.config.list(),
      configSet: a => $.config.set(a),
      commandRun: a => $.command.run(a),
      commandList: () => $.command.list(),
      abort: turnId => $.turn.abort({ turnId }),
      agentList: async () => (await $.agent.list()).map(a => ({ id: a.id, status: a.status })),
      // the flat input: a nested `input` is refused (subagent-view D8); `task_id` is always the engine's id, never a name
      taskStop: async taskId => {
        const r = await $.tool.call({ tool: 'TaskStop', task_id: taskId })
        return 'deny' in r && typeof r.deny === 'string' ? { deny: r.deny } : undefined
      },
      settings: async () => (await $.settings.read()) as Record<string, unknown>,
    },
    keys,
    agents: { tracked: id => agentsCtx?.agents.tracked(id), afterStop: id => agentsCtx ? agentsCtx.agents.afterStop(id) : Promise.resolve() },
    session: () => sessionId,
    reportState: (session, state) => client.reportState(session, state),
    reportCommands: (session, commands) => client.reportCommands(session, commands),
    after: afterOf($),
    closeAsks: session => void asksOf($)?.hooks.turnEnded(session, 'stopped'),
    log,
  })
  return (controlsCtx = { client, controls })
}

// ---- the session's status (status.ts): model, context, limits, cost, account and worktree, read from the engine as values and
// reported to the daemon (POST /status) when a figure changed, at most once a second. Built like the controls: from a context that
// lives as long as the session, since its trailing report outlives the hook that asked for it.
let statusCtx: { collector: ReturnType<typeof createStatusCollector>; reporter: ReturnType<typeof createStatusReporter> } | undefined

function statusOf($: EngineInterface): NonNullable<typeof statusCtx> | undefined {
  if (!runDir) return undefined // session.start has not run: the daemon's socket is unknown
  if (statusCtx) return statusCtx
  const log = (line: string) => void $.ui.log(`markdown-preview: ${line}`, { to: 'debug' })
  const collector = createStatusCollector({
    engine: {
      model: () => $.session.model(),
      usage: async () => {
        const u = await $.session.usage()
        return { context: { ...(u.context.tokens !== undefined ? { tokens: u.context.tokens } : {}), window: u.context.window }, rateLimits: u.rateLimits, ...(u.cost ? { cost: u.cost } : {}) }
      },
      configList: () => $.config.list(),
      settings: async source => (await $.settings.read({ source })) as Record<string, unknown>,
      mergedSettings: async () => (await $.settings.read()) as Record<string, unknown>,
      env: async () => ({
        CLAUDE_CODE_AUTO_COMPACT_WINDOW: await $.env.get('CLAUDE_CODE_AUTO_COMPACT_WINDOW'),
        CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: await $.env.get('CLAUDE_AUTOCOMPACT_PCT_OVERRIDE'),
        CLAUDE_CONFIG_DIR: await $.env.get('CLAUDE_CONFIG_DIR'),
      }),
      readFile: p => $.fs.read(p),
      cwd: () => $.session.cwd(),
      gitTop: async dir => {
        const r = await $.process.run(['git', '-C', dir, 'rev-parse', '--show-toplevel']).catch(() => undefined)
        return r && r.exitCode === 0 ? r.stdout.trim() || undefined : undefined
      },
      branch: async () => {
        const r = await $.process.run(['git', '-C', await $.session.cwd(), 'symbolic-ref', '--short', '-q', 'HEAD']).catch(() => ({ stdout: '' }))
        return r.stdout.trim() || null
      },
      now: () => $.clock.now(),
    },
    session: () => sessionId,
    home: () => home,
    log,
  })
  const reporter = createStatusReporter({
    collect: () => collector.collect(),
    post: async report => {
      const r = await $.http.fetch('http://mdp/status', {
        method: 'POST', socketPath: sockPath(), headers: { 'content-type': 'application/json' }, body: JSON.stringify(report), timeoutMs: 5_000,
      })
      return { status: r.status }
    },
    reensure: async () => { await ensureDaemon($) },
    now: () => Date.now(),
    after: afterOf($),
    log,
  })
  return (statusCtx = { collector, reporter })
}

// ---- agents (agent-push.ts, subagent-view D3, D4): each subagent's own transcript and summary, pushed to the daemon's
// POST /ingest/agent. Built like the controls: from a context that lives as long as the session, since its throttled pushes outlive
// the hook that asked for them. `$` is the latest hook's handle.
let agentsCtx: { agents: Agents } | undefined

async function agentsDaemonSpeaks($: EngineInterface): Promise<boolean> {
  if (agentsDaemonOk !== undefined) return agentsDaemonOk
  const r = await $.http.fetch('http://mdp/health', { method: 'GET', socketPath: sockPath(), timeoutMs: 1_500 })
  if (r.status !== 200) throw new Error(`health: status ${r.status}`)
  let protocol: { major?: unknown; minor?: unknown } | undefined
  try { protocol = (JSON.parse(r.text) as { protocol?: typeof protocol }).protocol } catch { /* not JSON: not a daemon that speaks agents */ }
  return (agentsDaemonOk = protocol?.major === PROTOCOL.major && typeof protocol.minor === 'number' && protocol.minor >= AGENTS_MINOR)
}

function agentsOf($: EngineInterface): Agents | undefined {
  if (!runDir) return undefined // session.start has not run: the daemon's socket is unknown
  if (agentsCtx) return agentsCtx.agents
  const log = (line: string) => void $.ui.log(`markdown-preview: ${line}`, { to: 'debug' })
  const agents = createAgents({
    session: () => sessionId,
    messages: async id => {
      const m = await $.session.messages({ agentId: id })
      if ('deny' in m) return undefined // a pane teammate, a workflow's agent, or one the session has no transcript of
      return (m as Parameters<typeof mirror>[0][]).map(x => mirror(x, mirrorCtx))
    },
    list: async () => (await $.agent.list()) as readonly AgentListEntry[],
    post: async body => {
      const r = await $.http.fetch('http://mdp/ingest/agent', {
        method: 'POST', socketPath: sockPath(), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), timeoutMs: 10_000,
      })
      let json: { seq?: number; error?: string } = {}
      try { json = JSON.parse(r.text) } catch { /* not JSON: the status says it */ }
      return { status: r.status, seq: json.seq, error: json.error } satisfies PostResult
    },
    daemonOk: () => agentsDaemonSpeaks($),
    reensure: async () => { await ensureDaemon($) },
    now: () => Date.now(),
    after: (f, ms) => afterOf($)(f, ms),
    sealed: id => editResults.release(id),
    log,
  })
  agentsCtx = { agents }
  return agents
}

/** Forget every agent (a new conversation): the spawn map, the captured results and the pushers' state. */
async function adoptAgents($: EngineInterface, ag: Agents): Promise<void> {
  try {
    const [list, main] = await Promise.all([$.agent.list(), $.session.messages()])
    await ag.adopt(list as readonly AgentListEntry[], callOfIn(main as Parameters<typeof callOfIn>[0]))
  } catch (err) {
    $.ui.log(`markdown-preview: agents not adopted: ${String(err)}`, { to: 'debug' })
  }
}

function resetAgents() {
  links.reset()
  editResults.clear()
  agentsCtx?.agents.reset()
}

/** The tool use in the main transcript that started an agent (adoption: its call id). */
const callOfIn = (messages: readonly { toolUses: readonly { tool_use_id: string; agentId?: string }[] }[]) => (id: string): string | undefined => {
  for (const m of messages) for (const u of m.toolUses) if (u.agentId === id) return u.tool_use_id
  return undefined
}

export const register: Register = (on, options) => {
  settings = options ?? {}
  on('session.start', async ($, e, next) => {
    const started = await next(e)

    await $.command.register({
      name: COMMAND,
      description: 'Open the live Markdown preview of this conversation (in herdr-app, else the browser; --browser: the browser)',
    })

    const [h, rd, id] = await Promise.all([
      $.process.run(['printenv', 'HOME']),
      $.process.run(['printenv', 'MDP_RUN_DIR']).catch(() => ({ stdout: '' })),
      $.session.id(),
    ])
    home = h.stdout.trim()
    runDir = rd.stdout.trim() || `${home}/.claude/markdown-preview/run`
    sessionId = id
    pusher.reset()
    agentKey = await readAgentKey($)

    try {
      await ensureDaemon($)
    } catch (err) {
      $.ui.log(`markdown-preview: could not start the daemon: ${String(err)}`, { to: 'debug' })
    }
    await replaceOldAssets($).catch(err => $.ui.log(`markdown-preview: old page notice: ${String(err)}`, { to: 'debug' }))
    void pusher.request(depsOf($))
    asksOf($) // built here, from a context that lives as long as the session
    await startBridge($).catch(err => $.ui.log(`markdown-preview: prompt bridge: ${String(err)}`, { to: 'debug' }))
    const c = controlsOf($)
    if (c) { c.controls.reset(); c.client.bind(sessionId); void c.controls.sendCommands() }
    const st = statusOf($)
    if (st) { st.reporter.reset(); void st.collector.start().then(() => st.reporter.request()) }
    resetAgents()
    const ag = agentsOf($)
    if (ag) void adoptAgents($, ag) // agents already running: after a reload of the mods
    return started
  })

  on('session.end', async ($, e, next) => {
    draft = undefined
    await pusher.request(depsOf($), { ended: true }).catch(() => {}) // seal the live turn: a closed session is not working
    await asksOf($)?.client.closeSession(sessionId).catch(() => {}) // the daemon cannot see a session end
    await queueClient?.endSession(sessionId).catch(() => {})
    bridge?.stop()
    controlsCtx?.client.unbind() // the daemon's controls for this session become unavailable
    resetAgents()
    return next(e)
  })

  // /resume, /clear, /branch, /rewind: session.end for the old conversation, then this, and no session.start.
  // Bind the new id, push it, and register it with the bridge again (session.end stopped the client).
  on('session.load', async ($, e, next) => {
    // the old conversation, read before the swap, so its seal never carries the new one's messages
    const before = sessionId ? await $.session.messages().then(m => m.map(x => mirror(x, mirrorCtx)), () => undefined) : undefined
    const loaded = await next(e)
    if (!loaded.id) return loaded
    if (loaded.id !== sessionId) {
      draft = undefined
      if (before) await pusher.request({ ...depsOf($), messages: async () => before }, { ended: true }).catch(() => {}) // a no-op when session.end sealed it
      await asksOf($)?.client.closeSession(sessionId).catch(() => {})
      await queueClient?.endSession(sessionId).catch(() => {})
      sessionId = loaded.id
      transcript = undefined
      metaAt = 0 // the next push reads the new conversation's details, and with them its transcript
      pusher.reset()
      resetAgents()
      const ag = agentsOf($)
      if (ag) void adoptAgents($, ag)
      void pusher.request(depsOf($))
      const st = statusOf($)
      if (st) { st.reporter.reset(); void st.collector.start().then(() => st.reporter.request()) } // a new conversation: the model, layers and directory again
    }
    await startBridge($).catch(err => $.ui.log(`markdown-preview: prompt bridge: ${String(err)}`, { to: 'debug' }))
    const c = controlsOf($)
    if (c) { c.controls.reset(); c.client.bind(loaded.id); c.controls.schedule(true); void c.controls.sendCommands() }
    return loaded
  })

  // the controls follow the engine: the mode (also from the terminal's Shift+Tab), /config, a model switch, and commands
  on('state.set', { plugin: 'engine', key: 'mode' }, async ($, e, next) => {
    const r = await next(e)
    controlsOf($)?.controls.noteMode(e.value)
    return r
  })
  on('config.set', async ($, e, next) => {
    const r = await next(e)
    controlsOf($)?.controls.configChanged()
    const st = statusOf($)
    if (st) { st.collector.invalidate(); st.reporter.request() } // thinking, fast mode, model or auto-compact may have changed
    return r
  })
  on('classic.PostModelSwitch', async ($, e, next) => {
    const r = await next(e)
    controlsOf($)?.controls.configChanged()
    const st = statusOf($)
    if (st) { st.collector.invalidate(); st.reporter.request() }
    return r
  })
  // after any command: the command list may have changed (/reload-plugins), and some commands change the controls
  on('command.run', async ($, e, next) => {
    try { return await next(e) } finally { controlsOf($)?.controls.commandRan(e.command) }
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    if (!sessionId) return { text: 'The preview is not set up yet: try again in a moment.' }
    // `/mdp --browser` (or `browser`) skips the herdr-app pane
    const browser = (e.args ?? '').trim().split(/\s+/).some(w => w === '--browser' || w === 'browser' || w === '-b')
    let d: typeof info
    try { d = await ensureDaemon($) } catch (err) { return { text: `Could not start the preview daemon: ${String(err)}` } }
    await pusher.request(depsOf($)) // the session exists on the daemon before the page opens
    const url = `http://127.0.0.1:${d!.port}/s/${sessionId}?k=${d!.token}`
    // mdp opens it in a herdr-app web pane when Claude runs inside herdr-app, else in the browser
    const root = await newestRoot($)
    const opened = await $.process.run(['node', `${root}/dist/mdp.mjs`, 'open', url, ...(browser ? ['--browser'] : [])])
      .then(r => r.exitCode === 0 ? r.stdout.trim() : null, () => null)
    if (opened) return { text: opened }
    const fallback = await $.process.run(['open', url]).then(r => r.exitCode === 0, () => false)
    return { text: fallback ? 'Opened the preview in the browser.' : `Open ${url} in your browser.` }
  })

  // the engine starts an agent (a subagent, a background agent, a teammate, a workflow's agent, a resume): record the link from
  // the call to it (D2) and register it for its own pushes (D3, D4). Observed only: the answer goes through unchanged.
  on('agent.spawn', async ($, e, next) => {
    const r = await next(e)
    if ('deny' in r || !r.agentId) return r // a denied spawn: no entry, the call stays a plain failed call
    const agents = agentsOf($)
    if (!agents) return r
    const id = r.agentId
    const workflow = e.workflow !== undefined
    // a workflow's agents share the Workflow call's id: a link would name only the last one
    if (e.tool_use_id && !workflow) links.spawn(e.tool_use_id, id)
    if (e.resume) {
      // the agent runs again; its next turn.start is its next run. One the mod did not see start is taken up from here.
      if (!agents.has(id)) {
        agents.register({
          id, type: e.subagentType, description: e.description, ...(e.name ? { name: e.name } : {}), model: r.model,
          background: true, kind: e.isTeammate ? 'teammate' : 'subagent', ...(isPaneAddress(id) ? { statusOnly: true } : {}),
          startedAt: Date.now(),
        })
      } else agents.touch(id)
      return r
    }
    agents.register({
      id, ...(e.tool_use_id ? { call: e.tool_use_id } : {}), ...(e.parentAgentId && agents.has(e.parentAgentId) ? { parent: e.parentAgentId } : {}),
      type: e.subagentType, description: e.description, ...(e.name ? { name: e.name } : {}), model: r.model,
      background: e.background, kind: workflow ? 'workflow' : e.isTeammate ? 'teammate' : 'subagent',
      // a workflow's agents and a teammate in a pane of its own (its id is its address) have no transcript to read (D3)
      ...(workflow || (e.isTeammate && isPaneAddress(id)) ? { statusOnly: true } : {}),
      ...(e.fork || e.subagentType === 'fork' ? { fork: true } : {}),
      ...(workflow ? {} : { prompt: e.prompt }), startedAt: Date.now(),
    })
    return r
  })

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const a = asksOf($)
    return a ? a.hooks.question(e, next) : next(e)
  })
  on('tool.call', { tool: 'ExitPlanMode' }, async ($, e, next) => {
    const a = asksOf($)
    return a ? a.hooks.plan(e, next) : next(e)
  })

  on('tool.call', async ($, e, next) => {
    void asksOf($)?.hooks.flush()
    // a call in an agent's loop goes to that agent's pusher (an agent no spawn registered causes no push); the main transcript is not pushed for it
    const agents = e.agentId === undefined ? undefined : agentsOf($)
    if (e.agentId === undefined) void pusher.request(depsOf($)) // the call shows as running
    else agents?.touch(e.agentId)
    try {
      const r = await next(e)
      // a subagent's transcript stores no result for its edit calls: keep the engine's, for the daemon's located diff (D9)
      if (agents?.has(e.agentId) && EDIT_TOOLS.has(e.tool) && !('deny' in r) && !r.isError) editResults.set(e.agentId!, e.tool_use_id, r.result)
      return r
    } finally {
      asksOf($)?.hooks.finished(e) // ran or refused: its permission dialog is gone
      if (e.agentId === undefined) void pusher.request(depsOf($))
      else agents?.touch(e.agentId)
    }
  })

  // a permission dialog is about to open: publish it (the verdict is returned unchanged)
  on('tool.check', async ($, e, next) => {
    const a = asksOf($)
    return a ? a.hooks.check(e, next) : next(e)
  })

  // Read of this session's own attachments never asks (prompt-attachments D2). Registered AFTER the hook above, so it
  // is the inner one: it sees the engine's verdict first, and the hook above sees our allow, so no ask is published.
  on('tool.check', { tool: 'Read' }, async ($, e, next) => {
    const settle = await attachmentRead($).decide(e as { input?: unknown; ceiling?: string })
    return settle ? settle(await next(e)) : next(e)
  })

  // the only signal that a dialog is open: its render carries the call's id (ask-keys.ts)
  on('ui.render', { component: 'Ask' }, async ($, e, next) => {
    asksOf($)?.dialogs.opened(e.props.tool_use_id)
    return next(e)
  })
  on('ui.render', { component: 'AskUserQuestion' }, async ($, e, next) => {
    if (e.props.tool_use_id) asksOf($)?.dialogs.opened(e.props.tool_use_id)
    return next(e)
  })

  // Esc on a dialog interrupts the turn and aborts the call's hooks before the wrapper above can close its ask
  on('classic.Interrupt', async ($, e, next) => {
    void asksOf($)?.hooks.turnEnded(sessionId, 'interrupted')
    return next(e)
  })

  on('classic.Elicitation', async ($, e, next) => {
    const a = asksOf($)
    return a ? a.hooks.elicitation(e, next) : next(e)
  })
  on('classic.ElicitationResult', async ($, e, next) => {
    const a = asksOf($)
    return a ? a.hooks.elicitationResult(e, next) : next(e)
  })

  on('turn.start', async ($, e, next) => {
    void asksOf($)?.hooks.flush() // closings an interrupt made fail
    const started = await next(e)
    controlsOf($)?.controls.turnStart(e)
    if (e.agentId === undefined) void pusher.request(depsOf($)) // the prompt shows at once
    else agentsOf($)?.turnStart(e.agentId, e.text) // the agent's run starts (its first task, a resume, a wake)
    return started
  })

  // The reply as it streams: text chunks feed a draft message, pushed at most every 400 ms.
  // Chunks are only read, never altered.
  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) {
      // an agent's step: its transcript changed at the step's start (the previous step's results) and at its end. No draft (D4).
      const agents = agentsOf($)
      if (!agents?.has(e.agentId)) return yield* next(e)
      if (e.index > 0) agents.touch(e.agentId)
      const sub = next(e)
      try {
        for await (const c of sub) yield c
        return await sub.result
      } finally { agents.touch(e.agentId) }
    }
    controlsOf($)?.controls.turnStep(e) // the effort in force
    statusOf($)?.collector.noteStep(e) // the model and effort of this request, before it is made (status.ts)
    // the previous step's tool results are recorded by now (not yet when tool.call's hook returns): show them done
    if (e.index > 0) void pusher.request(depsOf($))
    const push = createThrottle(() => void pusher.request(depsOf($)), DRAFT_PUSH_MS, {
      now: () => Date.now(),
      // the engine's clock; a plain timer if it refuses (as it does for a moment after an interrupt)
      after: (f, ms) => {
        let live = true
        const fire = () => { if (live) f() }
        $.clock.sleep(ms).then(fire, () => {
          const t = (globalThis as { setTimeout?: (f: () => void, ms: number) => unknown }).setTimeout
          if (t) t(fire, ms)
          else fire()
        })
        return () => { live = false }
      },
    })
    const mine: Draft = { turnId: e.turnId, block: -1, text: '' }
    const stream = next(e)
    try {
      for await (const c of stream) {
        if (c.kind === 'text' && c.text) {
          // a new block: the one before is (about to be) recorded, so the draft starts over
          if (c.index !== mine.block) { mine.block = c.index; mine.text = '' }
          draft = mine
          mine.text += c.text
          push.poke()
        } else if ((c.kind === 'thinking' || c.kind === 'tool') && mine.text) {
          mine.text = '' // thinking or a tool call began: the text block before it is recorded
          mine.block = -1
        }
        yield c
      }
      const result = await stream.result
      statusOf($)?.reporter.request() // this request's tokens, cost and limits are in the engine's figures now
      return result
    } finally {
      push.cancel()
      if (draft === mine) draft = undefined
      void pusher.request(depsOf($)) // the step is over: the recorded message replaces the draft
    }
  })

  // a rate-limit window moved, or a main-loop turn ended: the engine's figures changed (observe only)
  on('session.measure', async ($, e, next) => {
    statusOf($)?.reporter.request()
    return next(e)
  })

  // the context is empty until the next response: the new window and the threshold show at once
  on('session.compact', async ($, e, next) => {
    const r = await next(e)
    statusOf($)?.reporter.request()
    return r
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    controlsOf($)?.controls.turnComplete(e)
    if (e.agentId === undefined) statusOf($)?.reporter.request()
    else agentsOf($)?.turnComplete(e.agentId, { reason: e.reason, durationMs: e.durationMs }) // seal its run; its status and duration
    if (e.agentId === undefined) {
      void asksOf($)?.hooks.turnEnded(sessionId, 'turn-ended')
      void pusher.request(depsOf($), { ended: true })
    }
    return done
  })
}
