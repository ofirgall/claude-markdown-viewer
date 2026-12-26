// All daemon routes (design D5, D11, D14): ingest on the socket router, pages and API on the TCP router.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import type http from 'node:http'
import type { Daemon } from './lifecycle.ts'
import { send, hasCookie, hasBearer, cookieTrouble, type Ctx } from './http.ts'
import { registerAsks } from './asks.ts'
import { registerQueue } from './queue.ts'
import { registerStatus } from './status.ts'
import { registerControls, type Controls } from './controls.ts'
import { registerPaths, type PathRoutes } from './paths-routes.ts'
import { Attachments, AttachmentError, ATTACHMENT_ID, SWEEP_MS, type AttachmentsOptions } from './attachments.ts'
import { compose } from '../shared/attachment-block.ts'
import { PROTOCOL } from '../shared/ask-protocol.ts'
import { BridgeError } from './bridge-error.ts'
import { IMMUTABLE, etagOf, reply } from './compress.ts'
import { SseHub, frame } from './sse.ts'
import { registerChanges } from './changes-routes.ts'
import { registerGit } from './git-routes.ts'
import type { GitOptions } from './git.ts'
import { registerDocs, type DocRegistry } from './docs.ts'
import { registerNvim, vimOn, type NvimRoutes, type NvimRouteOptions } from './nvim-routes.ts'
import { search, parseKinds } from './search.ts'
import { WordCatalog } from './words.ts'
import { isSessionId, type SessionStore } from './store.ts'
import { themeCss } from '../shared/themes.ts'
import type { DraftChanged, DraftGetResult, DraftState, OpsInfo } from '../shared/prompt-protocol.ts'
import type { ChangeSummary, IngestBody, SessionIndex } from '../shared/model.ts'
import type { AgentPushBody } from '../shared/messages.ts'
import { registerAgents } from './agents-routes.ts'
import { createImageLookup, type LookupOptions } from './image-lookup.ts'

export const BLOB_LIMIT = 1_000_000

const here = path.dirname(fileURLToPath(import.meta.url))
/** dist/web next to the bundled dist/mdp.mjs, or ../../dist/web when run from src/daemon. */
export function defaultWebRoot(): string {
  for (const p of [path.join(here, 'web'), path.resolve(here, '../../dist/web')]) {
    if (fs.existsSync(path.join(p, 'conversation.html'))) return p
  }
  return path.join(here, 'web')
}

const MIME: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.map': 'application/json', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
}
const NO_COMPRESS = new Set(['.woff2', '.woff', '.png'])

/**
 * What the page's draft routes need from the prompt bridge. The production implementation is the
 * agents-bridge client (bridge-client.ts); the route tests use an in-memory fake. Every method that
 * can't reach the bridge rejects with BridgeError('unavailable'); a stale write rejects with
 * BridgeError('conflict', ..., {text, rev}). Sessions are addressed by id (the `session:<id>` alias).
 */
export interface PromptBackend {
  /** Is the viewer connected to the bridge right now? */
  connected(): boolean
  draftGet(session: string): Promise<DraftGetResult>
  draftPut(session: string, text: string, base: number, force?: boolean): Promise<DraftState>
  /** Send the given text, or the current draft when omitted; resolves with the cleared draft. */
  submit(session: string, text?: string): Promise<DraftState>
  steer(session: string, text?: string): Promise<DraftState>
  /** The last known ops of the session's agent (cached from the bridge), undefined when unknown or disconnected. */
  ops(session: string): OpsInfo | undefined
  /** Draft changes, already addressed to the sessions they concern. Returns the unsubscribe. */
  subscribe(fn: (e: PromptDraftEvent) => void): () => void
  /** The mod's push named the session's agent key (IngestBody.agent). True when that changed the mapping. */
  noteAgent?(session: string, agent: string): boolean
  /** Called when the connection to the bridge goes up or down. Returns the unsubscribe. */
  onState?(fn: (connected: boolean) => void): () => void
  /** Learn the session's agent and ops from the bridge if that has not happened on this connection (best effort). */
  warm?(session: string): Promise<void>
}
/** A `draft.changed` for one session's agent (the backend does the agent-to-session mapping, design D4). */
export interface PromptDraftEvent { session: string; data: DraftChanged }

const NO_OPS: OpsInfo = { read: null, fill: null, submit: null, steer: null }

