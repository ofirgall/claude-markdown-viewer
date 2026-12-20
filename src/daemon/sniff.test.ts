import { describe, expect, it } from 'vitest'
import { sniff } from './sniff.ts'
import * as fx from './attachment-fixtures.ts'

describe('sniff', () => {
  it('identifies each kind from bytes, with dimensions', () => {
    expect(sniff(fx.png(4, 3))).toMatchObject({ ok: true, kind: 'image', mediaType: 'image/png', ext: 'png', width: 4, height: 3 })
    expect(sniff(fx.jpeg(640, 480))).toMatchObject({ ok: true, kind: 'image', mediaType: 'image/jpeg', ext: 'jpg', width: 640, height: 480 })
    expect(sniff(fx.gif(5, 6))).toMatchObject({ ok: true, kind: 'image', mediaType: 'image/gif', width: 5, height: 6 })
    expect(sniff(fx.webp(32, 16))).toMatchObject({ ok: true, kind: 'image', mediaType: 'image/webp', width: 32, height: 16 })
    expect(sniff(fx.pdf())).toMatchObject({ ok: true, kind: 'pdf', mediaType: 'application/pdf', ext: 'pdf' })
    expect(sniff(fx.heic())).toMatchObject({ ok: true, kind: 'image', heic: true })
  })

  it('reads WebP lossless and extended sizes', () => {
    const l = Buffer.alloc(30); l.write('RIFF', 0, 'latin1'); l.write('WEBP', 8, 'latin1'); l.write('VP8L', 12, 'latin1'); l[20] = 0x2f
    const w = 100 - 1, h = 50 - 1
    l[21] = w & 0xff; l[22] = ((w >> 8) & 0x3f) | ((h & 3) << 6); l[23] = (h >> 2) & 0xff; l[24] = (h >> 10) & 0x0f
    expect(sniff(l)).toMatchObject({ kind: 'image', width: 100, height: 50 })
    const x = Buffer.alloc(30); x.write('RIFF', 0, 'latin1'); x.write('WEBP', 8, 'latin1'); x.write('VP8X', 12, 'latin1')
    x.writeUIntLE(1999, 24, 3); x.writeUIntLE(999, 27, 3)
    expect(sniff(x)).toMatchObject({ width: 2000, height: 1000 })
  })

  it('decides by content, not name: a Mach-O is refused', () => {
    expect(sniff(fx.machO())).toMatchObject({ ok: false, reason: 'binary' })
  })

  it('accepts an extensionless log and SVG as text, never as an image', () => {
    expect(sniff(fx.log())).toMatchObject({ ok: true, kind: 'text', mediaType: 'text/plain', ext: 'txt' })
    expect(sniff(fx.svg())).toMatchObject({ ok: true, kind: 'text', mediaType: 'text/plain' })
    expect(sniff(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('bom text')]))).toMatchObject({ ok: true, kind: 'text' })
  })

  it('refuses UTF-16, NUL bytes, invalid UTF-8, an empty file and an AVIF/MP4 container', () => {
    expect(sniff(fx.utf16())).toMatchObject({ ok: false, reason: 'utf16' })
    expect(sniff(Buffer.from('a\0b'))).toMatchObject({ ok: false, reason: 'binary' })
    expect(sniff(Buffer.from([0x68, 0x69, 0xff, 0xfe, 0x20]))).toMatchObject({ ok: false })
    expect(sniff(Buffer.alloc(0))).toMatchObject({ ok: false, reason: 'empty' })
    const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(16)])
    expect(sniff(mp4)).toMatchObject({ ok: false, reason: 'binary' })
  })
})
