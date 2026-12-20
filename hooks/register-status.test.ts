// Wiring of the status in register.tsx (session-status task 5.2): which engine events report, and which do not.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Fn = (...a: any[]) => any
interface Handler { event: string; matcher?: unknown; fn: Fn }

const g = () => globalThis as unknown as { setTimeout: (f: () => void, ms: number) => unknown }

/** a never-ending stream and result, so waiting loops (the control channel's) just wait */
const idle = () => ({ [Symbol.asyncIterator]: () => ({ next: () => new Promise(() => {}) }), result: new Promise(() => {}) })

function fakeEngine(opts: { configRows?: () => { key: string; value: unknown }[] } = {}) {
  const calls: Record<string, number> = {}
  const posts: { url: string; body: any }[] = []
  let tokens = 1000
  let cost = 0.5
  const bump = (k: string) => { calls[k] = (calls[k] ?? 0) + 1 }
  const base: Record<string, any> = {
    ui: { log: () => {} },
    plugin: { root: '/plugins/cache/mp/markdown-preview/1.0.0' },
    clock: { now: async () => Date.now(), sleep: (ms: number) => new Promise<void>(r => { g().setTimeout(r, ms) }) },
    command: { register: async () => {}, list: async () => [], run: async () => ({}) },
    fs: {
      read: async (p: string) => {
        if (p.endsWith('plugin.json')) return '{"version":"1.0.0"}'
        if (p.endsWith('.claude.json')) return JSON.stringify({ oauthAccount: { emailAddress: 'me@example.com' } })
        throw new Error('ENOENT')
      },
      list: async () => [], exists: async () => false, write: async () => {}, stat: async () => undefined,
    },
    process: {
      run: async (argv: string[]) => {
        const out = (stdout: string, exitCode = 0) => ({ exitCode, stdout, stderr: '' })
        if (argv[0] === 'printenv') return argv[1] === 'HOME' ? out('/home/me') : argv[1] === 'MDP_RUN_DIR' ? out('/run/mdp') : out('', 1)
        if (argv[0] === 'node') return argv.includes('bridge') ? out('{"missing":true}') : out('{"port":1234,"token":"t"}')
        if (argv[0] === 'git' && argv.includes('rev-parse')) return out('/home/me/repo\n')
        if (argv[0] === 'git' && argv.includes('symbolic-ref')) return out('main\n')
        return out('')
      },
    },
    session: {
      id: async () => 's1', cwd: async () => '/home/me/repo', model: async () => 'claude-opus-5-5',
      messages: async () => [], repo: async () => null, info: async () => ({ state: { status: 'idle' } }),
      usage: async () => { bump('usage'); return { startedAt: 0, context: { tokens, window: 1_000_000 }, rateLimits: [], cost: { usd: cost } } },
    },
    config: { list: async () => opts.configRows?.() ?? [{ key: 'thinking', value: true }], set: async () => ({}) },
    settings: { read: async () => ({}) },
    env: { get: async () => undefined },
    state: { get: async () => ({ value: 'default' }) },
    http: {
      fetch: async (url: string, o: { body?: string }) => {
        posts.push({ url, body: o.body ? JSON.parse(o.body) : undefined })
        return { status: 200, text: '{"seq":1}' }
      },
      stream: () => idle(),
    },
    turn: { abort: async () => {} },
  }
  // anything the status does not touch answers with nothing
  const deep = (): any => new Proxy(() => {}, { get: (_t, p) => (p === 'then' ? undefined : deep()), apply: async () => undefined })
  const $: any = new Proxy(base, { get: (t, p: string) => (p in t ? t[p] : deep()) })
  return {
    $, calls,
    statusPosts: () => posts.filter(p => p.url.endsWith('/status')).map(p => p.body),
    allPosts: () => posts,
    set: (t: number, c: number) => { tokens = t; cost = c },
  }
}

// register.tsx keeps its state (the session, the status context) in module variables: each test gets a fresh copy of the module
async function load() {
  vi.resetModules()
  const { register } = await import('./register')
  const handlers: Handler[] = []
  const on: any = (event: string, a: unknown, b?: Fn) => { handlers.push({ event, matcher: b ? a : undefined, fn: (b ?? a) as Fn }) }
  register(on, {})
  const find = (event: string) => handlers.find(h => h.event === event && h.matcher === undefined)!.fn
  return { find, all: (event: string) => handlers.filter(h => h.event === event) }
}

const step = async (h: Fn, $: any, e: Record<string, unknown>) => {
  const next = () => Object.assign((async function* () {})(), { result: Promise.resolve({}) })
  const stream = h($, e, next)
  for await (const _ of stream) { /* no chunks */ }
}

