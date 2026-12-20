import { describe, expect, it } from 'vitest'
import { createQueueClient, type QueueDeps } from './queue-client'

const tick = async (n = 40) => { for (let i = 0; i < n; i++) await Promise.resolve() }
const deferred = <T = unknown>() => { let resolve!: (v: T) => void, reject!: (e: unknown) => void; const promise = new Promise<T>((a, b) => { resolve = a; reject = b }); return { promise, resolve, reject } }

function rig(over: Partial<QueueDeps> = {}) {
  const posts: { path: string; body: any }[] = []
  const state = { fails: 0, status: 200 }
  const logs: string[] = []
  const deps: QueueDeps = {
    post: async (path, body) => { posts.push({ path, body }); if (state.fails > 0) { state.fails--; throw new Error('ECONNREFUSED') } return { status: state.status } },
    now: async () => 1234,
    log: l => logs.push(l),
    ...over,
  }
  return { client: createQueueClient(deps), posts, state, logs }
}
const states = (r: ReturnType<typeof rig>) => r.posts.map(p => p.body.state)

describe('queue client', () => {
  it('reports queued at once and entered when the submit resolves', async () => {
    const r = rig()
    const d = deferred()
    r.client.track('s1', 'do the thing', d.promise)
    await tick()
    expect(r.posts).toHaveLength(1)
    expect(r.posts[0]).toMatchObject({ path: '/queue', body: { session: 's1', state: 'queued', preview: 'do the thing', at: 1234, text: 'do the thing' } })
    expect(r.client.pendingIds('s1')).toHaveLength(1)
    d.resolve({ text: 'do the thing' })
    await tick()
    expect(states(r)).toEqual(['queued', 'entered'])
    expect(r.posts[1]!.body.id).toBe(r.posts[0]!.body.id)
    expect(r.client.pendingIds('s1')).toEqual([])
  })

  it('a text that ends in an attachment block is reported like any text: whole to put back, one-line preview', async () => {
    const block = '[Attached files — read each with the Read tool]\n- /data/sessions/s1/attachments/0123456789abcdef0123456789abcdef.png (image/png, shot.png)'
    const text = `look at this\n\n${block}`
    const r = rig()
    const d = deferred()
    r.client.track('s1', text, d.promise)
    await tick()
    expect(r.posts[0]).toMatchObject({ path: '/queue', body: { session: 's1', state: 'queued', text } })
    expect(r.posts[0]!.body.preview).toBe(text.replace(/\s+/g, ' ').trim().slice(0, 120))
    expect(Object.keys(r.posts[0]!.body).sort()).toEqual(['at', 'id', 'preview', 'session', 'state', 'text'])
    d.resolve({ text })
    await tick()
    expect(states(r)).toEqual(['queued', 'entered'])
  })

  it('a send that enters before it was reported leaves no trace', async () => {
    const r = rig({ now: () => new Promise(() => {}) })
    r.client.track('s1', 'quick', Promise.resolve({}))
    await tick()
    expect(r.posts).toEqual([])
    expect(r.client.pendingIds('s1')).toEqual([])
  })

  it('cuts the preview to ~120 characters on one line', async () => {
    const r = rig()
    r.client.track('s1', 'a\n\n  b '.repeat(60), new Promise(() => {}))
    await tick()
    const p = r.posts[0]!.body.preview as string
    expect(p.length).toBeLessThanOrEqual(120)
    expect(p).not.toMatch(/\n/)
  })

  it('a drop result is reported as dropped with its reason, a rejection as failed', async () => {
    const r = rig()
    r.client.track('s1', 'one', Promise.resolve({ drop: 'blocked by a hook' }))
    r.client.track('s1', 'two', Promise.reject(new Error('boom')))
    await tick()
    const dropped = r.posts.find(p => p.body.state === 'dropped')!.body
    expect(dropped).toMatchObject({ reason: 'blocked by a hook', text: 'one' })
    expect(r.posts.find(p => p.body.state === 'failed')!.body).toMatchObject({ reason: 'boom', text: 'two' })
    expect(r.client.pendingIds('s1')).toEqual([])
  })

  it('never lets entered overtake queued on the wire', async () => {
    const gate = deferred()
    const r = rig({ post: async (path, body: any) => { if (body.state === 'queued') await gate.promise; r.posts.push({ path, body }); return { status: 200 } } })
    const d = deferred()
    r.client.track('s1', 'x', d.promise)
    await tick()
    d.resolve({}) // enters while the queued report is still on its way
    await tick()
    expect(r.posts).toEqual([])
    gate.resolve(undefined)
    await tick()
    expect(states(r)).toEqual(['queued', 'entered'])
  })

  it('endSession drops what the session still has pending, once', async () => {
    const r = rig()
    const d = deferred()
    r.client.track('s1', 'waiting', d.promise)
    r.client.track('s2', 'other', new Promise(() => {}))
    await tick()
    await r.client.endSession('s1')
    const drops = r.posts.filter(p => p.body.state === 'dropped')
    expect(drops).toHaveLength(1)
    expect(drops[0]!.body).toMatchObject({ session: 's1', reason: 'session ended', text: 'waiting' })
    d.resolve({}) // the submit settling later reports nothing more
    await tick()
    expect(r.posts.filter(p => p.body.session === 's1')).toHaveLength(2)
    expect(r.client.pendingIds('s2')).toHaveLength(1)
  })

  it('a daemon that is down is logged, never thrown, and pending sends are reported again with the next one', async () => {
    const r = rig()
    r.state.fails = 1
    r.client.track('s1', 'first', new Promise(() => {}))
    await tick()
    expect(r.logs.some(l => l.includes('failed'))).toBe(true)
    r.client.track('s1', 'second', new Promise(() => {}))
    await tick()
    expect(r.posts.filter(p => p.body.state === 'queued').map(p => p.body.text)).toEqual(['first', 'second', 'first'])
  })

  it('a post that never answers does not hold the caller', async () => {
    const r = rig({ post: () => new Promise(() => {}), now: () => new Promise(() => {}) })
    expect(() => r.client.track('s1', 'x', Promise.resolve({}))).not.toThrow()
    await tick()
  })
})
