import { describe, expect, test } from 'vitest'
import { Decoder, Ext, MAX_BYTES, MsgpackError, encode } from './msgpack.ts'

const one = (b: Buffer) => { const out = new Decoder().push(b); expect(out).toHaveLength(1); return out[0] }
const trip = (v: unknown) => one(encode(v))
const hex = (s: string) => Buffer.from(s.replaceAll(' ', ''), 'hex')

describe('round trips', () => {
  test('scalars and containers', () => {
    for (const v of [null, true, false, 0, 1.5, -0.25, 1e300, Infinity, '', 'a', 'שלום 中', [], {}, [1, [2, [null]]], { a: { b: [] } }])
      expect(trip(v)).toEqual(v)
    expect(trip(NaN)).toBeNaN()
    expect(trip(undefined)).toBeNull()
    expect(trip({ a: undefined, b: 1 })).toEqual({ b: 1 })
    expect(trip(new Map([['k', 1]]))).toEqual({ k: 1 })
  })

  test('integers at every size boundary', () => {
    const cases: [number, number][] = [
      [127, 1], [128, 2], [255, 2], [256, 3], [65535, 3], [65536, 5], [4294967295, 5], [4294967296, 9], [Number.MAX_SAFE_INTEGER, 9],
      [-32, 1], [-33, 2], [-128, 2], [-129, 3], [-32768, 3], [-32769, 5], [-2147483648, 5], [-2147483649, 9], [Number.MIN_SAFE_INTEGER, 9],
    ]
    for (const [v, size] of cases) { expect(encode(v)).toHaveLength(size); expect(trip(v)).toBe(v) }
  })

  test('64-bit integers beyond a double stay exact', () => {
    for (const v of [2n ** 63n - 1n, -(2n ** 63n), 2n ** 64n - 1n, 2n ** 53n]) expect(trip(v)).toBe(v)
    expect(trip(5n)).toBe(5)
    expect(() => encode(2n ** 64n)).toThrow(MsgpackError)
    expect(() => encode(-(2n ** 63n) - 1n)).toThrow(MsgpackError)
  })

  test('formats only others write', () => {
    expect(one(hex('ca 3fc00000'))).toBe(1.5)
    expect(one(hex('d3 0000000000000005'))).toBe(5)
  })

  test('str, bin, array and map at every size class', () => {
    for (const [len, head] of [[31, 1], [32, 2], [255, 2], [256, 3], [65535, 3], [65536, 5]] as const) {
      const s = 'x'.repeat(len)
      expect(encode(s)).toHaveLength(head + len)
      expect(trip(s)).toBe(s)
    }
    for (const len of [0, 255, 256, 65535, 65536]) {
      const b = Buffer.alloc(len, 7)
      expect(trip(b)).toEqual(b)
    }
    for (const len of [15, 16, 65535, 65536]) {
      const a = Array.from({ length: len }, (_, i) => i % 100)
      expect(trip(a)).toEqual(a)
      const m = Object.fromEntries(a.map((_, i) => [`k${i}`, i]))
      expect(trip(m)).toEqual(m)
    }
  })

  test('extensions keep type and bytes at every size class', () => {
    for (const len of [0, 1, 2, 3, 4, 8, 16, 17, 255, 256, 65536]) {
      for (const type of [0, 2, -1]) {
        const e = new Ext(type, Buffer.alloc(len, 9))
        expect(trip(e)).toEqual(e)
        expect(encode(trip(e))).toEqual(encode(e))
      }
    }
  })

  test('nvim handles: ext 0, 1, 2 around an integer', () => {
    const win = one(hex('d4 01 05')) as Ext
    expect([win.type, win.id]).toEqual([1, 5])
    expect(encode(win)).toEqual(hex('d4 01 05'))
    expect((one(hex('c7 03 02 cd 03e8')) as Ext).id).toBe(1000)
  })

  test('a __proto__ key is only a key', () => {
    const m = one(hex('81 a9 5f5f70726f746f5f5f 01')) as Record<string, unknown>
    expect(Object.getPrototypeOf(m)).toBe(Object.prototype)
    expect(Object.keys(m)).toEqual(['__proto__'])
  })

  test('surrogate pairs, and bad UTF-8 is replaced', () => {
    for (const s of ['😀', '👩‍👩‍👧', 'a\u{10FFFF}b']) expect(trip(s)).toBe(s)
    expect(trip('\ud800x')).toBe('\ufffdx')
    expect(one(hex('a3 ff 61 c3'))).toBe('\ufffda\ufffd')
  })
})

describe('streams', () => {
  const messages = [
    [1, 7, null, ['line 😀', 'x'.repeat(40), 'y'.repeat(300)]],
    [2, 'redraw', [['grid_line', [2, 0, 0, [['a'], ['中', 3, 2]]]], ['win_pos', [2, new Ext(1, Buffer.from([3]))]]]],
    [-40000, 2n ** 60n, 1.25, Buffer.from([1, 2, 3]), {}, [], { nested: { deep: [true, false, null] } }],
    'tail',
  ]
  const stream = Buffer.concat(messages.map(m => encode(m)))

  test('every split point', () => {
    for (let i = 0; i <= stream.length; i++) {
      const d = new Decoder()
      expect([...d.push(stream.subarray(0, i)), ...d.push(stream.subarray(i))]).toEqual(messages)
    }
  })

  test('byte by byte', () => {
    const d = new Decoder()
    const out: unknown[] = []
    for (const b of stream) out.push(...d.push(Buffer.from([b])))
    expect(out).toEqual(messages)
  })

  test('a big message in small chunks is not decoded again for each', () => {
    const big = encode([Array.from({ length: 200_000 }, (_, i) => ['row', i]), 'z'.repeat(4_000_000)])
    const d = new Decoder()
    const began = Date.now()
    let out: unknown[] = []
    for (let i = 0; i < big.length; i += 512) out = out.concat(d.push(big.subarray(i, i + 512)))
    expect(out).toHaveLength(1)
    expect(Date.now() - began).toBeLessThan(5000) // quadratic would be minutes
  })

  test('corrupt input throws, and keeps throwing', () => {
    const d = new Decoder()
    expect(() => d.push(hex('92 01 c1'))).toThrow(/invalid type byte/)
    expect(() => d.push(encode(1))).toThrow(MsgpackError)
    expect(() => new Decoder().push(hex('db ffffffff'))).toThrow(MsgpackError)
    expect(() => new Decoder().push(hex('c6 ffffffff'))).toThrow(MsgpackError)
    expect(() => new Decoder().push(hex('dd ffffffff'))).toThrow(MsgpackError)
    expect(() => new Decoder().push(Buffer.alloc(1000, 0x91))).toThrow(/deeply/)
    expect(() => new Decoder().push(hex('81 90 01'))).toThrow(/map key/)
    expect(MAX_BYTES).toBeGreaterThan(1_000_000)
  })

  test('what cannot be encoded throws', () => {
    expect(() => encode(() => 1)).toThrow(MsgpackError)
    const cycle: unknown[] = []
    cycle.push(cycle)
    expect(() => encode(cycle)).toThrow(MsgpackError)
  })
})
