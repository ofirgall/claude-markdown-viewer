import { describe, expect, it, vi } from 'vitest'
import { AskHttpError, BACKOFF_MS, createAskClient, type AskDeps } from './ask-client'

const tick = async (n = 40) => { for (let i = 0; i < n; i++) await Promise.resolve() }
const Q = { id: 'toolu_1', kind: 'question' as const, payload: { questions: [] }, answerable: true }

type Wait = { path: string; push(s: string): void; end(): void; fail(e: Error): void }

function rig(over: Partial<AskDeps> = {}) {
  let time = 0
  const posts: { path: string; body: any }[] = []
  const waits: Wait[] = []
  const sleeps: number[] = []
  const state = { postFails: 0, postStatus: 200 }
  const deps: AskDeps = {
    session: () => 's1',
    post: async (path, body) => {
      posts.push({ path, body })
      if (state.postFails > 0) { state.postFails--; throw new Error('ECONNREFUSED') }
      return { status: state.postStatus }
    },
    wait: (path, signal) => ({
      [Symbol.asyncIterator]() {
        const q: (string | Error | null)[] = []
        let wake: (() => void) | undefined
        const w: Wait = { path, push: x => { q.push(x); wake?.() }, end: () => { q.push(null); wake?.() }, fail: e => { q.push(e); wake?.() } }
        waits.push(w)
        signal.addEventListener('abort', () => w.end())
        return {
          async next() {
            while (!q.length) await new Promise<void>(r => { wake = r })
            const x = q.shift()!
            if (x instanceof Error) throw x
            return x === null ? { value: undefined, done: true } : { value: x, done: false }
          },
        }
      },
    }),
    sleep: async ms => { sleeps.push(ms); time += ms },
    now: async () => time,
    log: () => {},
    ...over,
  }
  const client = createAskClient(deps)
  return { client, deps, posts, waits, sleeps, state, advance: (ms: number) => { time += ms } }
}

