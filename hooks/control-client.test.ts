import { describe, expect, it } from 'vitest'
import { BACKOFF_MS, ControlHttpError, OLD_DAEMON_BACKOFF_MS, createControlClient, type ControlDeps, type ControlReply } from './control-client'

const tick = async (n = 40) => { for (let i = 0; i < n; i++) await Promise.resolve() }
type Wait = { path: string; push(s: string): void; end(): void; fail(e: Error): void }

function rig(over: Partial<ControlDeps> = {}) {
  let time = 0
  const posts: { path: string; body: any }[] = []
  const waits: Wait[] = []
  const sleeps: number[] = []
  const connects: string[] = []
  let reensured = 0
  const deps: ControlDeps = {
    post: async (path, body) => { posts.push({ path, body }); return { status: 200 } },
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
    reensure: async () => { reensured++ },
    handle: async (r): Promise<ControlReply> => ({ ok: true, result: r.op === 'stop' ? 'stopped' : 'done' }),
    onConnect: s => { connects.push(s) },
    log: () => {},
    ...over,
  }
  return { client: createControlClient(deps), posts, waits, sleeps, connects, advance: (ms: number) => { time += ms }, reensured: () => reensured }
}
const line = (o: unknown) => JSON.stringify(o) + '\n'

describe('control client', () => {
  it('opens the wait stream for the session, answers a request by id and posts its result', async () => {
    const r = rig()
    r.client.bind('s1')
    await tick()
    expect(r.waits[0]!.path).toBe('/control/wait?session=s1')
    r.waits[0]!.push(line({ id: 'r1', op: 'stop', args: {} }))
    await tick()
    expect(r.posts).toContainEqual({ path: '/control/r1/result', body: { session: 's1', ok: true, result: 'stopped' } })
  })

  it('handles a request split across pieces, ignores blank and unknown lines, and a throwing handler is `unavailable`', async () => {
    const r = rig({ handle: async () => { throw new Error('boom') } })
    r.client.bind('s1')
    await tick()
    const w = r.waits[0]!
    w.push('\n{"nonsense":1}\n{"id":"r2","op":"mo')
    w.push('de","args":{"value":"plan"}}\n')
    await tick()
    const res = r.posts.filter(p => p.path.startsWith('/control/'))
    expect(res).toHaveLength(1)
    expect(res[0]!.path).toBe('/control/r2/result')
    expect(res[0]!.body).toMatchObject({ session: 's1', ok: false, error: { code: 'unavailable', message: 'boom' } })
  })

  it('answers requests concurrently: a slow one does not hold the next', async () => {
    let release!: () => void
    const slow = new Promise<void>(r => { release = r })
    const r = rig({ handle: async rel => { if (rel.op === 'mode') await slow; return { ok: true, result: 'done' } } })
    r.client.bind('s1')
    await tick()
    r.waits[0]!.push(line({ id: 'a', op: 'mode', args: {} }) + line({ id: 'b', op: 'stop', args: {} }))
    await tick()
    expect(r.posts.map(p => p.path)).toEqual(['/control/b/result'])
    release()
    await tick()
    expect(r.posts.map(p => p.path)).toEqual(['/control/b/result', '/control/a/result'])
  })

  it('reconnects after the daemon restarts: backoff, re-ensure, a new stream, and reports again (onConnect)', async () => {
    const r = rig()
    r.client.bind('s1')
    await tick()
    expect(r.connects).toEqual(['s1'])
    r.waits[0]!.fail(new Error('socket hang up'))
    await tick()
    expect(r.sleeps).toEqual([BACKOFF_MS[0]])
    expect(r.reensured()).toBe(1)
    expect(r.waits).toHaveLength(2)
    expect(r.connects).toEqual(['s1', 's1'])
  })

  it('opens again at once after a long stream ends, and backs off after one that ends at once', async () => {
    const r = rig()
    r.client.bind('s1')
    await tick()
    r.advance(30_000)
    r.waits[0]!.end()
    await tick()
    expect(r.sleeps).toEqual([])
    expect(r.waits).toHaveLength(2)
    r.waits[1]!.end() // ended at once
    await tick()
    expect(r.sleeps).toEqual([BACKOFF_MS[0]])
  })

  it('binding a new session id closes the old stream and opens one for the new id; the same id changes nothing', async () => {
    const r = rig()
    r.client.bind('s1')
    await tick()
    r.client.bind('s1')
    await tick()
    expect(r.waits).toHaveLength(1)
    r.client.bind('s2')
    await tick()
    expect(r.waits.map(w => w.path)).toEqual(['/control/wait?session=s1', '/control/wait?session=s2'])
    expect(r.client.session()).toBe('s2')
    r.waits[0]!.push(line({ id: 'old', op: 'stop', args: {} })) // the old stream is aborted: nothing more is served from it
    r.waits[1]!.push(line({ id: 'new', op: 'stop', args: {} }))
    await tick()
    expect(r.posts.filter(p => p.path === '/control/new/result')[0]!.body.session).toBe('s2')
  })

  it('a 404 (an older daemon) retries once soon, then every 60 s without re-ensuring', async () => {
    const r = rig()
    r.client.bind('s1')
    await tick()
    r.waits[0]!.fail(new ControlHttpError(404))
    await tick()
    r.waits[1]!.fail(new ControlHttpError(404))
    await tick()
    r.waits[2]!.fail(new ControlHttpError(404))
    await tick()
    expect(r.sleeps).toEqual([BACKOFF_MS[0], OLD_DAEMON_BACKOFF_MS, OLD_DAEMON_BACKOFF_MS])
    expect(r.reensured()).toBe(0)
  })

  it('ends when the sleep fails (the mod was unloaded) and after stop()', async () => {
    const r = rig({ sleep: async () => { throw new Error('unloaded') } })
    r.client.bind('s1')
    await tick()
    r.waits[0]!.fail(new Error('x'))
    await tick()
    expect(r.waits).toHaveLength(1)
    const r2 = rig()
    r2.client.bind('s1')
    await tick()
    r2.client.stop()
    r2.client.bind('s2')
    await tick()
    expect(r2.waits).toHaveLength(1)
  })

  it('reports state and commands to the daemon, and says whether it took them', async () => {
    const r = rig()
    expect(await r.client.reportState('s1', { rev: 1 } as any)).toBe(true)
    expect(await r.client.reportCommands('s1', [])).toBe(true)
    expect(r.posts.map(p => p.path)).toEqual(['/controls', '/commands'])
    const bad = rig({ post: async () => { throw new Error('ECONNREFUSED') } })
    expect(await bad.client.reportState('s1', {} as any)).toBe(false)
  })
})
