// MessagePack for nvim's RPC (composer-nvim D5), Node built-ins only: `encode(value)` and a `Decoder` fed with stdout chunks.
//
// The decoder never parses the same item twice: finished values stay on a stack of open containers, and chunks of one long
// string are only joined once all of it is here, so a big paste or a full redraw split over many reads stays linear.
//
// str is read as UTF-8 with U+FFFD for bad bytes (nvim sends buffer bytes as str, so bad bytes are not a corrupt stream).

/** An extension value. nvim's handles are ext 0 (buffer), 1 (window), 2 (tabpage); they encode back as they came. */
export class Ext {
  readonly type: number
  readonly data: Buffer
  constructor(type: number, data: Uint8Array) { this.type = type; this.data = Buffer.from(data) }
  /** the handle number: the data is itself a msgpack integer */
  get id(): number { return Number(new Decoder().push(this.data)[0]) }
}

export class MsgpackError extends Error {
  constructor(message: string) { super(`msgpack: ${message}`); this.name = 'MsgpackError' }
}

const MAX_DEPTH = 128
/** bytes of one str, bin or ext: far above any prompt, low enough that a garbage header cannot make us collect for ever */
export const MAX_BYTES = 64 * 1024 * 1024
export const MAX_ITEMS = 16 * 1024 * 1024

/** `undefined` object values are left out, as JSON does; a lone surrogate becomes U+FFFD. */
export function encode(value: unknown): Buffer {
  let buf = Buffer.allocUnsafe(256)
  let n = 0
  const room = (k: number) => {
    if (n + k <= buf.length) return
    const next = Buffer.allocUnsafe(Math.max(buf.length * 2, n + k))
    buf.copy(next, 0, 0, n)
    buf = next
  }
  const u8 = (tag: number, v: number) => { room(2); buf[n++] = tag; buf[n++] = v & 0xff }
  const u16 = (tag: number, v: number) => { room(3); buf[n++] = tag; n = buf.writeUInt16BE(v, n) }
  const u32 = (tag: number, v: number) => { room(5); buf[n++] = tag; n = buf.writeUInt32BE(v, n) }
  const one = (b: number) => { room(1); buf[n++] = b }
  const bytes = (b: Uint8Array) => { room(b.length); buf.set(b, n); n += b.length }
  /** header of a sized value: `fix` below `fixMax`, else 8 (when the format has one), 16 or 32 bits */
  const head = (len: number, fix: number, fixMax: number, t8: number, t16: number, t32: number) => {
    if (len < fixMax) one(fix | len)
    else if (t8 && len <= 0xff) u8(t8, len)
    else if (len <= 0xffff) u16(t16, len)
    else u32(t32, len)
  }
  const big = (v: bigint) => {
    room(9)
    if (v >= 0n) { buf[n++] = 0xcf; n = buf.writeBigUInt64BE(v, n) }
    else { buf[n++] = 0xd3; n = buf.writeBigInt64BE(v, n) }
  }
  const int = (v: number) => {
    if (v >= 0) {
      if (v < 0x80) one(v)
      else if (v <= 0xff) u8(0xcc, v)
      else if (v <= 0xffff) u16(0xcd, v)
      else if (v <= 0xffffffff) u32(0xce, v)
      else big(BigInt(v))
    } else if (v >= -32) one(v & 0xff)
    else if (v >= -0x80) u8(0xd0, v)
    else if (v >= -0x8000) u16(0xd1, v & 0xffff)
    else if (v >= -0x80000000) u32(0xd2, v >>> 0)
    else big(BigInt(v))
  }
  const put = (v: unknown, depth: number): void => {
    if (depth > MAX_DEPTH) throw new MsgpackError('nested too deeply (a cycle?)')
    if (v === null || v === undefined) one(0xc0)
    else if (typeof v === 'boolean') one(v ? 0xc3 : 0xc2)
    else if (typeof v === 'number') {
      if (Number.isSafeInteger(v)) int(v)
      else { room(9); buf[n++] = 0xcb; n = buf.writeDoubleBE(v, n) }
    } else if (typeof v === 'bigint') {
      if (v < -(1n << 63n) || v >= (1n << 64n)) throw new MsgpackError('integer out of the 64-bit range')
      big(v)
    } else if (typeof v === 'string') {
      const len = Buffer.byteLength(v)
      head(len, 0xa0, 32, 0xd9, 0xda, 0xdb)
      room(len); n += buf.write(v, n, 'utf8')
    } else if (v instanceof Uint8Array) {
      head(v.length, 0, 0, 0xc4, 0xc5, 0xc6)
      bytes(v)
    } else if (v instanceof Ext) {
      const len = v.data.length
      const fix = [1, 2, 4, 8, 16].indexOf(len)
      if (fix >= 0) one(0xd4 + fix)
      else head(len, 0, 0, 0xc7, 0xc8, 0xc9)
      one(v.type & 0xff)
      bytes(v.data)
    } else if (Array.isArray(v)) {
      head(v.length, 0x90, 16, 0, 0xdc, 0xdd)
      for (const x of v) put(x, depth + 1)
    } else if (typeof v === 'object') {
      const e = v instanceof Map ? [...v] : Object.entries(v).filter(x => x[1] !== undefined)
      head(e.length, 0x80, 16, 0, 0xde, 0xdf)
      for (const [k, x] of e) { put(k, depth + 1); put(x, depth + 1) }
    } else throw new MsgpackError(`cannot encode a ${typeof v}`)
  }
  put(value, 0)
  return buf.subarray(0, n)
}