describe('ask client', () => {
  it('publishes without awaiting the daemon, then waits for the answer on the session', async () => {
    const r = rig({ post: () => new Promise(() => {}) }) // a daemon that never answers
    const h = r.client.open(Q)!
    expect(h.isOpen()).toBe(true) // returned at once
    const r2 = rig()
    const h2 = r2.client.open(Q)!
    await tick()
    expect(r2.posts[0]).toEqual({ path: '/ask', body: { session: 's1', ...Q } })
    expect(r2.waits[0]!.path).toBe('/ask/toolu_1/wait?session=s1')
    r2.waits[0]!.push(JSON.stringify({ answer: { x: 1 }, from: 'phone' }) + '\n')
    r2.waits[0]!.end()
    await expect(h2.answer).resolves.toEqual({ answer: { x: 1 }, from: 'phone' })
    expect(h2.answeredBy()).toBe('phone')
  })

  it('republishes and waits again after the wait stream breaks', async () => {
    const r = rig()
    r.client.open(Q)
    await tick()
    expect(r.posts.filter(p => p.path === '/ask')).toHaveLength(1)
    r.waits[0]!.fail(new Error('socket hang up')) // daemon restarted
    await tick()
    expect(r.sleeps).toEqual([BACKOFF_MS[0]])
    expect(r.posts.filter(p => p.path === '/ask')).toHaveLength(2) // republished
    expect(r.waits).toHaveLength(2)
  })

  it('republishes when the daemon no longer knows the ask (404) and backs off again on repeats', async () => {
    const r = rig()
    r.client.open(Q)
    await tick()
    r.waits[0]!.fail(new AskHttpError(404))
    await tick()
    r.waits[1]!.fail(new AskHttpError(404))
    await tick()
    expect(r.sleeps).toEqual([BACKOFF_MS[0], BACKOFF_MS[1]])
    expect(r.posts.filter(p => p.path === '/ask')).toHaveLength(3)
  })

  it('a wait that ends at once without an answer is looked at again, with backoff, not spun on', async () => {
    const r = rig()
    r.client.open(Q)
    await tick()
    r.waits[0]!.end()
    await tick()
    expect(r.sleeps).toHaveLength(1)
    expect(r.waits).toHaveLength(2)
  })

  it('done after a terminal answer: posts done by the terminal, ends the wait and does not republish', async () => {
    const r = rig()
    const h = r.client.open(Q)!
    await tick()
    await h.done('terminal')
    await tick()
    const done = r.posts.find(p => p.path.startsWith('/ask/toolu_1/done'))!
    expect(done.body).toEqual({ session: 's1', by: 'terminal' })
    expect(h.isOpen()).toBe(false)
    expect(r.posts.filter(p => p.path === '/ask')).toHaveLength(1)
    await h.done('terminal') // idempotent
    expect(r.posts.filter(p => p.path.includes('/done'))).toHaveLength(1)
  })

  it('done reports who answered when no `by` is given', async () => {
    const r = rig()
    const h = r.client.open(Q)!
    await tick()
    r.waits[0]!.push(JSON.stringify({ answer: 1, from: 'desktop' }) + '\n'); r.waits[0]!.end()
    await h.answer
    await h.done()
    expect(r.posts.find(p => p.path.includes('/done'))!.body.by).toBe('desktop')
  })

  it('a failing daemon never reaches the caller: it retries, restarts the daemon, and the answer stays pending', async () => {
    const reensure = vi.fn(async () => {})
    const r = rig({ reensure })
    r.state.postFails = 2
    const h = r.client.open(Q)!
    await tick(200)
    expect(reensure).toHaveBeenCalledTimes(2)
    expect(r.posts.filter(p => p.path === '/ask')).toHaveLength(3)
    await h.done('terminal') // does not throw either
    r.state.postFails = 5
    await expect(h.done('terminal')).resolves.toBeUndefined()
  })

  it('stops for a 400 from the daemon (it will never take that body)', async () => {
    const r = rig()
    r.state.postStatus = 400
    r.client.open(Q)
    await tick(100)
    expect(r.posts).toHaveLength(1)
    expect(r.waits).toHaveLength(0)
  })

  it('does not publish an id the daemon would refuse', () => {
    const r = rig()
    expect(r.client.open({ ...Q, id: 'has space' })).toBeUndefined()
    expect(r.posts).toHaveLength(0)
  })

  it('closeSession posts done {session-end} for every open ask of that session only', async () => {
    const r = rig()
    r.client.open(Q, 's1')
    r.client.open({ ...Q, id: 'toolu_2' }, 's1')
    r.client.open({ ...Q, id: 'toolu_3' }, 's2')
    await tick()
    await r.client.closeSession('s1')
    const dones = r.posts.filter(p => p.path.includes('/done'))
    expect(dones.map(d => d.path).sort()).toEqual(['/ask/toolu_1/done?session=s1', '/ask/toolu_2/done?session=s1'])
    expect(dones.every(d => d.body.outcome === 'session-end' && d.body.by === 'terminal')).toBe(true)
    expect(r.client.openIds('s2')).toEqual(['toolu_3'])
  })

  it('a done that fails (an interrupt aborts calls in flight) is retried soon, and again on flush', async () => {
    const r = rig()
    const h = r.client.open(Q)!
    await tick()
    r.state.postFails = 1
    await h.done('terminal')
    await tick(200)
    expect(r.sleeps).toContain(500)
    expect(r.posts.filter(p => p.path.includes('/done'))).toHaveLength(2) // failed, then retried
    // and when the retry also fails, flush sends it later
    const r2 = rig({ sleep: () => Promise.reject(new Error('aborted')) })
    const h2 = r2.client.open(Q)!
    await tick()
    r2.state.postFails = 1
    await h2.done('terminal')
    await tick(50)
    expect(r2.posts.filter(p => p.path.includes('/done'))).toHaveLength(1)
    await r2.client.flush()
    expect(r2.posts.filter(p => p.path.includes('/done'))).toHaveLength(2)
  })
})
