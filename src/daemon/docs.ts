// File documents (design D13): `mdp <file>` registers a document on the socket, pages read it over TCP.
//
//   POST /doc (socket)        {path} | {snapshot: {name, md}}  ->  {hash}
//   GET  /f/<hash>            the page shell (routes.ts)
//   GET  /api/f/<hash>        {path, name, md, gone, snapshot} with an ETag
//   GET  /api/f/<hash>/events SSE: `version`, then `doc` {hash} on change and `gone` {hash} on removal
//   GET  /api/f/<hash>/rel/<path>   a file beside the document, only below its directory
//   GET  /f/<hash>/{theme,custom}.css   the look (theme of the newest session's options, ?theme= overrides)
//
// The registry is persisted (docs.json, snapshots as files beside it) so links survive restarts. The
// document's directory is watched with fs.watch (editors replace files) only while an SSE page is open.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import type http from 'node:http'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import { etagOf, reply } from './compress.ts'
import type { SseHub } from './sse.ts'
import { themeCss } from '../shared/themes.ts'

export const DOC_ID = '[0-9a-f]{16}'
const DEBOUNCE_MS = 50
const POLL_MS = 2000
const SNAPSHOT_MAX = 20_000_000

interface Entry { hash: string; path?: string; name: string }
export interface DocState { path: string; name: string; md: string; gone: boolean; snapshot: boolean }

export const hashOfPath = (abs: string) => crypto.createHash('sha1').update(abs).digest('hex').slice(0, 16)

interface Live {
  watcher?: fs.FSWatcher
  poll?: NodeJS.Timeout
  timer?: NodeJS.Timeout
  subs: number
}

export class DocRegistry {
  private entries = new Map<string, Entry>()
  private last = new Map<string, { md: string; gone: boolean }>()
  private live = new Map<string, Live>()
  readonly file: string
  private snapDir: string

  private onChange: (hash: string, kind: 'doc' | 'gone') => void

  constructor(file: string, onChange: (hash: string, kind: 'doc' | 'gone') => void) {
    this.onChange = onChange
    this.file = file
    this.snapDir = path.join(path.dirname(file), 'snapshots')
    try {
      for (const e of JSON.parse(fs.readFileSync(file, 'utf8')) as Entry[]) {
        if (e && /^[0-9a-f]{16}$/.test(e.hash) && typeof e.name === 'string') this.entries.set(e.hash, e)
      }
    } catch { /* none yet */ }
  }