interface Open { arr?: unknown[]; map?: Record<string, unknown>; left: number; key?: string }

export class Decoder {
  private chunks: Buffer[] = []
  private length = 0
  /** bytes the next item needs before it is worth looking again */
  private need = 1
  private stack: Open[] = []
  private failed?: MsgpackError

  /** Feed a chunk, get the messages it completes. Throws MsgpackError on corrupt input, and again on every later call. */
  push(chunk: Buffer): unknown[] {
    if (this.failed) throw this.failed
    this.chunks.push(chunk)
    this.length += chunk.length
    if (this.length < this.need) return []
    const buf = this.chunks.length === 1 ? this.chunks[0]! : Buffer.concat(this.chunks, this.length)
    const out: unknown[] = []
    let pos = 0
    try {
      for (;;) {
        const next = this.item(buf, pos, out)
        if (next < 0) { this.need = -next; break }
        pos = next
      }
    } catch (e) {
      this.chunks = []
      this.length = 0
      throw this.failed = e instanceof MsgpackError ? e : new MsgpackError((e as Error).message)
    }
    const rest = buf.subarray(pos)
    this.chunks = rest.length ? [rest] : []
    this.length = rest.length
    return out
  }

  /** Reads one scalar or one container header at `pos`: the position after it, or minus the bytes needed from `pos`. */
  private item(b: Buffer, pos: number, out: unknown[]): number {
    const have = b.length - pos
    if (have < 1) return -1
    const t = b[pos]!
    const done = (v: unknown, size: number) => { this.value(v, out); return pos + size }
    const str = (at: number, len: number) => {
      if (len > MAX_BYTES) throw new MsgpackError(`string of ${len} bytes`)
      return have < at + len ? -(at + len) : done(b.toString('utf8', pos + at, pos + at + len), at + len)
    }
    const bin = (at: number, len: number) => {
      if (len > MAX_BYTES) throw new MsgpackError(`binary of ${len} bytes`)
      return have < at + len ? -(at + len) : done(Buffer.from(b.subarray(pos + at, pos + at + len)), at + len)
    }
    const ext = (at: number, len: number) => {
      if (len > MAX_BYTES) throw new MsgpackError(`extension of ${len} bytes`)
      return have < at + 1 + len ? -(at + 1 + len) : done(new Ext(b.readInt8(pos + at), b.subarray(pos + at + 1, pos + at + 1 + len)), at + 1 + len)
    }
    const open = (size: number, count: number, isMap: boolean) => {
      if (count > MAX_ITEMS) throw new MsgpackError(`container of ${count} items`)
      if (!count) return done(isMap ? {} : [], size)
      if (this.stack.length >= MAX_DEPTH) throw new MsgpackError('nested too deeply')
      this.stack.push(isMap ? { map: {}, left: count } : { arr: [], left: count })
      return pos + size
    }
    if (t < 0x80) return done(t, 1)
    if (t >= 0xe0) return done(t - 0x100, 1)
    if (t < 0x90) return open(1, t & 0x0f, true)
    if (t < 0xa0) return open(1, t & 0x0f, false)
    if (t < 0xc0) return str(1, t & 0x1f)
    /** the fixed part of each format from 0xc0, tag included */
    const size = [1, 1, 1, 1, 2, 3, 5, 2, 3, 5, 5, 9, 2, 3, 5, 9, 2, 3, 5, 9, 1, 1, 1, 1, 1, 2, 3, 5, 3, 5, 3, 5][t - 0xc0]!
    if (have < size) return -size
    const p = pos + 1
    const wide = (v: bigint) => done(v >= BigInt(Number.MIN_SAFE_INTEGER) && v <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v, 9)
    switch (t) {
      case 0xc0: return done(null, 1)
      case 0xc2: return done(false, 1)
      case 0xc3: return done(true, 1)
      case 0xc4: return bin(2, b[p]!)
      case 0xc5: return bin(3, b.readUInt16BE(p))
      case 0xc6: return bin(5, b.readUInt32BE(p))
      case 0xc7: return ext(2, b[p]!)
      case 0xc8: return ext(3, b.readUInt16BE(p))
      case 0xc9: return ext(5, b.readUInt32BE(p))
      case 0xca: return done(b.readFloatBE(p), 5)
      case 0xcb: return done(b.readDoubleBE(p), 9)
      case 0xcc: return done(b[p]!, 2)
      case 0xcd: return done(b.readUInt16BE(p), 3)
      case 0xce: return done(b.readUInt32BE(p), 5)
      case 0xcf: return wide(b.readBigUInt64BE(p))
      case 0xd0: return done(b.readInt8(p), 2)
      case 0xd1: return done(b.readInt16BE(p), 3)
      case 0xd2: return done(b.readInt32BE(p), 5)
      case 0xd3: return wide(b.readBigInt64BE(p))
      case 0xd4: return ext(1, 1)
      case 0xd5: return ext(1, 2)
      case 0xd6: return ext(1, 4)
      case 0xd7: return ext(1, 8)
      case 0xd8: return ext(1, 16)
      case 0xd9: return str(2, b[p]!)
      case 0xda: return str(3, b.readUInt16BE(p))
      case 0xdb: return str(5, b.readUInt32BE(p))
      case 0xdc: return open(3, b.readUInt16BE(p), false)
      case 0xdd: return open(5, b.readUInt32BE(p), false)
      case 0xde: return open(3, b.readUInt16BE(p), true)
      case 0xdf: return open(5, b.readUInt32BE(p), true)
      default: throw new MsgpackError(`invalid type byte 0x${t.toString(16)}`)
    }
  }

  /** Puts a finished value into the innermost open container, closing every container it fills. */
  private value(v: unknown, out: unknown[]): void {
    for (;;) {
      const top = this.stack[this.stack.length - 1]
      if (!top) { out.push(v); return }
      if (top.arr) top.arr.push(v)
      else if (top.key === undefined) {
        if (typeof v === 'object' && !Buffer.isBuffer(v)) throw new MsgpackError('unusable map key')
        top.key = String(v)
        return
      } else {
        // defineProperty: a `__proto__` key is a key, not the prototype
        Object.defineProperty(top.map!, top.key, { value: v, enumerable: true, writable: true, configurable: true })
        top.key = undefined
      }
      if (--top.left) return
      this.stack.pop()
      v = top.arr ?? top.map
    }
  }
}
