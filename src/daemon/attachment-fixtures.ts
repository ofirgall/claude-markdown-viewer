// Byte fixtures for the attachment tests: small but real files of each kind.
import zlib from 'node:zlib'

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body))
  return Buffer.concat([len, body, crc])
}
/** A valid w×h RGB PNG (a gradient, so different sizes differ in content). */
export function png(w = 4, h = 3): Buffer {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w * 3; x++) raw[y * (w * 3 + 1) + 1 + x] = (x * 7 + y * 13) & 255
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
/** A JPEG header chain with an EXIF-sized APP1 before the frame header (enough for sniffing and dimensions; not decodable). */
export function jpeg(w = 640, h = 480): Buffer {
  const sof = Buffer.alloc(15); sof[0] = 0xff; sof[1] = 0xc0; sof.writeUInt16BE(11, 2); sof[4] = 8; sof.writeUInt16BE(h, 5); sof.writeUInt16BE(w, 7); sof[9] = 1; sof[10] = 1; sof[11] = 0x11; sof[12] = 0
  const app1 = Buffer.concat([Buffer.from([0xff, 0xe1, 0x01, 0x04]), Buffer.alloc(0x102, 0x41)])
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app1, sof.subarray(0, 13), Buffer.from([0xff, 0xd9])])
}
export const gif = (w = 5, h = 6): Buffer => { const b = Buffer.alloc(13); b.write('GIF89a', 0, 'latin1'); b.writeUInt16LE(w, 6); b.writeUInt16LE(h, 8); return b }
/** A lossy WebP header (VP8) with the given size. */
export function webp(w = 32, h = 16): Buffer {
  const b = Buffer.alloc(30)
  b.write('RIFF', 0, 'latin1'); b.writeUInt32LE(22, 4); b.write('WEBP', 8, 'latin1'); b.write('VP8 ', 12, 'latin1'); b.writeUInt32LE(10, 16)
  b[23] = 0x9d; b[24] = 0x01; b[25] = 0x2a; b.writeUInt16LE(w, 26); b.writeUInt16LE(h, 28)
  return b
}
export const pdf = (): Buffer => Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n')
/** The start of a HEIC file: enough for the sniffer; a converter must be injected to "decode" it. */
export const heic = (): Buffer => Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic', 'latin1'), Buffer.alloc(32, 1)])
export const machO = (): Buffer => Buffer.from([0xcf, 0xfa, 0xed, 0xfe, 0x07, 0, 0, 1, 3, 0, 0, 0, 2, 0, 0, 0, ...new Array(64).fill(0)])
export const svg = (): Buffer => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
export const log = (): Buffer => Buffer.from('2026-12-19 ERROR boom\n2026-12-19 INFO ok — é\n')
export const utf16 = (): Buffer => Buffer.from('\ufeffhello', 'utf16le')