  private persist() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true })
    const tmp = `${this.file}.${process.pid}.tmp`
    fs.writeFileSync(tmp, JSON.stringify([...this.entries.values()]))
    fs.renameSync(tmp, this.file)
  }

  register(input: { path?: unknown; snapshot?: unknown }): { hash: string } | { error: string; status: number } {
    if (typeof input.path === 'string') {
      const p = input.path
      if (!path.isAbsolute(p)) return { status: 400, error: 'path must be absolute' }
      let st: fs.Stats
      try { st = fs.statSync(p) } catch { return { status: 404, error: `no file ${p}` } }
      if (!st.isFile()) return { status: 400, error: 'not a file' }
      const hash = hashOfPath(p)
      if (!this.entries.has(hash)) { this.entries.set(hash, { hash, path: p, name: path.basename(p) }); this.persist() }
      return { hash }
    }
    const s = input.snapshot as { name?: unknown; md?: unknown } | undefined
    if (s && typeof s.md === 'string') {
      if (s.md.length > SNAPSHOT_MAX) return { status: 413, error: 'too large' }
      const name = typeof s.name === 'string' && s.name ? path.basename(s.name) : 'stdin.md'
      const hash = crypto.createHash('sha1').update(name).update('\0').update(s.md).digest('hex').slice(0, 16)
      if (!this.entries.has(hash)) {
        fs.mkdirSync(this.snapDir, { recursive: true })
        fs.writeFileSync(path.join(this.snapDir, `${hash}.md`), s.md)
        this.entries.set(hash, { hash, name })
        this.persist()
      }
      return { hash }
    }
    return { status: 400, error: 'need {path} or {snapshot:{name,md}}' }
  }

  has(hash: string) { return this.entries.has(hash) }
  entry(hash: string) { return this.entries.get(hash) }

  private readNow(e: Entry): { md: string; gone: boolean } {
    if (!e.path) {
      try { return { md: fs.readFileSync(path.join(this.snapDir, `${e.hash}.md`), 'utf8'), gone: false } } catch { return { md: '', gone: true } }
    }
    try {
      const st = fs.statSync(e.path)
      if (!st.isFile()) throw new Error('not a file')
      return { md: fs.readFileSync(e.path, 'utf8'), gone: false }
    } catch {
      return { md: this.last.get(e.hash)?.md ?? '', gone: true }
    }
  }

  /** Current state; reading keeps the last content for the gone state. */
  state(hash: string): DocState | undefined {
    const e = this.entries.get(hash)
    if (!e) return undefined
    const r = this.readNow(e)
    this.last.set(hash, r.gone ? { md: r.md, gone: true } : r)
    return { path: e.path ?? '', name: e.name, md: r.md, gone: r.gone, snapshot: !e.path }
  }

  /** Directory (real path) that relative files must stay below, or undefined for snapshots. */
  baseDir(hash: string): string | undefined {
    const p = this.entries.get(hash)?.path
    if (!p) return undefined
    try { return fs.realpathSync(path.dirname(p)) } catch { return undefined }
  }

  watching(hash: string): boolean { return !!this.live.get(hash)?.watcher || !!this.live.get(hash)?.poll }

  /** A page started streaming this document; returns the function to call when it leaves. */
  subscribe(hash: string): () => void {
    const e = this.entries.get(hash)!
    let l = this.live.get(hash)
    if (!l) this.live.set(hash, l = { subs: 0 })
    l.subs++
    if (e.path && !l.watcher && !l.poll) this.startWatch(e, l)
    let done = false
    return () => {
      if (done) return
      done = true
      if (--l!.subs > 0) return
      this.stopWatch(l!)
      this.live.delete(hash)
    }
  }

  private startWatch(e: Entry, l: Live) {
    const file = e.path!
    const base = path.basename(file)
    // establish what "unchanged" means, so only real changes emit
    if (!this.last.has(e.hash)) this.state(e.hash)
    const check = () => {
      const prev = this.last.get(e.hash)
      const r = this.readNow(e)
      if (r.gone) {
        if (!prev?.gone) { this.last.set(e.hash, { md: r.md, gone: true }); this.onChange(e.hash, 'gone') }
        return
      }
      this.last.set(e.hash, r)
      if (!prev || prev.gone || prev.md !== r.md) this.onChange(e.hash, 'doc')
    }
    const schedule = () => { clearTimeout(l.timer); l.timer = setTimeout(check, DEBOUNCE_MS) }
    try {
      // the directory, not the file: editors often replace the file instead of writing into it
      l.watcher = fs.watch(path.dirname(file), (_ev, name) => { if (!name || name === base) schedule() })
      l.watcher.on('error', () => {})
    } catch { /* directory gone: the poll still notices it coming back */ }
    // and poll, for folders whose events do not arrive (network drives)
    l.poll = setInterval(check, POLL_MS)
    l.poll.unref()
  }

  private stopWatch(l: Live) {
    l.watcher?.close(); l.watcher = undefined
    clearInterval(l.poll); l.poll = undefined
    clearTimeout(l.timer)
  }

  close() { for (const l of this.live.values()) this.stopWatch(l); this.live.clear() }
}

const MIME: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.bmp': 'image/bmp', '.pdf': 'application/pdf', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mov': 'video/quicktime', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.json': 'application/json', '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.markdown': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
}
const COMPRESSIBLE = new Set(['.svg', '.json', '.csv', '.md', '.markdown', '.txt', '.html', '.css', '.js'])

async function readBody(req: http.IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const c of req) chunks.push(c as Buffer)
  return Buffer.concat(chunks)
}

