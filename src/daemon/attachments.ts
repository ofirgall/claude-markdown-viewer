// Attachment storage (prompt-attachments D3, D4, D5, D6, D12): one directory per session, content-addressed files,
// a manifest, sniffing, the HEIC fallback and the retention sweep. No HTTP here (routes.ts calls this).
//
//   sessions/<sid>/attachments/<32 hex>.<ext>   the stored file (mode 0600; the directory is 0700)
//   sessions/<sid>/attachments/manifest.json    { entries: AttachmentEntry[] }, rewritten atomically on the session's chain
//   sessions/<sid>/attachments/.tmp-*           an upload in flight (swept when old)
import { execFile } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { chmod, mkdir, mkdtemp, open, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { sanitizeName } from '../shared/attachment-block.ts'
import type { Attachment } from '../shared/model.ts'
import { sniff } from './sniff.ts'
import type { SessionStore } from './store.ts'

const MiB = 1024 * 1024
export interface Limits {
  /** per file */
  file: number
  /** stored per session */
  session: number
  /** stored in all sessions */
  global: number
  /** attachments per send */
  perSend: number
  /** an attachment never sent goes after this */
  unsentMs: number
  /** a sent attachment goes this long after its last send */
  sentMs: number
  /** a temp file or unknown file goes after this */
  tmpMs: number
}
export const LIMITS: Limits = {
  file: 20 * MiB, session: 200 * MiB, global: 2048 * MiB, perSend: 10,
  unsentMs: 24 * 3600_000, sentMs: 30 * 24 * 3600_000, tmpMs: 3600_000,
}
export const SWEEP_MS = 6 * 3600_000
/** how much of an oversized body is read and thrown away so the client gets its answer instead of a reset */
const DRAIN = 64 * MiB

export type AttachmentErrorCode = 'bad_request' | 'not_found' | 'too_large' | 'quota' | 'unsupported'
/** Answered as `{ error: code, message, reason? }` with `status`. */
export class AttachmentError extends Error {
  readonly status: 400 | 404 | 413 | 415
  readonly code: AttachmentErrorCode
  readonly reason?: string
  // no parameter properties: the daemon runs under node's type stripping
  constructor(status: 400 | 404 | 413 | 415, code: AttachmentErrorCode, message: string, reason?: string) {
    super(message)
    this.status = status; this.code = code; this.reason = reason
  }
  body() { return { error: this.code, message: this.message, ...(this.reason ? { reason: this.reason } : {}) } }
}

/** What the manifest keeps for a file. */
export interface AttachmentEntry extends Attachment {
  width?: number
  height?: number
  uploadedAt: number
  lastSentAt?: number
}
/** The upload's answer. */
export type Stored = Attachment & { width?: number; height?: number }

export class HeicError extends Error {
  readonly why: 'absent' | 'timeout' | 'failed'
  constructor(why: 'absent' | 'timeout' | 'failed') { super(`heic ${why}`); this.why = why }
}
/** Converts a HEIC/HEIF file to JPEG; rejects with HeicError. */
export type HeicConverter = (input: Buffer) => Promise<Buffer>

export const SIPS = '/usr/bin/sips'
/** macOS `sips` with a fixed argv (no shell) and a timeout. */
export function sipsConverter(sips = SIPS, timeoutMs = 20_000): HeicConverter {
  return async input => {
    if (!existsSync(sips)) throw new HeicError('absent')
    const dir = await mkdtemp(join(tmpdir(), 'mdp-heic-'))
    try {
      const src = join(dir, 'in.heic'), out = join(dir, 'out.jpg')
      await writeFile(src, input, { mode: 0o600 })
      await new Promise<void>((resolve, reject) => {
        execFile(sips, ['-s', 'format', 'jpeg', src, '--out', out], { timeout: timeoutMs, killSignal: 'SIGKILL', windowsHide: true }, err => {
          if (!err) return resolve()
          reject(new HeicError((err as { killed?: boolean }).killed ? 'timeout' : 'failed'))
        })
      })
      return await readFile(out)
    } catch (e) {
      throw e instanceof HeicError ? e : new HeicError('failed')
    } finally { await rm(dir, { recursive: true, force: true }) }
  }
}

export interface AttachmentsOptions {
  now?: () => number
  convertHeic?: HeicConverter
  limits?: Partial<Limits>
}

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'application/pdf': 'pdf', 'text/plain': 'txt' }
export const ATTACHMENT_ID = /^[0-9a-f]{32}$/

export class Attachments {
  readonly limits: Limits
  private now: () => number
  private convert: HeicConverter
  private chains = new Map<string, Promise<unknown>>()
  private sweeping?: Promise<void>
  private store: Pick<SessionStore, 'root' | 'dir' | 'has' | 'list'>

