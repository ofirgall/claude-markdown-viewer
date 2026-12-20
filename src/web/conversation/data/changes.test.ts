import { describe, expect, it } from 'vitest'
import { createChanges } from './changes'
import type { Transport } from './transport'

/** A transport that records each request and answers when the test says so. */
function fake(answer: (path: string) => Response = () => new Response(JSON.stringify({ n: 1, rev: 3, files: [] }), { status: 200 })) {
  const calls: string[] = []
  const gates: (() => void)[] = []
  let hold = false
  const t: Transport = {
    fetch: (path, init) => {
      calls.push(`${path}|${(init?.cache as string) ?? ''}`)
      if (!hold) return Promise.resolve(answer(path))
      return new Promise(r => gates.push(() => r(answer(path))))
    },
    events: () => () => {},
  }
  return { t, calls, hold: (v: boolean) => { hold = v }, release: () => { while (gates.length) gates.shift()!() } }
}
const tick = () => new Promise(r => setTimeout(r, 0))

describe('change fetches (U5)', () => {
  it('fetches a sealed turn at a rev once (LRU), the live turn every time with no-cache', async () => {
    const f = fake()
    const c = createChanges(f.t)
    const a = await c.turnChanges(4, 9)
    const b = await c.turnChanges(4, 9)
    expect(a).toEqual({ ok: true, data: { n: 1, rev: 3, files: [] } })
    expect(b).toEqual(a)
    expect(f.calls).toEqual(['changes/t/4?rev=9|'])
    await c.turnChanges(5)
    await c.turnChanges(5)
    expect(f.calls.slice(1)).toEqual(['changes/t/5|no-cache', 'changes/t/5|no-cache'])
  })

  it('shares one request between callers while it is in flight', async () => {
    const f = fake()
    f.hold(true)
    const c = createChanges(f.t)
    const p = Promise.all([c.fileChanges('/a b.ts'), c.fileChanges('/a b.ts')])
    await tick()
    f.release()
    const [x, y] = await p
    expect(x).toEqual(y)
    expect(f.calls).toEqual(['changes/file?path=%2Fa%20b.ts|no-cache'])
  })

  it('runs at most 4 at a time; a request cancelled before it started never reaches the transport', async () => {
    const f = fake()
    f.hold(true)
    const c = createChanges(f.t)
    const ctl = new AbortController()
    const started = [1, 2, 3, 4].map(i => c.gitFile('head', `f${i}`))
    const late = c.gitFile('branch', 'late.ts', { signal: ctl.signal, full: true })
    await tick()
    expect(f.calls).toHaveLength(4)
    ctl.abort()
    expect(await late).toMatchObject({ ok: false, kind: 'cancelled' })
    f.release()
    await Promise.all(started)
    await tick()
    f.release()
    expect(f.calls.some(x => x.includes('late.ts'))).toBe(false)
    expect(f.calls[0]).toBe('git/file?base=head&path=f1|no-cache')
  })

  it('maps a 404 to unavailable and other failures to error', async () => {
    const f = fake(p => (p.startsWith('git?') ? new Response('nope', { status: 404 }) : new Response('x', { status: 500 })))
    const c = createChanges(f.t)
    expect(await c.gitSummary('head')).toMatchObject({ ok: false, kind: 'unavailable', status: 404 })
    expect(await c.turnChanges(1, undefined, { path: 'a', full: true, ctx: 'all' })).toMatchObject({ ok: false, kind: 'error', status: 500 })
    expect(f.calls[1]).toBe('changes/t/1?path=a&full=1&ctx=all|no-cache')
    const broken: Transport = { fetch: () => Promise.reject(new TypeError('offline')), events: () => () => {} }
    expect(await createChanges(broken).gitSummary('branch')).toMatchObject({ ok: false, kind: 'error' })
  })
})
