// All daemon routes (design D5, D11, D14): ingest on the socket router, pages and API on the TCP router.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import type http from 'node:http'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import { IMMUTABLE, etagOf, reply } from './compress.ts'
import { SseHub, frame } from './sse.ts'
import { registerDocs, type DocRegistry } from './docs.ts'
import { search, parseKinds } from './search.ts'
import { isSessionId, type SessionStore } from './store.ts'
import { themeCss } from '../shared/themes.ts'
import type { ChangeSummary, IngestBody, SessionIndex } from '../shared/model.ts'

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

export interface RouteOptions {
  store: SessionStore
  /** where conversation.html, document.html and assets/ live */
  webRoot?: string
  heartbeatMs?: number
  /** events kept per session for `since` catch-up; default 256 */
  ring?: number
  /** how often custom.css files are checked for changes while pages stream */
  styleMs?: number
  /** how often the edited Markdown files of sessions with open pages are checked for changes; default 400 */
  fileMs?: number
  /** the document registry file; default docs.json beside the run dir */
  docsFile?: string
}
export interface Routes {
  hub: SseHub
  /** the file-document registry (docs.ts) */
  docs: DocRegistry
  /** announce that an edited file changed on disk */
  emitFile(session: string, path: string, content: string): void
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

  const hub = new SseHub({ heartbeatMs: o.heartbeatMs, ring: o.ring, version: assetsVersion, onOpen: () => d.sseClientOpened(), onClose: () => d.sseClientClosed() })

  // ---- ingest (socket): serialized per session so events leave in seq order
  const chains = new Map<string, Promise<unknown>>()
  const optionsSeen = new Map<string, string>()

  async function emitChanges(id: string, seq: number, ch: ChangeSummary) {
    const idx = await store.index(id)
    if (!idx) return
    const opts = JSON.stringify(idx.options)
    const styleChanged = optionsSeen.has(id) && optionsSeen.get(id) !== opts
    optionsSeen.set(id, opts)
    if (ch.index) hub.emit(id, seq, 'index', idx)
    for (const n of ch.turns) {
      const t = idx.turns[n - 1]
      if (t) hub.emit(id, seq, 'turn', { n, rev: t.rev })
    }
    if (ch.live) {
      const turn = await store.turn(id, ch.live.n)
      if (turn && !turn.sealed) hub.emit(id, seq, 'live', { n: turn.n, rev: turn.rev, fromItem: ch.live.fromItem, items: turn.items.slice(ch.live.fromItem) })
    }
    if (styleChanged) hub.emit(id, seq, 'style', {})
  }

  d.sock.post('/ingest', async ({ req, res }) => {
    let body: IngestBody
    try { body = JSON.parse((await readBody(req)).toString('utf8')) } catch { return send(res, 400, { status: 400, error: 'bad json' }) }
    d.touch()
    const id = body?.session
    if (!isSessionId(id)) return send(res, 400, { status: 400, error: 'bad session id' })
    const run = (chains.get(id) ?? Promise.resolve()).then(async () => {
      const r = await store.ingest(body)
      if (r.status === 200) await emitChanges(id, r.seq, r.changed)
      return r
    })
    chains.set(id, run.catch(() => {}))
    const r = await run
    send(res, r.status, r)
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

  // ---- API
  const notFound = (res: http.ServerResponse) => send(res, 404, 'not found')

  d.tcp.get(new RegExp(`^/api/s/${SID}/index$`), async ({ req, res, match }) => {
    const idx = await store.index(match![1]!)
    if (!idx) return notFound(res)
    await reply(req, res, { type: 'application/json', body: JSON.stringify(idx), cache: 'no-cache', etag: `"${idx.seq}"` })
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
    await hub.subscribe(id, since, idx.seq, req, res, async s => {
      const cur = (await store.index(id)) as SessionIndex
      const out = [frame('index', cur, cur.seq)]
      for (const t of cur.turns) {
        if (t.sealed && t.rev > s) out.push(frame('turn', { n: t.n, rev: t.rev }, cur.seq))
        else if (!t.sealed) {
          const live = await store.turn(id, t.n)
          if (live) out.push(frame('live', { n: live.n, rev: live.rev, fromItem: 0, items: live.items }, cur.seq))
        }
      }
      return out
    })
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
    hub,
    docs,
    emitFile(session, p, content) {
      const hash = crypto.createHash('sha1').update(content).digest('hex')
      hub.broadcast(session, 'file', { path: p, hash })
    },
    close() { clearInterval(timer); clearInterval(fileTimer); docs.close(); hub.close() },
  }
}
