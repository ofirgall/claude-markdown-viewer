// The composer's attachments (prompt-attachments UI U2, U5, U6, U8): one list of chips, each going
// preparing → uploading(sent/total) → ready(id), or failed(reason, retryable). Images are prepared one at a time
// (process.ts); three uploads run at once and the rest wait as `preparing` (upload.ts holds the retry policy).
// The list is this device's own: never part of the shared draft. Ready ones are mirrored to sessionStorage so a reload
// (iOS after the camera) brings them back.
import { batch, createSignal } from 'solid-js'
import { createStore } from 'solid-js/store'
import type { Attachment } from '../../../shared/model'
import type { Protocol } from '../../../shared/ask-protocol'
import type { Transport } from '../data/transport'
import { isImageCandidate, pastedName, prepare as prepareImage, type Prepared } from './process'
import { NOT_AVAILABLE, uploadFile, type UploadOptions, type UploadResult } from './upload'

export const MAX_ATTACHMENTS = 10
export const FILE_LIMIT = 20 * 1024 * 1024
export const CONCURRENCY = 3
export const NOTE_MS = 8000

export type ChipState = 'preparing' | 'uploading' | 'ready' | 'failed'
export interface Chip {
  /** the page's own key (an attachment id is known only once uploaded) */
  key: string
  name: string
  kind: Attachment['kind']
  size: number
  state: ChipState
  sent: number
  total: number
  /** ready: the daemon's attachment */
  att?: Attachment
  reason?: string
  retryable?: boolean
  /** an object URL of the chip's thumbnail (images) */
  thumb?: string
}

export interface Deps {
  prepare(file: File, name: string): Promise<Prepared>
  upload(t: Transport, blob: Blob, name: string, o: UploadOptions): Promise<UploadResult>
  storage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined
  objectUrl(b: Blob): string
  revoke(url: string): void
  now(): Date
}
const defaults: Deps = {
  prepare: prepareImage,
  upload: uploadFile,
  storage: () => { try { return sessionStorage } catch { return undefined } },
  objectUrl: b => URL.createObjectURL(b),
  revoke: u => URL.revokeObjectURL(u),
  now: () => new Date(),
}
let deps: Deps = defaults
/** Tests: replace the browser parts. */
export function setAttachmentDeps(d: Partial<Deps>): void { deps = { ...defaults, ...d } }

const [store, setStore] = createStore<{ chips: Chip[] }>({ chips: [] })
export const chips = (): Chip[] => store.chips
/** on-page refusals (U6): one line each, gone at the next successful add or after 8 s */
export const [notes, setNotes] = createSignal<string[]>([])
/** the polite live region's text (U15) */
export const [live, setLive] = createSignal('')
/** an upload answered 404: the route is not there (older daemon or host); attaching is withdrawn for this conversation (U2) */
export const [unavailable, setUnavailable] = createSignal(false)
const [protocol, setProtocol] = createSignal<Protocol | null>(null)
const [hasUpload, setHasUpload] = createSignal(false)

interface Side { file?: File; prep?: Prepared; ctrl?: AbortController; running?: boolean }
const side = new Map<string, Side>()
let transport: Transport | undefined
let sid: string | undefined
let counter = 0
let preparing = false
let noteTimer: ReturnType<typeof setTimeout> | undefined

/** The daemon's data protocol, from its first index (later index events carry none): attachments need 1.2. */
export function noteProtocol(p: Protocol | undefined): void { if (p && !protocol()) setProtocol(p) }
const protocolOk = () => { const p = protocol(); return !!p && (p.major > 1 || (p.major === 1 && p.minor >= 2)) }
/** Attaching is offered: the transport can upload, the daemon knows attachments, and no upload found the route missing. */
export const canAttach = (): boolean => hasUpload() && protocolOk() && !unavailable()

export const readyIds = (): string[] => store.chips.filter(c => c.state === 'ready' && c.att).map(c => c.att!.id)
export const count = (): number => store.chips.length
export const busy = (): boolean => store.chips.some(c => c.state === 'preparing' || c.state === 'uploading')
export const hasFailed = (): boolean => store.chips.some(c => c.state === 'failed')

