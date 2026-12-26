// Terminal images for the page's specs (terminal-prompt-images 4.x). The page side only: the images are uploaded through the
// daemon's real attachments route, and each turn's JSON is rewritten on its way to the page so it lists them as the daemon
// will list a terminal prompt's images: with `mark` and the name `Image #N`.
import zlib from 'node:zlib'
import type { Page } from './test'
import type { Attachment } from '../src/shared/model'
import type { DaemonHandle } from './daemon'

/** A solid-colour RGB PNG with a darker band. */
export function png(w: number, h: number, rgb: [number, number, number]): Buffer {
  const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
  const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 0xff]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const chunk = (type: string, data: Buffer) => {
    const t = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
    const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(t))
    return Buffer.concat([len, t, sum])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  const rows = Array.from({ length: h }, (_, y) => {
    const row = Buffer.alloc(1 + w * 3)
    for (let x = 0; x < w; x++) row.set(y > h * 0.4 && y < h * 0.6 ? rgb.map(v => v >> 1) : rgb, 1 + x * 3)
    return row
  })
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))])
}

/** Upload an image to a session the daemon already has. */
export async function upload(d: DaemonHandle, session: string, body: Buffer, name = 'pasted.png'): Promise<Attachment> {
  const r = await fetch(`http://127.0.0.1:${d.port}/api/s/${session}/attachments?name=${encodeURIComponent(name)}`, {
    method: 'POST', headers: { authorization: `Bearer ${d.token}`, 'content-type': 'application/octet-stream' }, body,
  })
  if (r.status !== 201) throw new Error(`upload: ${r.status} ${await r.text()}`)
  const a = (await r.json()) as Attachment
  return { id: a.id, name: a.name, kind: a.kind, mediaType: a.mediaType, size: a.size }
}

/** The attachment as a turn lists a terminal image under `[Image #mark]`. */
export const terminal = (a: Attachment, mark: number): Attachment => ({ ...a, name: `Image #${mark}`, mark })

/** Every turn the page fetches also lists `of()[turn number]`. `of` is read at each fetch, so a test can change it later. */
export async function listImages(page: Page, of: () => Record<number, Attachment[]>): Promise<void> {
  await page.route(/\/t\/\d+(\?[^/]*)?$/, async route => {
    const res = await route.fetch()
    if (res.status() !== 200) return route.fulfill({ response: res })
    const turn = await res.json()
    const extra = of()[turn.n]
    if (extra) turn.attachments = [...(turn.attachments ?? []), ...extra]
    await route.fulfill({ response: res, json: turn })
  })
}
