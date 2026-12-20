// Identify an uploaded file by its bytes (prompt-attachments D5): never by name or declared type.
// PNG, JPEG, GIF, WebP, PDF, HEIC/HEIF (to be converted), and UTF-8 text without NUL (BOM allowed). Everything else is refused.
// SVG is text by this rule and is never served as an image.
import type { Attachment } from '../shared/model.ts'

export interface Sniffed {
  ok: true
  kind: Attachment['kind']
  mediaType: string
  /** extension of the stored file */
  ext: string
  width?: number
  height?: number
  /** a HEIC/HEIF image: the daemon must convert it before storing */
  heic?: boolean
}
export interface Refused {
  ok: false
  /** short code for the page: `empty`, `utf16`, `binary` */
  reason: string
  message: string
}

const u16be = (b: Buffer, i: number) => b.readUInt16BE(i)
const u16le = (b: Buffer, i: number) => b.readUInt16LE(i)
const ascii = (b: Buffer, s: number, e: number) => b.toString('latin1', s, e)

function png(b: Buffer): Pick<Sniffed, 'width' | 'height'> {
  if (b.length >= 24 && ascii(b, 12, 16) === 'IHDR') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
  return {}
}
function gif(b: Buffer): Pick<Sniffed, 'width' | 'height'> {
  return b.length >= 10 ? { width: u16le(b, 6), height: u16le(b, 8) } : {}
}
function jpeg(b: Buffer): Pick<Sniffed, 'width' | 'height'> {
  let i = 2
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return {}
    const m = b[i + 1]!
    if (m === 0xff) { i++; continue } // fill byte
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd9)) { i += 2; continue } // standalone markers
    if (m === 0xda) return {} // start of scan: no frame header before it
    const len = u16be(b, i + 2)
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return i + 9 <= b.length ? { height: u16be(b, i + 5), width: u16be(b, i + 7) } : {}
    }
    i += 2 + len
  }
  return {}
}
function webp(b: Buffer): Pick<Sniffed, 'width' | 'height'> {
  if (b.length < 30) return {}
  const type = ascii(b, 12, 16)
  const d = 20 // chunk data
  if (type === 'VP8 ' && b[d + 3] === 0x9d && b[d + 4] === 0x01 && b[d + 5] === 0x2a) {
    return { width: u16le(b, d + 6) & 0x3fff, height: u16le(b, d + 8) & 0x3fff }
  }
  if (type === 'VP8L' && b[d] === 0x2f) {
    return { width: 1 + (b[d + 1]! | ((b[d + 2]! & 0x3f) << 8)), height: 1 + ((b[d + 2]! >> 6) | (b[d + 3]! << 2) | ((b[d + 4]! & 0x0f) << 10)) }
  }
  if (type === 'VP8X') return { width: 1 + (b[d + 4]! | (b[d + 5]! << 8) | (b[d + 6]! << 16)), height: 1 + (b[d + 7]! | (b[d + 8]! << 8) | (b[d + 9]! << 16)) }
  return {}
}

const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis', 'hevm', 'hevs', 'mif1', 'msf1'])

export function sniff(b: Buffer): Sniffed | Refused {
  if (b.length === 0) return { ok: false, reason: 'empty', message: 'The file is empty.' }
  const has = (...bytes: number[]) => b.length >= bytes.length && bytes.every((x, i) => b[i] === x)
  if (has(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { ok: true, kind: 'image', mediaType: 'image/png', ext: 'png', ...png(b) }
  if (has(0xff, 0xd8, 0xff)) return { ok: true, kind: 'image', mediaType: 'image/jpeg', ext: 'jpg', ...jpeg(b) }
  if (b.length >= 6 && (ascii(b, 0, 6) === 'GIF87a' || ascii(b, 0, 6) === 'GIF89a')) return { ok: true, kind: 'image', mediaType: 'image/gif', ext: 'gif', ...gif(b) }
  if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return { ok: true, kind: 'image', mediaType: 'image/webp', ext: 'webp', ...webp(b) }
  if (b.length >= 5 && ascii(b, 0, 5) === '%PDF-') return { ok: true, kind: 'pdf', mediaType: 'application/pdf', ext: 'pdf' }
  if (b.length >= 12 && ascii(b, 4, 8) === 'ftyp') {
    if (HEIC_BRANDS.has(ascii(b, 8, 12))) return { ok: true, kind: 'image', mediaType: 'image/heic', ext: 'heic', heic: true }
    return { ok: false, reason: 'binary', message: 'This kind of file cannot be attached. Claude can read images, PDFs and text.' }
  }
  if (has(0xff, 0xfe) || has(0xfe, 0xff)) return { ok: false, reason: 'utf16', message: 'UTF-16 text is not supported; save it as UTF-8.' }
  if (!b.includes(0)) {
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(b)
      return { ok: true, kind: 'text', mediaType: 'text/plain', ext: 'txt' }
    } catch { /* not UTF-8 */ }
  }
  return { ok: false, reason: 'binary', message: 'This kind of file cannot be attached. Claude can read images, PDFs and text.' }
}