let flip = false
function announce(msg: string): void { flip = !flip; setLive(flip ? msg : `${msg}\u00a0`) } // a repeated message is still a change
const patch = (key: string, p: Partial<Chip>) => setStore('chips', c => c.key === key, p)
const chip = (key: string) => store.chips.find(c => c.key === key)
const storageKey = () => (sid ? `mdp:att:${sid}` : undefined)

function persist(): void {
  const k = storageKey(), s = deps.storage()
  if (!k || !s) return
  const ready = store.chips.filter(c => c.state === 'ready' && c.att).map(c => c.att!)
  try { if (ready.length) s.setItem(k, JSON.stringify(ready)); else s.removeItem(k) } catch { /* private mode, quota: a reload loses them */ }
}

function setNotesFor(lines: string[]): void {
  clearTimeout(noteTimer)
  setNotes(lines)
  if (lines.length) noteTimer = setTimeout(() => setNotes([]), NOTE_MS)
}

// ---- intake: what the page refuses before any upload (U6)

const ext = (name: string) => { const i = name.lastIndexOf('.'); return i > 0 ? name.slice(i + 1).toLowerCase() : '' }
const ARCHIVES = new Set(['zip', 'tar', 'gz', 'tgz', 'bz2', 'xz', '7z', 'rar', 'zst'])
const OFFICE = new Set(['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp', 'key', 'numbers', 'pages', 'rtf'])
const DISKS = new Set(['dmg', 'iso', 'img', 'exe', 'msi', 'pkg', 'deb', 'rpm', 'apk', 'ipa', 'app', 'dll', 'so', 'dylib', 'bin', 'class', 'jar'])
const VIDEO = new Set(['mp4', 'mov', 'm4v', 'avi', 'mkv', 'webm', 'wmv', 'flv'])
const AUDIO = new Set(['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg', 'opus', 'aiff'])

/** Why the page refuses `f` without uploading it, or undefined. The daemon's sniffing is the authority for the rest. */
export function refusal(f: { name: string; type: string; size: number }): string | undefined {
  const e = ext(f.name), t = f.type.toLowerCase()
  if (t.startsWith('video/') || VIDEO.has(e)) return "videos can't be attached"
  if (t.startsWith('audio/') || AUDIO.has(e)) return "audio can't be attached"
  if (ARCHIVES.has(e) || /zip|x-tar|gzip|x-7z|x-rar|x-bzip|compressed/.test(t)) return "archives can't be attached"
  if (OFFICE.has(e) || /msword|officedocument|ms-excel|ms-powerpoint|opendocument|iwork/.test(t)) return "Office documents can't be attached (export a PDF)"
  if (DISKS.has(e) || /x-apple-diskimage|x-msdownload|x-executable|x-mach-binary|java-archive/.test(t)) return "this kind of file can't be attached"
  // a non-image is checked now; an image after preparation, which usually shrinks it
  if (f.size > FILE_LIMIT && !isImageCandidate(f)) return 'larger than the 20 MB limit'
  return undefined
}

const guessKind = (f: { name: string; type: string }): Attachment['kind'] =>
  isImageCandidate(f) || f.type === 'image/gif' || ext(f.name) === 'gif' ? 'image'
    : f.type === 'application/pdf' || ext(f.name) === 'pdf' ? 'pdf' : 'text'

/**
 * Add files to the composer (the attach button, a paste, a drop). Past 10, refused kinds and folders (`folders`, from a
 * drop) are left out with a note naming them. `pasted`: images take the "Pasted image HH.MM.SS" name.
 */
export function addFiles(files: readonly File[], o: { pasted?: boolean; folders?: readonly string[] } = {}): number {
  if (!canAttach()) return 0
  const lines: string[] = (o.folders ?? []).map(n => `${n} — folders can't be attached`)
  let room = MAX_ATTACHMENTS - store.chips.length
  let over = 0, added = 0
  const fresh: Chip[] = []
  for (const f of files) {
    const why = refusal(f)
    if (why) { lines.push(`${f.name || 'file'} — ${why}`); continue }
    if (room <= 0) { over++; continue }
    room--
    const key = `a${++counter}`
    const pasted = o.pasted && (f.type.startsWith('image/') || isImageCandidate(f))
    const name = pasted ? pastedName(deps.now(), f.type) : f.name || 'file'
    side.set(key, { file: f })
    fresh.push({ key, name, kind: guessKind(f), size: f.size, state: 'preparing', sent: 0, total: f.size })
    added++
  }
  if (over) lines.push(`${over} ${over === 1 ? 'file was' : 'files were'} not added: a prompt takes at most ${MAX_ATTACHMENTS} attachments`)
  batch(() => {
    if (fresh.length) setStore('chips', l => [...l, ...fresh])
    if (lines.length || added) setNotesFor(lines)
  })
  if (fresh.length) announce(fresh.length === 1 ? `${fresh[0]!.name} attached` : `${fresh.length} files attached`)
  pump()
  return added
}

