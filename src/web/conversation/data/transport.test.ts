import { describe, expect, it, vi } from 'vitest'
import { sameOrigin, SSE_NAMES } from './transport'

class FakeES {
  static last: FakeES
  listeners = new Map<string, (e: Event) => void>()
  onopen: (() => void) | null = null
  onerror: (() => void) | null = null
  closed = false
  constructor(public url: string) { FakeES.last = this }
  addEventListener(n: string, f: (e: Event) => void) { this.listeners.set(n, f) }
  close() { this.closed = true }
  emit(name: string, data: string, lastEventId = '') { this.listeners.get(name)?.({ data, lastEventId } as unknown as Event) }
}
const ES = FakeES as unknown as typeof EventSource

describe('sameOrigin paths', () => {
  const calls: [string, RequestInit | undefined][] = []
  const t = sameOrigin('a b/1', { fetch: (async (u: string, i?: RequestInit) => { calls.push([u, i]); return new Response('') }) as unknown as typeof fetch })
  it('builds /api/s/<id>/<path> with the id encoded and the query kept', async () => {
    await t.fetch('t/3?rev=2')
    await t.fetch('/index')
    await t.fetch('file?path=' + encodeURIComponent('a b.md'))
    expect(calls.map(c => c[0])).toEqual(['/api/s/a%20b%2F1/t/3?rev=2', '/api/s/a%20b%2F1/index', '/api/s/a%20b%2F1/file?path=a%20b.md'])
  })
  it('marks reads and writes with X-MDP (guarded reads such as draft refuse without it), keeping the caller headers', async () => {
    calls.length = 0
    await t.fetch('draft')
    await t.fetch('draft', { method: 'POST', body: '{}', headers: { 'content-type': 'application/json' }, keepalive: true })
    expect(new Headers(calls[0]![1]!.headers).get('x-mdp')).toBe('1')
    expect(calls[0]![1]!.credentials).toBe('same-origin')
    const init = calls[1]![1]!
    const h = new Headers(init.headers)
    expect(h.get('x-mdp')).toBe('1')
    expect(h.get('content-type')).toBe('application/json')
    expect(init.credentials).toBe('same-origin')
    expect(init.keepalive).toBe(true)
  })
})

describe('sameOrigin events', () => {
  it('opens an EventSource at the events path and delivers named events with their id', () => {
    const t = sameOrigin('s1', { EventSource: ES })
    const got: unknown[] = []
    const states: string[] = []
    t.events('events?since=7', (...a) => got.push(a), s => states.push(s))
    const es = FakeES.last
    expect(es.url).toBe('/api/s/s1/events?since=7')
    expect([...es.listeners.keys()].sort()).toEqual([...SSE_NAMES].sort())
    expect(SSE_NAMES).toContain('worktree')
    es.onopen!()
    es.emit('turn', '{"n":1,"rev":2}', '8')
    es.emit('version', '{"assets":"x"}')
    expect(got).toEqual([['turn', '{"n":1,"rev":2}', '8'], ['version', '{"assets":"x"}', undefined]])
    expect(states).toEqual(['live'])
  })
  it('listens for the controls event (composer-controls)', () => {
    expect(SSE_NAMES).toContain('controls')
    const t = sameOrigin('s1', { EventSource: ES })
    const got: unknown[] = []
    t.events('events', (...a) => got.push(a), () => {})
    FakeES.last.emit('controls', '{"available":false}', '9')
    expect(got).toEqual([['controls', '{"available":false}', '9']])
  })
  it('listens for the agent and agents events (subagent-view)', () => {
    expect(SSE_NAMES).toContain('agent')
    expect(SSE_NAMES).toContain('agents')
    const t = sameOrigin('s1', { EventSource: ES })
    const got: unknown[] = []
    t.events('events', (...a) => got.push(a), () => {})
    FakeES.last.emit('agents', '{"agents":[]}')
    FakeES.last.emit('agent', '{"id":"a1"}')
    expect(got).toEqual([['agents', '{"agents":[]}', undefined], ['agent', '{"id":"a1"}', undefined]])
  })
  it('reports offline and closes on error; unsubscribe closes and silences', () => {
    const t = sameOrigin('s1', { EventSource: ES })
    const on = vi.fn(), st = vi.fn()
    t.events('events', on, st)
    const a = FakeES.last
    a.onerror!()
    expect(a.closed).toBe(true)
    expect(st).toHaveBeenCalledWith('offline')
    const st2 = vi.fn()
    const off = t.events('events', on, st2)
    const b = FakeES.last
    off()
    expect(b.closed).toBe(true)
    b.onopen!(); b.emit('turn', '{}'); b.onerror!()
    expect(st2).not.toHaveBeenCalled()
    expect(on).not.toHaveBeenCalled()
  })
})