  constructor(store: Pick<SessionStore, 'root' | 'dir' | 'has' | 'list'>, opts: AttachmentsOptions = {}) {
    this.store = store
    this.limits = { ...LIMITS, ...opts.limits }
    this.now = opts.now ?? Date.now
    this.convert = opts.convertHeic ?? sipsConverter()
  }

  dir(sid: string) { return join(this.store.dir(sid), 'attachments') }
  /** absolute path of the stored file of an entry */
  pathOf(sid: string, e: Pick<Attachment, 'id' | 'mediaType'>) { return join(this.dir(sid), `${e.id}.${EXT[e.mediaType] ?? 'bin'}`) }

  /** run `fn` after everything queued before it for the session */
  private chain<T>(sid: string, fn: () => Promise<T>): Promise<T> {
    const run = (this.chains.get(sid) ?? Promise.resolve()).then(fn)
    const tail = run.catch(() => {})
    this.chains.set(sid, tail)
    void tail.then(() => { if (this.chains.get(sid) === tail) this.chains.delete(sid) })
    return run
  }

  private async readManifest(sid: string): Promise<AttachmentEntry[]> {
    try {
      const v = JSON.parse(await readFile(join(this.dir(sid), 'manifest.json'), 'utf8'))
      return Array.isArray(v?.entries) ? v.entries : []
    } catch { return [] }
  }
  private async writeManifest(sid: string, entries: AttachmentEntry[]) {
    const file = join(this.dir(sid), 'manifest.json')
    const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`
    await writeFile(tmp, JSON.stringify({ entries }), { mode: 0o600 })
    await rename(tmp, file)
  }

  /**
   * Store one upload. `body` is the request's byte stream: it is written to a temp file while hashed and counted, sniffed,
   * converted when HEIC, then renamed into place (or discarded when the bytes are already stored). Throws AttachmentError;
   * a refused upload leaves nothing stored.
   */
  async put(sid: string, rawName: string, body: AsyncIterable<Buffer | Uint8Array>): Promise<Stored> {
    if (!(await this.store.has(sid))) throw new AttachmentError(404, 'not_found', 'Unknown session.')
    const dir = this.dir(sid)
    await mkdir(dir, { recursive: true, mode: 0o700 })
    await chmod(dir, 0o700).catch(() => {})
    const tmp = join(dir, `.tmp-${randomBytes(8).toString('hex')}`)
    try {
      const fh = await open(tmp, 'w', 0o600)
      const hash = createHash('sha256')
      let size = 0, over = false
      try {
        for await (const c of body) {
          size += c.length
          if (size > this.limits.file) {
            over = true
            if (size > this.limits.file + DRAIN) break // a request that keeps going is cut off
            continue
          }
          hash.update(c)
          await fh.write(c)
        }
      } finally { await fh.close() }
      if (over) throw new AttachmentError(413, 'too_large', `That file is larger than the ${this.limits.file / MiB} MiB limit.`, 'file_limit')

      let bytes: Buffer = await readFile(tmp)
      let sniffed = sniff(bytes)
      let digest = hash.digest('hex')
      let name = sanitizeName(rawName)
      if (!sniffed.ok) throw new AttachmentError(415, 'unsupported', sniffed.message, sniffed.reason)
      if (sniffed.heic) {
        try { bytes = await this.convert(bytes) } catch (e) {
          const why = e instanceof HeicError ? e.why : 'failed'
          throw new AttachmentError(415, 'unsupported', why === 'absent' ? 'HEIC is not supported here.' : 'The HEIC photo could not be converted.', why === 'absent' ? 'heic_unsupported' : 'heic_failed')
        }
        sniffed = sniff(bytes)
        if (!sniffed.ok || sniffed.heic || sniffed.mediaType !== 'image/jpeg') throw new AttachmentError(415, 'unsupported', 'The HEIC photo could not be converted.', 'heic_failed')
        await writeFile(tmp, bytes, { mode: 0o600 })
        digest = createHash('sha256').update(bytes).digest('hex')
        name = sanitizeName(name.replace(/\.(heic|heif)$/i, '.jpg'))
      }
      const id = digest.slice(0, 32)
      const { kind, mediaType, ext } = sniffed
      const entry: AttachmentEntry = {
        id, name, kind, mediaType, size: bytes.length,
        ...(sniffed.width && sniffed.height ? { width: sniffed.width, height: sniffed.height } : {}),
        uploadedAt: this.now(),
      }
      return await this.chain(sid, async () => {
        const entries = await this.readManifest(sid)
        const final = join(dir, `${id}.${ext}`)
        const have = entries.find(e => e.id === id)
        if (have && existsSync(final)) { // the same bytes again: the same id, kept longer
          have.uploadedAt = entry.uploadedAt
          await this.writeManifest(sid, entries)
          return pub(have)
        }
        const used = entries.reduce((n, e) => n + e.size, 0)
        if (used + entry.size > this.limits.session) {
          throw new AttachmentError(413, 'quota', `This session's attachments would pass ${this.limits.session / MiB} MiB.`, 'session_quota')
        }
        await rename(tmp, final)
        await this.writeManifest(sid, [...entries.filter(e => e.id !== id), entry])
        return pub(entry)
      })
    } finally {
      await rm(tmp, { force: true }) // a no-op once renamed
    }
  }

  /** The entry and the path of its file, when both exist. */
  async get(sid: string, id: string): Promise<{ entry: AttachmentEntry; file: string } | undefined> {
    if (!ATTACHMENT_ID.test(id)) return undefined
    const entry = (await this.readManifest(sid)).find(e => e.id === id)
    if (!entry) return undefined
    const file = this.pathOf(sid, entry)
    return existsSync(file) ? { entry, file } : undefined
  }

  /** The entries (with their paths) for a send's ids, in order and without repeats; throws on any that this session does not have. */
  async resolve(sid: string, ids: readonly string[]): Promise<(AttachmentEntry & { path: string })[]> {
    const entries = await this.readManifest(sid)
    const out: (AttachmentEntry & { path: string })[] = []
    const missing: string[] = []
    for (const id of new Set(ids)) {
      const e = entries.find(x => x.id === id)
      const path = e && this.pathOf(sid, e)
      if (e && path && existsSync(path)) out.push({ ...e, path }); else missing.push(id)
    }
    if (missing.length) throw new AttachmentError(400, 'bad_request', `Unknown attachment${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`, 'unknown_attachment')
    return out
  }

  /** A send carried these: they are kept for the sent retention from now. */
  async markSent(sid: string, ids: readonly string[]): Promise<void> {
    await this.chain(sid, async () => {
      const entries = await this.readManifest(sid)
      const at = this.now()
      let changed = false
      for (const e of entries) if (ids.includes(e.id)) { e.lastSentAt = at; changed = true }
      if (changed) await this.writeManifest(sid, entries)
    })
  }

  /** The retention rules (D6). One sweep at a time. */
  sweep(): Promise<void> {
    return (this.sweeping ??= this.runSweep().finally(() => { this.sweeping = undefined }))
  }

  private async runSweep(): Promise<void> {
    const L = this.limits
    const sent: { sid: string; id: string; at: number; size: number }[] = []
    let total = 0
    for (const sid of await this.store.list()) {
      await this.chain(sid, async () => {
        const dir = this.dir(sid)
        const names = await readdir(dir).catch(() => undefined)
        if (!names) return
        const now = this.now()
        const entries = await this.readManifest(sid)
        const keep: AttachmentEntry[] = []
        const files = new Set<string>(['manifest.json'])
        for (const e of entries) {
          const file = this.pathOf(sid, e)
          const expired = e.lastSentAt === undefined ? now - e.uploadedAt > L.unsentMs : now - e.lastSentAt > L.sentMs
          if (expired || !existsSync(file)) { await rm(file, { force: true }); continue }
          keep.push(e)
          files.add(`${e.id}.${EXT[e.mediaType]}`)
        }
        for (const n of names) { // crash leftovers: files no manifest names, and temp files once they are old
          if (files.has(n)) continue
          const st = await stat(join(dir, n)).catch(() => undefined)
          if (!st) continue
          if ((n.startsWith('.tmp-') || n.endsWith('.tmp')) && now - st.mtimeMs <= L.tmpMs) continue // maybe still uploading
          await rm(join(dir, n), { recursive: true, force: true })
        }
        if (keep.length !== entries.length) await this.writeManifest(sid, keep)
        for (const e of keep) { total += e.size; if (e.lastSentAt !== undefined) sent.push({ sid, id: e.id, at: e.lastSentAt, size: e.size }) }
      })
    }
    if (total <= L.global) return
    sent.sort((a, b) => a.at - b.at)
    for (const s of sent) { // oldest sent first until under the cap
      if (total <= L.global) break
      await this.chain(s.sid, async () => {
        const entries = await this.readManifest(s.sid)
        const e = entries.find(x => x.id === s.id)
        if (!e) return
        await rm(this.pathOf(s.sid, e), { force: true })
        await this.writeManifest(s.sid, entries.filter(x => x.id !== s.id))
      })
      total -= s.size
    }
  }
}

const pub = (e: AttachmentEntry): Stored => ({ id: e.id, name: e.name, kind: e.kind, mediaType: e.mediaType, size: e.size, ...(e.width ? { width: e.width, height: e.height } : {}) })