// ---- the pipeline: prepare one at a time, upload three at a time

function pump(): void {
  if (!transport) return
  if (!preparing) {
    const next = store.chips.find(c => c.state === 'preparing' && side.get(c.key)?.file)
    if (next) void prepareOne(next.key)
  }
  let running = [...side.values()].filter(s => s.running).length
  for (const c of store.chips) {
    if (running >= CONCURRENCY) break
    const s = side.get(c.key)
    if (c.state === 'preparing' && s?.prep && !s.running) { void uploadOne(c.key); running++ }
  }
}

async function prepareOne(key: string): Promise<void> {
  const s = side.get(key), c = chip(key)
  if (!s?.file || !c) return
  preparing = true
  const file = s.file
  let p: Prepared
  try { p = await deps.prepare(file, c.name) } catch { p = { blob: file, name: c.name, encoded: false } }
  preparing = false
  if (side.get(key) !== s) { pump(); return } // removed meanwhile
  s.file = undefined
  if (p.blob.size > FILE_LIMIT) {
    drop(key)
    setNotesFor([...notes(), `${c.name} — larger than the 20 MB limit`])
    announce(`${c.name} not added: larger than the 20 MB limit`)
  } else {
    s.prep = p
    const kind: Attachment['kind'] = p.thumb || p.encoded ? 'image' : c.kind
    patch(key, { name: p.name, size: p.blob.size, total: p.blob.size, kind, ...(p.thumb ? { thumb: deps.objectUrl(p.thumb) } : {}) })
  }
  pump()
}

async function uploadOne(key: string): Promise<void> {
  const s = side.get(key), c = chip(key)
  if (!s?.prep || !c || !transport) return
  s.running = true
  s.ctrl = new AbortController()
  patch(key, { state: 'uploading', sent: 0, total: s.prep.blob.size, reason: undefined, retryable: undefined })
  const r = await deps.upload(transport, s.prep.blob, s.prep.name, {
    signal: s.ctrl.signal,
    onProgress: (sent, total) => { if (side.get(key) === s) patch(key, { sent, total: total || s.prep!.blob.size }) },
    onRetry: () => { if (side.get(key) === s) patch(key, { sent: 0 }) },
  })
  s.running = false
  s.ctrl = undefined
  if (side.get(key) !== s || ('aborted' in r)) { pump(); return }
  const name = chip(key)?.name ?? c.name
  if (r.ok) {
    const att: Attachment = { id: r.att.id, name: r.att.name, kind: r.att.kind, mediaType: r.att.mediaType, size: r.att.size }
    s.prep = undefined // the prepared bytes are kept only until the upload succeeds
    patch(key, { state: 'ready', att, name: att.name, kind: att.kind, size: att.size, sent: att.size, total: att.size })
    persist()
    announce(`${att.name} uploaded`)
    if (att.kind === 'image' && !chip(key)?.thumb) void loadThumb(key, att.id)
  } else {
    if (r.unavailable) setUnavailable(true)
    if (!r.retryable) s.prep = undefined
    patch(key, { state: 'failed', reason: r.reason, retryable: r.retryable })
    announce(`${name} failed: ${r.reason}`)
  }
  pump()
}

/** Retry a failed upload with the same prepared bytes (no new choosing). */
export function retry(key: string): void {
  const c = chip(key), s = side.get(key)
  if (!c || c.state !== 'failed' || !c.retryable || !s?.prep || unavailable()) return
  patch(key, { state: 'preparing', reason: undefined, retryable: undefined, sent: 0 })
  announce(`${c.name} retrying`)
  pump()
}