export interface DocsOptions {
  hub: SseHub
  docsFile: string
  /** options of the newest session, for the look of document pages */
  latestOptions(): Promise<Record<string, unknown>>
  customCssPath(options: Record<string, unknown>): string
  mime: Record<string, string>
}

export function registerDocs(d: Daemon, o: DocsOptions): DocRegistry {
  const key = (hash: string) => `f:${hash}`
  let seq = 0
  const reg = new DocRegistry(o.docsFile, (hash, kind) => o.hub.broadcast(key(hash), kind, { hash }, ++seq))
  const notFound = (res: http.ServerResponse) => send(res, 404, 'not found')

  d.sock.post('/doc', async ({ req, res }) => {
    let body: any
    try { body = JSON.parse((await readBody(req)).toString('utf8')) } catch { return send(res, 400, { error: 'bad json' }) }
    d.touch()
    const r = reg.register(body ?? {})
    if ('error' in r) return send(res, r.status, { error: r.error })
    send(res, 200, r)
  })

  const withDoc = (fn: (c: Ctx, hash: string) => Promise<void> | void) => (c: Ctx) => {
    const hash = c.match![1]!
    if (!reg.has(hash)) return notFound(c.res)
    return fn(c, hash)
  }

  d.tcp.get(new RegExp(`^/api/f/(${DOC_ID})$`), withDoc(async ({ req, res }, hash) => {
    const s = reg.state(hash)!
    const body = JSON.stringify(s)
    await reply(req, res, { type: 'application/json', body, cache: 'no-cache', etag: etagOf(body) })
  }))

  d.tcp.get(new RegExp(`^/api/f/(${DOC_ID})/events$`), withDoc(async ({ req, res }, hash) => {
    const unsub = reg.subscribe(hash)
    req.on('close', unsub)
    res.on('close', unsub)
    await o.hub.subscribe(key(hash), undefined, seq, req, res, async () => [])
  }))

  d.tcp.get(new RegExp(`^/api/f/(${DOC_ID})/rel/(.+)$`), withDoc(async ({ req, res, match }, hash) => {
    const base = reg.baseDir(hash)
    if (!base) return notFound(res)
    let rel: string
    try { rel = decodeURIComponent(match![2]!) } catch { return send(res, 400, 'bad request') }
    if (rel.includes('\0') || path.isAbsolute(rel) || rel.split(/[\\/]/).includes('..')) return notFound(res)
    let real: string
    try { real = fs.realpathSync(path.resolve(base, rel)) } catch { return notFound(res) }
    if (!real.startsWith(base + path.sep)) return notFound(res)
    let data: Buffer
    try {
      if (!fs.statSync(real).isFile()) return notFound(res)
      data = fs.readFileSync(real)
    } catch { return notFound(res) }
    const ext = path.extname(real).toLowerCase()
    await reply(req, res, {
      type: MIME[ext] ?? 'application/octet-stream', body: data, cache: 'no-cache', etag: etagOf(data), compress: COMPRESSIBLE.has(ext),
      // a document's neighbours are shown as images or downloaded, never run as pages of this origin
      headers: { 'content-security-policy': 'sandbox', 'x-content-type-options': 'nosniff' },
    })
  }))

  const themeOptions = async (url: URL) => {
    const opts = { ...(await o.latestOptions()) }
    const t = url.searchParams.get('theme')
    if (t) opts.theme = t
    return opts
  }
  d.tcp.get(new RegExp(`^/f/(${DOC_ID})/theme\\.css$`), withDoc(async ({ req, res, url }) => {
    const css = themeCss(await themeOptions(url) as any)
    await reply(req, res, { type: o.mime['.css']!, body: css, cache: 'no-cache', etag: etagOf(css) })
  }))
  d.tcp.get(new RegExp(`^/f/(${DOC_ID})/custom\\.css$`), withDoc(async ({ req, res }) => {
    let css = ''
    try { css = await fs.promises.readFile(o.customCssPath(await o.latestOptions()), 'utf8') } catch {}
    await reply(req, res, { type: o.mime['.css']!, body: css, cache: 'no-cache', etag: etagOf(css) })
  }))

  return reg
}
