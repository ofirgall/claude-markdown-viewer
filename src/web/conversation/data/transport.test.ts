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
