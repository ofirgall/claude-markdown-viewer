// Byte fixtures for the attachment e2e (prompt-attachments 7.6): a real JPEG with EXIF orientation 6 and GPS tags (encoded by
// the browser, the EXIF segment spliced in here), an animated GIF, and a reader of a JPEG's size and metadata segments.
import type { Page } from '@playwright/test'

/** An EXIF APP1 segment (big-endian TIFF): IFD0 with Orientation = `orientation` and a GPS IFD with a latitude. */
export function exifApp1(orientation = 6): Buffer {
  const t = Buffer.alloc(92)
  t.write('MM', 0, 'latin1'); t.writeUInt16BE(42, 2); t.writeUInt32BE(8, 4)
  // IFD0 at 8: 2 entries
  t.writeUInt16BE(2, 8)
  t.writeUInt16BE(0x0112, 10); t.writeUInt16BE(3, 12); t.writeUInt32BE(1, 14); t.writeUInt16BE(orientation, 18) // Orientation SHORT
  t.writeUInt16BE(0x8825, 22); t.writeUInt16BE(4, 24); t.writeUInt32BE(1, 26); t.writeUInt32BE(38, 30) // GPSInfo LONG → 38
  t.writeUInt32BE(0, 34) // no next IFD
  // GPS IFD at 38: 2 entries
  t.writeUInt16BE(2, 38)
  t.writeUInt16BE(0x0001, 40); t.writeUInt16BE(2, 42); t.writeUInt32BE(2, 44); t.write('N\0', 48, 'latin1') // GPSLatitudeRef
  t.writeUInt16BE(0x0002, 52); t.writeUInt16BE(5, 54); t.writeUInt32BE(3, 56); t.writeUInt32BE(68, 60) // GPSLatitude RATIONAL[3] → 68
  t.writeUInt32BE(0, 64)
  for (const [i, [n, dd]] of [[48, 1], [51, 1], [3000, 100]].entries()) { t.writeUInt32BE(n!, 68 + i * 8); t.writeUInt32BE(dd!, 72 + i * 8) }
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), t])
  const head = Buffer.from([0xff, 0xe1, 0, 0]); head.writeUInt16BE(body.length + 2, 2)
  return Buffer.concat([head, body])
}

/** A w×h JPEG drawn by the browser (a dark top edge, so "upright" is visible), with the EXIF segment right after SOI. */
export async function exifJpeg(page: Page, w: number, h: number, orientation = 6): Promise<Buffer> {
  const b64 = await page.evaluate(async ({ w, h }) => {
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    const x = c.getContext('2d')!
    x.fillStyle = '#9cf'; x.fillRect(0, 0, w, h)
    x.fillStyle = '#123'; x.fillRect(0, 0, w, h / 10)
    x.fillStyle = '#f60'; x.fillRect(w / 3, h / 3, w / 3, h / 3)
    const blob: Blob = await new Promise(r => c.toBlob(b => r(b!), 'image/jpeg', 0.8))
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let s = ''
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return btoa(s)
  }, { w, h })
  const jpg = Buffer.from(b64, 'base64')
  return Buffer.concat([jpg.subarray(0, 2), exifApp1(orientation), jpg.subarray(2)])
}

/** A 1×1, two-frame animated GIF (NETSCAPE loop extension). */
export function animatedGif(): Buffer {
  const frame = [0x21, 0xf9, 0x04, 0x04, 0x0a, 0x00, 0x00, 0x00, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0x02, 0x02, 0x44, 0x01, 0x00]
  return Buffer.from([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 0, 1, 0, 0x80, 0, 0, 0xff, 0xff, 0xff, 0, 0, 0,
    0x21, 0xff, 0x0b, ...Buffer.from('NETSCAPE2.0', 'latin1'), 0x03, 0x01, 0x00, 0x00, 0x00,
    ...frame, ...frame, 0x3b,
  ])
}

/** A JPEG's frame size and whether it holds an EXIF segment (and GPS bytes in it). */
export function jpegInfo(b: Buffer): { width: number; height: number; exif: boolean; gps: boolean } {
  let i = 2, width = 0, height = 0, exif = false, gps = false
  while (i + 4 <= b.length && b[i] === 0xff) {
    const m = b[i + 1]!
    if (m === 0xd9 || m === 0xda) break
    const len = b.readUInt16BE(i + 2)
    if (m === 0xe1 && b.toString('latin1', i + 4, i + 10) === 'Exif\0\0') { exif = true; if (b.subarray(i + 4, i + 2 + len).includes(Buffer.from([0x88, 0x25]))) gps = true }
    if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf)) { height = b.readUInt16BE(i + 5); width = b.readUInt16BE(i + 7) }
    i += 2 + len
  }
  return { width, height, exif, gps }
}
