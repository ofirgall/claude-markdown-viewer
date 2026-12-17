import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSseParser, fetchEvents } from './fetch-events'
import { connectEvents } from './sse'
import type { Transport } from './transport'

// Text as the daemon writes it (daemon/sse.ts): `retry`, the version frame, id'd events, `: ping` heartbeats.
const OPEN = 'retry: 2000\nevent: version\ndata: {"assets":"abc"}\n\n'
const TURN = 'id: 5\nevent: turn\ndata: {"n":2,"rev":1}\n\n'
const LIVE = 'id: 6\nevent: live\ndata: {"n":2,"rev":2,"fromItem":0,"items":[]}\n\n'
const PING = ': ping\n\n'

type Ev = [string, string, string | undefined]
const parse = (chunks: string[]): Ev[] => {
  const out: Ev[] = []
  const p = createSseParser((t, d, i) => out.push([t, d, i]))
  chunks.forEach(c => p.push(c))
  return out
}

describe('createSseParser', () => {
  it('parses the daemon stream: retry and heartbeats are not events, ids stick', () => {
    expect(parse([OPEN + TURN + PING + LIVE])).toEqual([
      ['version', '{"assets":"abc"}', undefined],
      ['turn', '{"n":2,"rev":1}', '5'],
      ['live', '{"n":2,"rev":2,"fromItem":0,"items":[]}', '6'],
    ])
  })
  it('gives the same result however the text is cut, even inside a line or a CRLF', () => {
    const all = OPEN + TURN + PING + LIVE
    const want = parse([all])
    for (let i = 1; i < all.length; i++) expect(parse([all.slice(0, i), all.slice(i)])).toEqual(want)
    expect(parse(all.split(''))).toEqual(want)
    const crlf = all.replace(/\n/g, '\r\n')
    for (let i = 1; i < crlf.length; i++) expect(parse([crlf.slice(0, i), crlf.slice(i)])).toEqual(want)
  })
  it('joins multi-line data with newlines', () => {
    expect(parse(['event: draft\ndata: {"a":1,\ndata: "b":2}\n\n'])).toEqual([['draft', '{"a":1,\n"b":2}', undefined]])
  })
  it('handles a bare field name, no space after the colon, a BOM, and a missing event name', () => {
    expect(parse(['\uFEFFdata:x\ndata\ndata: y\n\n'])).toEqual([['message', 'x\n\ny', undefined]])
  })
  it('dispatches nothing without data, and drops an unfinished event', () => {
    expect(parse(['event: turn\n\n', 'id: 3\n\n', 'event: turn\ndata: {}'])).toEqual([])
  })
  it('keeps an id sent in an event without data for the next one', () => {
    expect(parse(['id: 9\n\ndata: {}\n\n'])).toEqual([['message', '{}', '9']])
  })
})

/** A response whose body the test feeds and ends or breaks by hand. */
function stream() {
  const enc = new TextEncoder()
  let c!: ReadableStreamDefaultController<Uint8Array>
  const body = new ReadableStream<Uint8Array>({ start: k => { c = k } })
  return { res: new Response(body, { headers: { 'content-type': 'text/event-stream' } }), send: (s: string) => c.enqueue(enc.encode(s)), end: () => c.close(), fail: () => c.error(new Error('reset')) }
}
const tick = () => new Promise(r => setTimeout(r, 0))

describe('fetchEvents', () => {
  it('delivers events, reports live, and sends the stream request through the given fetch', async () => {
    const s = stream()
    const f = vi.fn(async (_p: string, _i?: RequestInit) => s.res)
    const got: Ev[] = [], st: string[] = []
    fetchEvents(f)('events?since=4', (t, d, i) => got.push([t, d, i]), x => st.push(x))
    await tick()
    expect(f.mock.calls[0]![0]).toBe('events?since=4')
    expect(new Headers(f.mock.calls[0]![1]!.headers).get('accept')).toBe('text/event-stream')
    s.send(OPEN + PING + TURN.slice(0, 10)); await tick()
    s.send(TURN.slice(10)); await tick()
    expect(st).toEqual(['live'])
    expect(got.map(g => g[0])).toEqual(['version', 'turn'])
  })
  it('reports offline when the stream ends, breaks, or the response is an error', async () => {
    for (const mk of [
      async () => { const s = stream(); queueMicrotask(() => s.end()); return s.res },
      async () => { const s = stream(); queueMicrotask(() => s.fail()); return s.res },
      async () => new Response('no', { status: 401 }),
      async () => { throw new TypeError('network') },
    ]) {
      const st: string[] = []
      fetchEvents(mk)('events', () => {}, x => st.push(x))
      await tick(); await tick()
      expect(st.at(-1)).toBe('offline')
      expect(st.filter(x => x === 'offline')).toHaveLength(1)
    }
  })
  it('unsubscribing aborts the request and stays silent', async () => {
    const s = stream()
    let signal!: AbortSignal
    const st: string[] = []
    const off = fetchEvents(async (_p, i) => { signal = i!.signal!; return s.res })('events', () => {}, x => st.push(x))
    await tick()
    off()
    expect(signal.aborted).toBe(true)
    await tick()
    expect(st).toEqual(['live'])
  })
  it('a throwing listener does not break the stream', async () => {
    const s = stream()
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const got: string[] = []
    fetchEvents(async () => s.res)('events', t => { got.push(t); if (t === 'version') throw new Error('boom') }, () => {})
    await tick()
    s.send(OPEN + TURN); await tick()
    expect(got).toEqual(['version', 'turn'])
    spy.mockRestore()
  })
})

describe('connectEvents over a fetch stream', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('reconnects after a dropped connection with since= the last seq, and keeps the version check', async () => {
    const conns: ReturnType<typeof stream>[] = []
    const paths: string[] = []
    const transport: Transport = {
      fetch: async () => { throw new Error('unused') },
      events: fetchEvents(async p => { paths.push(p); const s = stream(); conns.push(s); return s.res }),
    }
    const turns: unknown[] = []
    const status: string[] = []
    const reload = vi.fn()
    const c = connectEvents(transport, { since: 3, reload, minDelay: 100, maxDelay: 1000, onStatus: s => status.push(s), handlers: { turn: d => turns.push(d) } })
    await vi.advanceTimersByTimeAsync(0)
    conns[0]!.send(OPEN + TURN); await vi.advanceTimersByTimeAsync(0)
    expect(turns).toEqual([{ n: 2, rev: 1 }])
    expect(c.lastSeq()).toBe(5)
    conns[0]!.fail(); await vi.advanceTimersByTimeAsync(0)
    expect(status).toEqual(['connecting', 'live', 'offline'])
    await vi.advanceTimersByTimeAsync(100)
    expect(paths).toEqual(['events?since=3', 'events?since=5'])
    // the new connection delivers the missed live event, and the same asset hash does not reload
    conns[1]!.send(OPEN + LIVE); await vi.advanceTimersByTimeAsync(0)
    expect(c.lastSeq()).toBe(6)
    expect(reload).not.toHaveBeenCalled()
    // a clean end (server closed) also reconnects, backing off while it keeps failing
    conns[1]!.end(); await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(100)
    expect(paths.at(-1)).toBe('events?since=6')
    conns[2]!.send('retry: 2000\nevent: version\ndata: {"assets":"NEW"}\n\n'); await vi.advanceTimersByTimeAsync(0)
    expect(reload).toHaveBeenCalledOnce()
    c.close()
    const n = paths.length
    await vi.advanceTimersByTimeAsync(5000)
    expect(paths.length).toBe(n)
  })
})