export interface RouteOptions {
  store: SessionStore
  /** daemon.log: the page's draft and send requests, their result, and why one was refused; never a token or draft text */
  log?: (line: string) => void
  /** where conversation.html, document.html and assets/ live */
  webRoot?: string
  heartbeatMs?: number
  /** events kept per session for `since` catch-up; default 256 */
  ring?: number
  /** how often custom.css files are checked for changes while pages stream */
  styleMs?: number
  /** how often the edited Markdown files of sessions with open pages are checked for changes; default 400 */
  fileMs?: number
  /** git runner options (tests: a stub binary, short timeouts) */
  git?: GitOptions
  /** minimum ms between `worktree` hints per session (default 1000) */
  worktreeMs?: number
  /** the document registry file; default docs.json beside the run dir */
  docsFile?: string
  /** enables the draft and submit routes, the `draft` event and `prompt` on the index; none: no composer */
  prompt?: PromptBackend
  /** the usage ledger's file for a Claude config directory; default `<dir>/statusline-usage.json`, or `MDP_STATUS_LEDGER` (tests point it at a temp dir) */
  statusLedgerPath?: (configDir: string) => string
  /** the controls relay's timeout for a page's request; default 10 s (tests shorten it) */
  controlsTimeoutMs?: number
  /** the home directory the `~` form of the controls' cwd uses; default os.homedir() */
  controlsHome?: string
  /** attachment storage: the clock, the HEIC converter and the limits (tests); `sweepMs` how often retention runs, default 6 h */
  attachments?: AttachmentsOptions & { sweepMs?: number }
  /** Claude Code's projects directory, searched for the transcript of a session whose mod sent no path (terminal-prompt-images D2). Only
   * main.ts sets it: without it nothing outside a reported path is read, so tests never touch the real one */
  projectsDir?: string
  /** looking for terminal images: the retry delays and the reader (tests) */
  imageLookup?: LookupOptions
  /** the composer's nvim: its starter and the clock of its ends (tests) */
  nvim?: NvimRouteOptions
}
export interface Routes {
  hub: SseHub
  /** the file-document registry (docs.ts) */
  docs: DocRegistry
  /** announce that an edited file changed on disk */
  emitFile(session: string, path: string, content: string): void
  /** workspace path completion: the controls relay sets and clears a session's root (paths-routes.ts) */
  paths: PathRoutes
  /** the session controls registry (controls.ts) */
  controls: Controls
  /** attachment storage and its retention sweep (attachments.ts) */
  attachments: Attachments
  /** the composers' nvim processes (nvim-routes.ts) */
  nvim: NvimRoutes
  close(): void
}

const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'
const home = os.homedir()

export function customCssPath(options: Record<string, unknown> | undefined): string {
  const set = typeof options?.customCss === 'string' ? options.customCss.trim() : ''
  return set ? set.replace(/^~(?=\/)/, home) : path.join(home, '.claude', 'markdown-preview', 'custom.css')
}

async function readBody(req: http.IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const c of req) chunks.push(c as Buffer)
  return Buffer.concat(chunks)
}

const num = (s: string | null): number | undefined => (s !== null && /^\d+$/.test(s) ? Number(s) : undefined)