describe('register.tsx: the status triggers', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  async function started() {
    const eng = fakeEngine()
    const mod = await load()
    await mod.find('session.start')(eng.$, { cwd: '/home/me/repo' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(100)
    return { eng, mod }
  }

  it('reports at session start, with the figures read from the engine', async () => {
    const { eng } = await started()
    const posts = eng.statusPosts()
    expect(posts.length).toBe(1)
    expect(posts[0]).toMatchObject({
      session: 's1', configDir: '/home/me/.claude', email: 'me@example.com', thinking: true,
      model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, context: { tokens: 1000, window: 1_000_000 }, cost: { usd: 0.5 },
    })
    expect('effort' in posts[0]).toBe(false)
  })

  it('a main-loop turn.step notes its model and effort and reports after its result', async () => {
    const { eng, mod } = await started()
    eng.set(20_000, 0.7)
    await step(mod.find('turn.step'), eng.$, { turnId: 't1', index: 0, model: 'claude-opus-5-5', effort: 'low', messageCount: 3 })
    await vi.advanceTimersByTimeAsync(1500)
    const posts = eng.statusPosts()
    expect(posts.length).toBe(2)
    expect(posts[1]).toMatchObject({ effort: 'low', context: { tokens: 20_000 }, cost: { usd: 0.7 } })
  })

  it('a subagent\'s turn.step sends nothing and reads nothing', async () => {
    const { eng, mod } = await started()
    const before = { posts: eng.allPosts().length, usage: eng.calls.usage }
    eng.set(50_000, 3)
    await step(mod.find('turn.step'), eng.$, { turnId: 't1', index: 0, agentId: 'agent-1', model: 'claude-haiku-5-5', effort: 'high', messageCount: 3 })
    await vi.advanceTimersByTimeAsync(5000)
    expect(eng.statusPosts().length).toBe(1)
    expect(eng.calls.usage).toBe(before.usage)
    // and it did not become the session's model or effort: the next main-loop figures are the main loop's
    await mod.find('turn.complete')(eng.$, { turnId: 't1' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(1500)
    const last = eng.statusPosts().at(-1)
    expect(last.model.id).toBe('claude-opus-5-5')
    expect('effort' in last).toBe(false)
  })

  it('a subagent\'s turn.complete does not report; the main loop\'s does', async () => {
    const { eng, mod } = await started()
    eng.set(30_000, 1)
    await mod.find('turn.complete')(eng.$, { turnId: 't1', agentId: 'agent-1' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(1)
    await mod.find('turn.complete')(eng.$, { turnId: 't1' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(2)
    expect(eng.statusPosts()[1].context.tokens).toBe(30_000)
  })

  it('session.measure reports, and still hands the event on', async () => {
    const { eng, mod } = await started()
    eng.set(40_000, 2)
    const seen: unknown[] = []
    const result = await mod.find('session.measure')(eng.$, { changed: ['context'] }, async (e: unknown) => { seen.push(e); return { changed: ['context'] } })
    expect(result).toEqual({ changed: ['context'] })
    expect(seen.length).toBe(1)
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(2)
    expect(eng.statusPosts()[1].context.tokens).toBe(40_000)
  })

  it('session.compact reports after the compaction ran', async () => {
    const { eng, mod } = await started()
    let ran = false
    await mod.find('session.compact')(eng.$, { trigger: 'manual' }, async () => { ran = true; eng.set(0, 2); return {} })
    expect(ran).toBe(true)
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(2)
    expect(eng.statusPosts()[1].context.tokens).toBe(0)
  })

  it('a config change or a model switch reports again', async () => {
    const { eng, mod } = await started()
    eng.set(1000, 0.9) // the figures changed with it
    await mod.find('config.set')(eng.$, { key: 'thinking', value: false }, async () => ({}))
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(2)
    eng.set(1000, 1.1)
    await mod.find('classic.PostModelSwitch')(eng.$, {}, async () => ({}))
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(3)
  })

  it('a session.load of a new id reports for it; the same id does not start over', async () => {
    const { eng, mod } = await started()
    const loaded = { id: 's2' }
    await mod.find('session.load')(eng.$, {}, async () => loaded)
    await vi.advanceTimersByTimeAsync(2000)
    // the engine's session id is still 's1' in this fake, so only the module's own id changed: the report names it
    expect(eng.statusPosts().at(-1).session).toBe('s2')
    const n = eng.statusPosts().length
    await mod.find('session.load')(eng.$, {}, async () => loaded)
    await vi.advanceTimersByTimeAsync(2000)
    expect(eng.statusPosts().length).toBe(n)
  })

  it('sends nothing before session.start (the daemon\'s socket is unknown)', async () => {
    const eng = fakeEngine()
    const mod = await load()
    await mod.find('session.measure')(eng.$, { changed: ['context'] }, async () => ({}))
    await step(mod.find('turn.step'), eng.$, { turnId: 't1', index: 0, model: 'claude-opus-5-5', messageCount: 1 })
    await vi.advanceTimersByTimeAsync(3000)
    expect(eng.statusPosts().length).toBe(0)
  })
})