class FakeXHR {
  static last: FakeXHR
  method = ''; url = ''; headers: Record<string, string> = {}; body: unknown; responseType = ''; withCredentials = true
  status = 0; statusText = ''; responseText = ''; resHeaders = ''
  upload: { onprogress: ((e: ProgressEvent) => void) | null } = { onprogress: null }
  onload: (() => void) | null = null; onerror: (() => void) | null = null; onabort: (() => void) | null = null; ontimeout: (() => void) | null = null
  aborted = false
  constructor() { FakeXHR.last = this }
  open(m: string, u: string) { this.method = m; this.url = u }
  setRequestHeader(k: string, v: string) { this.headers[k.toLowerCase()] = v }
  getAllResponseHeaders() { return this.resHeaders }
  send(b: unknown) { this.body = b }
  abort() { this.aborted = true; this.onabort?.() }
  progress(loaded: number, total: number, computable = true) { this.upload.onprogress?.({ loaded, total, lengthComputable: computable } as ProgressEvent) }
  answer(status: number, text: string, headers = 'content-type: application/json\r\n') { this.status = status; this.responseText = text; this.resHeaders = headers; this.onload?.() }
}
const XHR = FakeXHR as unknown as typeof XMLHttpRequest

describe('sameOrigin upload (prompt-attachments U3)', () => {
  const t = sameOrigin('s 1', { XMLHttpRequest: XHR })
  const blob = new Blob([new Uint8Array(10)], { type: 'image/png' })

  it('POSTs the blob unchanged to the session path with x-mdp and the blob type, and wraps the answer in a Response', async () => {
    const p = t.upload!('attachments?name=' + encodeURIComponent('a b.png'), blob)
    const x = FakeXHR.last
    expect([x.method, x.url]).toEqual(['POST', '/api/s/s%201/attachments?name=a%20b.png'])
    expect(x.headers).toEqual({ 'x-mdp': '1', 'content-type': 'image/png' })
    expect(x.body).toBe(blob)
    expect(x.withCredentials).toBe(false)
    x.answer(201, '{"id":"x"}')
    const r = await p
    expect(r.status).toBe(201)
    expect(r.headers.get('content-type')).toBe('application/json')
    expect(await r.json()).toEqual({ id: 'x' })
  })

  it('reports progress (the blob size when the total is not computable)', async () => {
    const seen: [number, number][] = []
    const p = t.upload!('attachments?name=a', blob, { onProgress: (s, n) => seen.push([s, n]) })
    FakeXHR.last.progress(4, 10)
    FakeXHR.last.progress(7, 0, false)
    FakeXHR.last.answer(201, '{}')
    await p
    expect(seen).toEqual([[4, 10], [7, 10]])
  })

  it('an error status resolves (the caller reads it); a network error rejects with a TypeError', async () => {
    const p = t.upload!('attachments?name=a', blob)
    FakeXHR.last.answer(415, '{"error":"unsupported"}')
    expect((await p).status).toBe(415)
    const q = t.upload!('attachments?name=a', blob)
    FakeXHR.last.onerror!()
    await expect(q).rejects.toBeInstanceOf(TypeError)
  })

  it('the signal aborts the request and rejects with an AbortError; an already aborted signal sends nothing', async () => {
    const ac = new AbortController()
    const p = t.upload!('attachments?name=a', blob, { signal: ac.signal })
    const x = FakeXHR.last
    ac.abort()
    expect(x.aborted).toBe(true)
    await expect(p).rejects.toMatchObject({ name: 'AbortError' })
    const before = FakeXHR.last
    await expect(t.upload!('attachments?name=a', blob, { signal: ac.signal })).rejects.toMatchObject({ name: 'AbortError' })
    expect(FakeXHR.last).toBe(before)
  })
})