export function registerRoutes(d: Daemon, o: RouteOptions): Routes {
  const { store } = o
  const webRoot = o.webRoot ?? defaultWebRoot()

  // ---- asset version: a hash over the page files, sent on every SSE connect
  const assetsVersion = () => {
    const h = crypto.createHash('sha1')
    try {
      for (const f of ['conversation.html', 'document.html']) h.update(fs.readFileSync(path.join(webRoot, f)))
      for (const f of fs.readdirSync(path.join(webRoot, 'assets')).sort()) h.update(f)
    } catch {}
    return h.digest('hex').slice(0, 16)
  }

  d.health.sessionsRoot = store.root // `/health` tells the mod where the session directories (and attachments) are

  const hub = new SseHub({ heartbeatMs: o.heartbeatMs, ring: o.ring, version: assetsVersion, onOpen: () => d.sseClientOpened(), onClose: () => d.sseClientClosed() })

  // ---- ingest (socket): serialized per session so events leave in seq order
  const chains = new Map<string, Promise<unknown>>()
  const optionsSeen = new Map<string, string>()
  const pushed = new Set<string>() // sessions whose mod pushed since this daemon started (status.live)

  // `working` is derived, never stored: the newest turn is unsealed and the session's mod pushed since this daemon started.
  // `controls` is the controls registry's view (composer-controls): the mod's last report, or `available: false`.
  // `vim` tells the page that the session's options turn vim mode on.
  // `agents` is the counts of the session's agents table (subagent-view D5, D11), as served: running and waiting agents count as running.
  const withLive = async (id: string, idx: SessionIndex): Promise<SessionIndex> => {
    const last = idx.turns[idx.turns.length - 1]
    return { ...idx, ...(vimOn(idx.options) ? { vim: true as const } : {}), working: !!last && !last.sealed && pushed.has(id), controls: controls.view(id), agents: await store.agentCounts(id) }
  }
  const lastWorking = new Map<string, boolean>() // what pages were last told, to catch a flip the index signature misses
  const lastCounts = new Map<string, string>() // the agent counts pages were last told, for the same reason

  // `worktree` hint (change-review D9): at most one per interval per session, leading and trailing. Not buffered: a reconnect refetches anyway.
  const hintAt = new Map<string, { last: number; timer?: NodeJS.Timeout }>()
  const hintMs = o.worktreeMs ?? 1000
  function worktreeHint(id: string, seq: number) {
    const st = hintAt.get(id) ?? { last: -Infinity }
    hintAt.set(id, st)
    const fire = () => { st.last = Date.now(); st.timer = undefined; hub.broadcast(id, 'worktree', {}, seq) }
    if (st.timer) return
    const wait = st.last + hintMs - Date.now()
    if (wait <= 0) fire()
    else { st.timer = setTimeout(fire, wait); st.timer.unref?.() }
  }

  async function emitChanges(id: string, seq: number, ch: ChangeSummary) {
    const idx = await store.index(id)
    if (!idx) return
    const opts = JSON.stringify(idx.options)
    const styleChanged = optionsSeen.has(id) && optionsSeen.get(id) !== opts
    optionsSeen.set(id, opts)
    const live = await withLive(id, idx)
    const flipped = live.working !== (lastWorking.get(id) ?? false)
    lastWorking.set(id, !!live.working)
    const counts = JSON.stringify(live.agents)
    const countsMoved = counts !== (lastCounts.get(id) ?? JSON.stringify({ total: 0, running: 0 }))
    lastCounts.set(id, counts)
    if (ch.index || flipped || countsMoved) hub.emit(id, seq, 'index', live)
    for (const n of ch.turns) {
      const t = idx.turns[n - 1]
      if (t) hub.emit(id, seq, 'turn', { n, rev: t.rev })
    }
    if (ch.live) {
      const turn = await store.turn(id, ch.live.n)
      if (turn && !turn.sealed) hub.emit(id, seq, 'live', { n: turn.n, rev: turn.rev, fromItem: ch.live.fromItem, items: turn.items.slice(ch.live.fromItem) })
    }
    if (styleChanged) hub.emit(id, seq, 'style', {})
    if (ch.touched) worktreeHint(id, seq)
  }

  d.sock.post('/ingest', async ({ req, res }) => {
    let body: IngestBody
    try { body = JSON.parse((await readBody(req)).toString('utf8')) } catch { return send(res, 400, { status: 400, error: 'bad json' }) }
    d.touch()
    const id = body?.session
    if (!isSessionId(id)) return send(res, 400, { status: 400, error: 'bad session id' })
    const first = !store.isLive(id)
    pushed.add(id)
    if (typeof body.agent === 'string' && bridge?.noteAgent?.(id, body.agent) && hub.clients(id)) hub.broadcast(id, 'prompt', promptInfo(id)!)
    const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
      const r = await store.ingest(body)
      if (r.status === 200) await emitChanges(id, r.seq, r.changed)
      if (first) await livened(id)
      return r
    })
    chains.set(id, run.catch(() => {}))
    const r = await run
    send(res, r.status, r)
    if (r.status === 200) lookup.afterPush(id, r.changed) // never awaited: a push does not wait for a transcript
  })

  // The session's mod pushed for the first time since this daemon started: its agents stored as running, waiting or idle were served as
  // `unknown` until now, so pages are told their summaries again (subagent-view D5).
  async function livened(id: string) {
    if (!hub.clients(id)) return
    for (const a of await store.agents(id)) if (a.status === 'running' || a.status === 'waiting' || a.status === 'idle') hub.broadcast(id, 'agent', a)
  }

  // ---- agent ingest (socket, subagent-view D4): per-agent diffs on the agent's own seq; the session's seq and ring are untouched
  d.sock.post('/ingest/agent', async ({ req, res }) => {
    let body: AgentPushBody
    try { body = JSON.parse((await readBody(req)).toString('utf8')) } catch { return send(res, 400, { status: 400, error: 'bad json' }) }
    d.touch()
    const id = body?.session
    if (!isSessionId(id)) return send(res, 400, { status: 400, error: 'bad session id' })
    const first = !store.isLive(id)
    const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
      const r = await store.ingestAgent(body)
      if (r.result.status !== 200) return r
      pushed.add(id)
      if (first) await livened(id)
      // runs are pulled, summaries pushed: one `agent` event per push that changed the summary (broadcast, no `id:`, never in the ring; D7)
      if (r.summary && (r.summaryChanged || r.filesChanged)) hub.broadcast(id, 'agent', r.summary)
      if (r.filesChanged || r.countsChanged) {
        const idx = await store.index(id)
        if (idx) {
          const live = await withLive(id, idx)
          lastCounts.set(id, JSON.stringify(live.agents))
          hub.broadcast(id, 'index', live, idx.seq)
        }
      }
      if (r.touched) worktreeHint(id, (await store.index(id))?.seq ?? 0)
      return r
    })
    chains.set(id, run.catch(() => {}))
    const r = await run
    send(res, r.result.status, r.result)
  })

  // ---- pages
  const shell = (file: string) => async ({ req, res }: Ctx) => {
    let html: Buffer
    try { html = fs.readFileSync(path.join(webRoot, file)) } catch { return send(res, 503, 'page not built: run npm run build') }
    await reply(req, res, { type: MIME['.html']!, body: html, cache: 'no-cache', etag: etagOf(html) })
  }
  d.tcp.get(new RegExp(`^/s/${SID}$`), shell('conversation.html'))
  d.tcp.get(/^\/f\/[0-9a-f]{8,64}$/, shell('document.html'))

  const assetRoot = path.join(webRoot, 'assets')
  d.tcp.get(/^\/assets\/(.+)$/, async ({ req, res, match }) => {
    let rel: string
    try { rel = decodeURIComponent(match![1]!) } catch { return send(res, 400, 'bad request') }
    const file = path.resolve(assetRoot, rel)
    if (rel.includes('\0') || !file.startsWith(assetRoot + path.sep)) return send(res, 404, 'not found')
    let data: Buffer
    try { data = fs.readFileSync(file) } catch { return send(res, 404, 'not found') }
    const ext = path.extname(file).toLowerCase()
    await reply(req, res, { type: MIME[ext] ?? 'application/octet-stream', body: data, cache: IMMUTABLE, compress: !NO_COMPRESS.has(ext) })
  })

  // ---- prompt bridge: the page's side (design D3)
  const bridge = o.prompt
  const promptInfo = (id: string): SessionIndex['prompt'] | undefined => {
    if (!bridge) return undefined
    const ops = bridge.connected() ? bridge.ops(id) : undefined
    return ops ? { reachable: Object.values(ops).some(Boolean), ops } : { reachable: false, ops: NO_OPS }
  }
  if (bridge) {
    const off = bridge.subscribe(e => {
      const dc = e.data
      hub.broadcast(e.session, 'draft', { text: dc.text, rev: dc.rev, ops: dc.ops, ...(dc.by ? { changedBy: dc.by } : {}) })
    })
    // the connection went down: every open page hides its composer; it came back: every open page gets the draft and ops again
    const offState = bridge.onState?.(connected => {
      for (const id of hub.sessionsWithClients()) {
        if (!connected) { hub.broadcast(id, 'prompt', { reachable: false, ops: NO_OPS }); continue }
        bridge.draftGet(id).then(r => hub.broadcast(id, 'draft', { text: r.text, rev: r.rev, ops: r.ops }), () => {})
      }
    })
    void d.closed.then(() => { off(); offState?.() })
  }

  // bridge error code -> page status (design D3)
  const HTTP_OF: Record<string, number> = { conflict: 409, bad_request: 400, unsupported: 400, not_applied: 422, unavailable: 503, expired: 503, no_driver: 503, unauthorized: 503, version: 503 }
  const plog = (line: string) => { try { o.log?.(line) } catch { /* a log must not break a route */ } }
  /** one line per page draft/send request: what, for which session, the outcome and the time; no text */
  const timed = async (what: string, session: string, res: http.ServerResponse, run: () => Promise<unknown>) => {
    const t0 = Date.now()
    try {
      const out = await run() as { rev?: number } | undefined
      plog(`page ${what} session=${session}: ok${typeof out?.rev === 'number' ? ` rev=${out.rev}` : ''} in ${Date.now() - t0} ms`)
      send(res, 200, out)
    } catch (e) {
      const code = e instanceof BridgeError ? e.code : 'internal'
      plog(`page ${what} session=${session}: ${HTTP_OF[code] ?? 500} ${code}${e instanceof Error ? `: ${e.message}` : ''} in ${Date.now() - t0} ms`)
      bridgeFail(res, e)
    }
  }
  const bridgeFail = (res: http.ServerResponse, e: unknown) => {
    if (!(e instanceof BridgeError)) throw e
    const data = e.data as Record<string, unknown> | undefined
    send(res, HTTP_OF[e.code] ?? 500, { error: e.code, message: e.message, ...(e.code === 'conflict' ? { text: data?.text, rev: data?.rev } : data ? { data } : {}) })
  }
  /**
   * The checks for the page's draft routes: the cookie (the `?k=` token is not enough), the
   * `X-MDP: 1` header, and for writes an Origin equal to the address the page was reached on
   * (the Host check already limited that to 127.0.0.1 / localhost on our port).
   * A proxy (mobile-viewer D7) passes with the Bearer token instead, with no header or Origin: the server
   * already refused a Bearer request that carries an Origin, so only a non-browser caller gets here.
   */
  const guard = ({ req, res }: Ctx, write: boolean): boolean => {
    const refuse = (status: number, why: string) => { plog(`page ${req.method} ${req.url?.split('?')[0]}: ${status} ${why}`); send(res, status, { error: status === 401 ? 'unauthorized' : why }); return false }
    if (hasBearer(req, d.token)) return req.headers.origin === undefined || refuse(403, 'bearer with origin')
    if (!hasCookie(req, d.token, d.port)) return refuse(401, cookieTrouble(req, d.token, d.port))
    if (req.headers['x-mdp'] !== '1') return refuse(403, 'missing X-MDP header')
    if (write && req.headers.origin !== `http://${req.headers.host}`) return refuse(403, `bad origin ${String(req.headers.origin)}`)
    return true
  }
  const jsonBody = async (ctx: Ctx): Promise<Record<string, unknown> | undefined> => {
    const chunks: Buffer[] = []
    let n = 0
    for await (const c of ctx.req) { n += (c as Buffer).length; if (n > 2_000_000) break; chunks.push(c as Buffer) }
    try {
      const v = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      if (v && typeof v === 'object' && !Array.isArray(v) && n <= 2_000_000) return v
    } catch {}
    send(ctx.res, 400, { error: 'bad_request', message: 'bad json' })
    return undefined
  }

  const asks = registerAsks(d, { hub, store, guard, jsonBody, log: plog, heartbeatMs: o.heartbeatMs })
  const queue = registerQueue(d, { hub, store, jsonBody, log: plog })
  const status = registerStatus(d, { hub, store, jsonBody, log: plog, ledgerPath: o.statusLedgerPath })
  const paths = registerPaths(d, { store, guard })
  const controls = registerControls(d, { hub, store, guard, jsonBody, log: plog, paths, timeoutMs: o.controlsTimeoutMs, home: o.controlsHome,
    onStreamClosed: s => nvim.sessionLost(s, () => controls.available(s)) })
  const nvim: NvimRoutes = registerNvim(d, {
    store, guard, log: plog, ...o.nvim, cwdOf: s => controls.state(s)?.cwd,
    draftPut: bridge && ((s, text, base, force) => bridge.draftPut(s, text, base, force)),
  })

  // ---- the word catalogue (composer-sources D2, D3): protected as the draft is; the words are never logged
  const words = new WordCatalog(store)
  d.tcp.get(new RegExp(`^/api/s/${SID}/words$`), async ctx => {
    if (!guard(ctx, false)) return
    const body = await words.get(ctx.match![1]!)
    if (!body) return send(ctx.res, 404, 'not found')
    await reply(ctx.req, ctx.res, { type: 'application/json', body: JSON.stringify(body), cache: 'no-cache', etag: `"${body.rev}"` })
  })

  // ---- attachments (prompt-attachments D4, D7): one raw file per upload; the retention sweep runs at start and every 6 h
  const attachments = new Attachments(store, o.attachments)
  const sweep = () => attachments.sweep().catch(e => plog(`attachments sweep failed: ${e instanceof Error ? e.message : String(e)}`))
  void sweep()
  const sweepTimer = setInterval(sweep, o.attachments?.sweepMs ?? SWEEP_MS)
  sweepTimer.unref() // never keeps the daemon alive

  // ---- terminal images (terminal-prompt-images D6, D8): found in the background; applying and telling pages share the session's chain,
  // so their events never interleave with a push's out of seq order
  const lookup = createImageLookup({
    ...o.imageLookup, store, attachments, projectsDir: o.projectsDir, log: plog,
    apply(id, updates) {
      const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
        const r = await store.setImages(id, updates)
        if (r) await emitChanges(id, r.seq, { index: true, turns: r.turns })
      })
      chains.set(id, run.catch(() => {}))
      return run
    },
  })

  d.tcp.post(new RegExp(`^/api/s/${SID}/attachments$`), async ctx => {
    if (!guard(ctx, true)) return
    const id = ctx.match![1]!
    const t0 = Date.now()
    try {
      const r = await attachments.put(id, ctx.url.searchParams.get('name') ?? 'file', ctx.req)
      plog(`page attachment.upload session=${id}: 201 kind=${r.kind} size=${r.size} in ${Date.now() - t0} ms`) // never the name
      send(ctx.res, 201, r)
    } catch (e) {
      if (!(e instanceof AttachmentError)) throw e
      plog(`page attachment.upload session=${id}: ${e.status} ${e.code}${e.reason ? ` ${e.reason}` : ''} in ${Date.now() - t0} ms`)
      send(ctx.res, e.status, e.body())
    }
  })
  d.tcp.get(new RegExp(`^/api/s/${SID}/attachments/([0-9a-f]{32})$`), async ({ req, res, match }) => {
    const id = match![1]!
    const got = await attachments.get(id, match![2]!)
    if (!got) return send(res, 404, { error: 'not_found', message: 'That attachment is not stored (it may have been removed).' })
    const { entry, file } = got
    let body: Buffer
    try { body = await fs.promises.readFile(file) } catch { return send(res, 404, { error: 'not_found', message: 'That attachment is not stored (it may have been removed).' }) }
    // never an HTML or SVG type; images inline, everything else a download or plain text (D7)
    const image = entry.kind === 'image'
    await reply(req, res, {
      type: image ? entry.mediaType : entry.kind === 'pdf' ? 'application/pdf' : 'text/plain; charset=utf-8',
      body, compress: false,
      cache: 'private, max-age=31536000, immutable',
      headers: {
        'x-content-type-options': 'nosniff',
        'content-security-policy': "default-src 'none'; sandbox",
        'content-disposition': image ? 'inline' : `attachment; filename*=UTF-8''${encodeURIComponent(entry.name).replace(/['()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
      },
    })
  })

  if (bridge) {
    d.tcp.get(new RegExp(`^/api/s/${SID}/draft$`), async ctx => {
      if (!guard(ctx, false)) return
      const id = ctx.match![1]!
      await timed('draft.get', id, ctx.res, () => bridge.draftGet(id))
    })
    d.tcp.post(new RegExp(`^/api/s/${SID}/draft$`), async ctx => {
      if (!guard(ctx, true)) return
      const b = await jsonBody(ctx)
      if (!b) return
      if (typeof b.text !== 'string' || !Number.isInteger(b.base)) return send(ctx.res, 400, { error: 'bad_request', message: 'text and base are required' })
      const id = ctx.match![1]!, text = b.text
      await timed(`draft.put base=${b.base}${b.force === true ? ' force' : ''} len=${text.length}`, id, ctx.res, () => bridge.draftPut(id, text, b.base as number, b.force === true))
    })
    d.tcp.post(new RegExp(`^/api/s/${SID}/submit$`), async ctx => {
      if (!guard(ctx, true)) return
      const b = await jsonBody(ctx)
      if (!b) return
      const mode = b.mode ?? 'submit'
      if ((mode !== 'submit' && mode !== 'steer') || (b.text !== undefined && typeof b.text !== 'string')) return send(ctx.res, 400, { error: 'bad_request', message: 'mode must be submit or steer; text a string' })
      const id = ctx.match![1]!, text = b.text as string | undefined
      // attachments (D8): up to 10 ids of this session; the daemon appends the block and sends the composed text
      let ids: string[] = []
      if (b.attachments !== undefined) {
        if (!Array.isArray(b.attachments) || b.attachments.some(x => typeof x !== 'string' || !ATTACHMENT_ID.test(x))) {
          return send(ctx.res, 400, { error: 'bad_request', message: 'attachments must be an array of attachment ids', reason: 'bad_attachments' })
        }
        ids = [...new Set(b.attachments as string[])]
        if (b.attachments.length > attachments.limits.perSend) {
          return send(ctx.res, 400, { error: 'bad_request', message: `A message can carry at most ${attachments.limits.perSend} attachments.`, reason: 'too_many_attachments' })
        }
      }
      let items: Awaited<ReturnType<Attachments['resolve']>> = []
      if (ids.length) {
        try { items = await attachments.resolve(id, ids) } catch (e) {
          if (!(e instanceof AttachmentError)) throw e
          plog(`page ${mode} session=${id}: ${e.status} ${e.code} ${e.reason ?? ''}`.trimEnd())
          return send(ctx.res, e.status, e.body())
        }
      }
      // with attachments the typed text is the text given, or the draft when `text` is absent
      let typed = text
      if (items.length && typed === undefined) {
        try { typed = (await bridge.draftGet(id)).text } catch (e) { return bridgeFail(ctx.res, e) }
      }
      // a slash command cannot take attachments: the block would become the command's arguments
      if (items.length && typed!.trimStart().startsWith('/')) {
        plog(`page ${mode} session=${id}: 400 bad_request command_with_attachments`)
        return send(ctx.res, 400, { error: 'bad_request', message: 'Commands can\'t take attachments.', reason: 'command_with_attachments' })
      }
      const label = `${mode}${text === undefined ? '' : ` len=${text.length}`}${items.length ? ` attachments=${items.length}` : ''}`
      await timed(label, id, ctx.res, async () => {
        // no attachments: exactly the text (or the draft, when omitted) as before. With them: the typed text followed by the block.
        const send_ = items.length ? compose(typed!, items) : text
        const out = await (mode === 'steer' ? bridge.steer(id, send_) : bridge.submit(id, send_))
        if (items.length) await attachments.markSent(id, items.map(i => i.id)).catch(e => plog(`attachments markSent failed: ${e instanceof Error ? e.message : String(e)}`))
        return out
      })
    })
  }

  // ---- API
  const notFound = (res: http.ServerResponse) => send(res, 404, 'not found')

  d.tcp.get(new RegExp(`^/api/s/${SID}/index$`), async ({ req, res, match }) => {
    const idx = await store.index(match![1]!)
    if (!idx) return notFound(res)
    await bridge?.warm?.(match![1]!)
    const prompt = promptInfo(match![1]!)
    const open = asks.open(match![1]!)
    const queued = queue.pending(match![1]!)
    // the bridge state, the asks and the queued sends change without a push, so they are part of the validator
    const served = await withLive(match![1]!, idx)
    const ctl = served.controls?.available ? [true, served.controls.state?.rev ?? 0, served.controls.epoch ?? 0] : undefined
    const st = await status.view(match![1]!) // the status changes without a push too (session-status D5)
    // the agent counts change without a push of the session too (an agent push moves its own seq, not the session's)
    const ag = served.agents && (served.agents.total || served.agents.running) ? [served.agents.total, served.agents.running] : undefined
    const extra = prompt || open.length || queued.length || served.working || ctl || st || ag ? JSON.stringify([prompt, open.map(a => [a.id, a.state]), queued.map(q => q.id), served.working, ctl, st?.hash, ag]) : ''
    const tag = extra ? `${idx.seq}.${crypto.createHash('sha1').update(extra).digest('hex').slice(0, 8)}` : String(idx.seq)
    await reply(req, res, { type: 'application/json', body: JSON.stringify({ ...served, ...(prompt ? { prompt } : {}), asks: open, queued, ...(st ? { status: st.status } : {}), protocol: PROTOCOL }), cache: 'no-cache', etag: `"${tag}"` })
    lookup.open(match![1]!) // conversations recorded without their images get them now, after the answer (terminal-prompt-images D6)
  })

  // Is the session known to the daemon, and live? There is no session-end signal, so "live" is: its mod pushed since this
  // daemon started, it has an open ask, or the bridge reaches its agent. A quiet session from before a restart reads as not live
  // until its next push.
  d.tcp.get(new RegExp(`^/api/s/${SID}/status$`), async ({ res, match }) => {
    const id = match![1]!
    const idx = await store.index(id)
    const live = !!idx && (pushed.has(id) || asks.hasOpen(id) || (promptInfo(id)?.reachable ?? false))
    send(res, 200, { known: !!idx, live, title: idx?.title ?? null })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/t/(\\d+)$`), async ({ req, res, url, match }) => {
    const id = match![1]!, n = Number(match![2])
    const revParam = url.searchParams.get('rev')
    const rev = num(revParam)
    if (revParam !== null && rev === undefined) return send(res, 400, 'bad rev')
    const t = await store.turn(id, n, rev)
    if (!t) return notFound(res)
    const body = JSON.stringify(t)
    if (!t.sealed) return reply(req, res, { type: 'application/json', body, cache: 'no-store' })
    // a sealed turn at an explicit rev never changes; without one the current rev is served, revalidated
    await reply(req, res, { type: 'application/json', body, cache: rev === undefined ? 'no-cache' : IMMUTABLE, etag: `"${t.rev}"` })
  })

  registerChanges(d, { store })
  registerAgents(d, { store })
  registerGit(d, { store, rootOf: paths.rootOf, git: o.git })

  d.tcp.get(new RegExp(`^/api/s/${SID}/blob/([0-9a-f]{40})$`), async ({ req, res, url, match }) => {
    const blob = await store.blob(match![1]!, match![2]!)
    if (!blob) return notFound(res)
    const full = url.searchParams.get('full') === '1'
    const headers: Record<string, string> = {}
    let body = blob
    if (!full && blob.length > BLOB_LIMIT) {
      let end = BLOB_LIMIT
      while (end > 0 && (blob[end]! & 0xc0) === 0x80) end-- // do not cut a UTF-8 character
      body = blob.subarray(0, end)
      headers['x-mdp-truncated'] = String(blob.length)
    }
    await reply(req, res, { type: 'text/plain; charset=utf-8', body, cache: IMMUTABLE, headers })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/file$`), async ({ req, res, url, match }) => {
    const p = url.searchParams.get('path')
    const text = p ? await store.readEditedMarkdown(match![1]!, p) : undefined
    if (text === undefined) return notFound(res)
    await reply(req, res, { type: 'text/markdown; charset=utf-8', body: text, cache: 'no-cache', etag: etagOf(text) })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/search$`), async ({ req, res, url, match }) => {
    const r = await search(store, match![1]!, url.searchParams.get('q') ?? '', parseKinds(url.searchParams.get('in')))
    if (!r) return notFound(res)
    await reply(req, res, { type: 'application/json', body: JSON.stringify(r), cache: 'no-store' })
  })

  const optionsOf = async (id: string) => (await store.index(id))?.options ?? {}
  d.tcp.get(new RegExp(`^/s/${SID}/theme\\.css$`), async ({ req, res, match }) => {
    const css = themeCss(await optionsOf(match![1]!) as any)
    await reply(req, res, { type: MIME['.css']!, body: css, cache: 'no-cache', etag: etagOf(css) })
  })
  d.tcp.get(new RegExp(`^/s/${SID}/custom\\.css$`), async ({ req, res, match }) => {
    const p = customCssPath(await optionsOf(match![1]!))
    let css = ''
    try { css = await fs.promises.readFile(p, 'utf8') } catch {}
    await reply(req, res, { type: MIME['.css']!, body: css, cache: 'no-cache', etag: etagOf(css) })
  })

  // ---- SSE
  d.tcp.get(new RegExp(`^/api/s/${SID}/events$`), async ({ req, res, url, match }) => {
    const id = match![1]!
    const idx = await store.index(id)
    if (!idx) return notFound(res)
    const since = num(url.searchParams.get('since')) ?? num((req.headers['last-event-id'] as string | undefined) ?? null)
    // `agents` goes out on every connect, right after `version` and before anything replayed (subagent-view D7)
    nvim.stream(id, url.searchParams.get('page'), res)
    const head = async () => frame('agents', (await store.agentList(id)) ?? { agents: [] })
    await hub.subscribe(id, since, idx.seq, req, res, async s => {
      const cur = (await store.index(id)) as SessionIndex
      const out = [frame('index', await withLive(id, cur), cur.seq)]
      const st = await status.view(id)
      if (st) out.push(frame('status', st.status, cur.seq))
      for (const t of cur.turns) {
        if (t.sealed && t.rev > s) out.push(frame('turn', { n: t.n, rev: t.rev }, cur.seq))
        else if (!t.sealed) {
          const live = await store.turn(id, t.n)
          if (live) out.push(frame('live', { n: live.n, rev: live.rev, fromItem: 0, items: live.items }, cur.seq))
        }
      }
      return out
    }, head)
  })

  // ---- file documents (docs.ts)
  const docs = registerDocs(d, {
    hub, mime: MIME, customCssPath,
    docsFile: o.docsFile ?? path.join(path.dirname(d.runDir), 'docs.json'),
    async latestOptions() {
      let best: { t: number; id: string } | undefined
      for (const id of await store.list()) {
        const t = await fs.promises.stat(store.dir(id)).then(s => s.mtimeMs, () => 0)
        if (!best || t > best.t) best = { t, id }
      }
      return best ? await optionsOf(best.id) : {}
    },
  })

  // custom.css edits: poll while pages stream
  const mtimes = new Map<string, number>()
  const timer = setInterval(async () => {
    for (const id of hub.sessionsWithClients()) {
      const p = customCssPath(await optionsOf(id))
      const m = await fs.promises.stat(p).then(s => s.mtimeMs, () => 0)
      const key = `${id}\0${p}`
      if (mtimes.has(key) && mtimes.get(key) !== m) hub.broadcast(id, 'style', {})
      mtimes.set(key, m)
    }
  }, o.styleMs ?? 2000)
  timer.unref()

  // edited Markdown files: poll their size and mtime while pages stream, and announce changes with a `file` event
  // (polling rather than fs.watch: editors replace files, and the set of paths grows as Claude edits more)
  const fstat = new Map<string, string>()
  let polling = false
  const fileTimer = setInterval(async () => {
    if (polling) return
    polling = true
    try {
      for (const id of hub.sessionsWithClients()) {
        const files = (await store.files(id)).filter(f => f.isMarkdown).slice(0, 200)
        await Promise.all(files.map(async f => {
          const key = `${id}\0${f.path}`
          const st = await fs.promises.stat(f.path).then(s => `${s.mtimeMs}:${s.size}`, () => '')
          const had = fstat.get(key)
          fstat.set(key, st)
          if (had === undefined || had === st || !st) return
          const text = await store.readEditedMarkdown(id, f.path)
          if (text !== undefined) hub.broadcast(id, 'file', { path: f.path, hash: crypto.createHash('sha1').update(text).digest('hex') })
        }))
      }
    } catch {} finally { polling = false }
  }, o.fileMs ?? 400)
  fileTimer.unref()

  return {
    paths,
    controls,
    attachments,
    nvim,
    hub,
    docs,
    emitFile(session, p, content) {
      const hash = crypto.createHash('sha1').update(content).digest('hex')
      hub.broadcast(session, 'file', { path: p, hash })
    },
    close() { lookup.close(); for (const h of hintAt.values()) clearTimeout(h.timer); clearInterval(timer); clearInterval(fileTimer); clearInterval(sweepTimer); docs.close(); hub.close(); void nvim.close() },
  }
}