function drop(key: string): Chip | undefined {
  const c = chip(key)
  const s = side.get(key)
  s?.ctrl?.abort()
  side.delete(key)
  if (c?.thumb) deps.revoke(c.thumb)
  setStore('chips', l => l.filter(x => x.key !== key))
  return c
}

/** Remove a chip: an upload in progress stops; the daemon keeps nothing of it beyond what its sweep removes (D4). */
export function remove(key: string): void {
  const c = drop(key)
  if (!c) return
  persist()
  announce(`${c.name} removed`)
  pump()
}

// ---- ready attachments from elsewhere: a reload (sessionStorage) and a dropped queued send (U8, U10)

async function loadThumb(key: string, id: string, dropMissing = false): Promise<void> {
  if (!transport) return
  try {
    const r = await transport.fetch(`attachments/${encodeURIComponent(id)}`)
    if (r.status === 404) { if (dropMissing && chip(key)) { drop(key); persist() } return }
    if (!r.ok) return
    const c = chip(key)
    if (!c || c.kind !== 'image') return
    const b = await r.blob()
    if (chip(key) && !chip(key)!.thumb) patch(key, { thumb: deps.objectUrl(b) })
  } catch { /* offline: the chip stays without a thumbnail */ }
}

/** Put already uploaded attachments back as ready chips (no upload). `verify`: drop the ones the daemon no longer has. */
export function addReady(atts: readonly Attachment[], verify = false): void {
  const room = MAX_ATTACHMENTS - store.chips.length
  const fresh: Chip[] = atts.slice(0, Math.max(0, room)).filter(a => !store.chips.some(c => c.att?.id === a.id)).map(a => {
    const key = `a${++counter}`
    side.set(key, {})
    return { key, name: a.name, kind: a.kind, size: a.size, state: 'ready' as const, sent: a.size, total: a.size, att: { ...a } }
  })
  if (!fresh.length) return
  setStore('chips', l => [...l, ...fresh])
  persist()
  for (const c of fresh) if (verify || c.kind === 'image') void loadThumb(c.key, c.att!.id, verify)
}

function restore(): void {
  const k = storageKey(), s = deps.storage()
  if (!k || !s) return
  let list: unknown
  try { list = JSON.parse(s.getItem(k) ?? '[]') } catch { return }
  if (!Array.isArray(list)) return
  const ok = list.filter((a): a is Attachment => !!a && typeof a.id === 'string' && /^[0-9a-f]{32}$/.test(a.id) && typeof a.name === 'string'
    && ['image', 'pdf', 'text'].includes(a.kind) && typeof a.size === 'number')
  addReady(ok, true)
}

// ---- lifecycle

/** Bind to a session and its transport; restores the ready attachments a reload left behind. */
export function initAttachments(sessionId: string, t: Transport): void {
  setHasUpload(typeof t.upload === 'function')
  if (sid === sessionId && transport === t) return
  if (sid !== undefined) resetAttachments()
  sid = sessionId
  transport = t
  restore()
}

/** After a successful send: the chips go, and so does the reload copy. */
export function clearAttachments(): void {
  batch(() => { for (const c of [...store.chips]) drop(c.key) })
  persist()
}

/** Forget everything (the embed's unmount): uploads stop and thumbnails are released; the reload copy stays. */
export function resetAttachments(): void {
  for (const s of side.values()) s.ctrl?.abort()
  for (const c of store.chips) if (c.thumb) deps.revoke(c.thumb)
  side.clear()
  clearTimeout(noteTimer)
  batch(() => { setStore('chips', []); setNotes([]); setLive(''); setUnavailable(false); setProtocol(null); setHasUpload(false) })
  transport = undefined; sid = undefined; preparing = false
}

/** The accessible state of a chip: "uploading 40 percent", "failed: …". */
export function stateText(c: Pick<Chip, 'state' | 'sent' | 'total' | 'reason'>): string {
  if (c.state === 'uploading') return `uploading ${percent(c)} percent`
  if (c.state === 'failed') return `failed: ${c.reason ?? 'unknown error'}`
  return c.state
}
export const percent = (c: Pick<Chip, 'sent' | 'total'>): number => (c.total > 0 ? Math.min(100, Math.round((c.sent / c.total) * 100)) : 0)
export { NOT_AVAILABLE }
