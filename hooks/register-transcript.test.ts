// Wiring of the transcript path in register.tsx (terminal-prompt-images D2): a miss is looked for again, and a loaded session never sends
// the previous session's path.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Fn = (...a: any[]) => any

function fakeEngine() {
  const s = { id: 's1', written: false, text: 'hi' }
  const pushes: { session: string; transcript?: string }[] = []
  const base: Record<string, any> = {
    ui: { log: () => {} },
    plugin: { root: '/plugins/cache/mp/markdown-preview/1.0.0' },
    clock: { now: async () => Date.now(), sleep: (ms: number) => new Promise<void>(r => { (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => unknown }).setTimeout(r, ms) }) },
    command: { register: async () => {}, list: async () => [], run: async () => ({}) },
    fs: {
      read: async (p: string) => { if (p.endsWith('plugin.json')) return '{"version":"1.0.0"}'; throw new Error('ENOENT') },
      list: async () => [], exists: async () => false, write: async () => {}, stat: async () => undefined,
    },
    process: {
      run: async (argv: string[]) => {
        const out = (stdout: string, exitCode = 0) => ({ exitCode, stdout, stderr: '' })
        if (argv[0] === 'printenv') return argv[1] === 'HOME' ? out('/home/me') : argv[1] === 'MDP_RUN_DIR' ? out('/run/mdp') : out('', 1)
        if (argv[0] === 'node') return argv.includes('bridge') ? out('{"missing":true}') : out('{"port":1234,"token":"t"}')
        if (argv[0] === 'find') return out(s.written ? `/home/me/.claude/projects/-w/${s.id}.jsonl\n` : '')
        return out('')
      },
    },
    session: {
      id: async () => s.id, cwd: async () => '/home/me/repo', model: async () => 'm', repo: async () => null,
      messages: async () => [{ role: 'user', text: s.text, toolUses: [] }],
      info: async () => ({ state: { status: 'idle' } }),
      usage: async () => ({ startedAt: 0, context: { tokens: 1, window: 2 }, rateLimits: [], cost: { usd: 0 } }),
    },
    config: { list: async () => [], set: async () => ({}) },
    settings: { read: async () => ({}) },
    env: { get: async () => undefined },
    state: { get: async () => ({ value: 'default' }) },
    http: {
      fetch: async (url: string, o: { body?: string }) => {
        if (url.endsWith('/ingest')) pushes.push(JSON.parse(o.body!))
        return { status: 200, text: `{"seq":${pushes.length}}` }
      },
      stream: () => ({ [Symbol.asyncIterator]: () => ({ next: () => new Promise(() => {}) }), result: new Promise(() => {}) }),
    },
    turn: { abort: async () => {} },
  }
  const deep = (): any => new Proxy(() => {}, { get: (_t, p) => (p === 'then' ? undefined : deep()), apply: async () => undefined })
  return { $: new Proxy(base, { get: (t, p: string) => (p in t ? t[p] : deep()) }) as any, s, pushes }
}

async function load() {
  vi.resetModules()
  const { register } = await import('./register')
  const handlers: { event: string; matcher?: unknown; fn: Fn }[] = []
  register(((event: string, a: unknown, b?: Fn) => { handlers.push({ event, matcher: b ? a : undefined, fn: (b ?? a) as Fn }) }) as any, {})
  return (event: string) => handlers.find(h => h.event === event && h.matcher === undefined)!.fn
}

describe('register.tsx: the transcript path', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('is sent once found, and a loaded session never sends the previous session\'s path', async () => {
    const eng = fakeEngine()
    const find = await load()
    const turn = async (text: string) => {
      eng.s.text = text
      await find('turn.complete')(eng.$, { turnId: 't' }, async () => ({}))
      await vi.advanceTimersByTimeAsync(6000) // past the details' cache
    }
    await find('session.start')(eng.$, { cwd: '/home/me/repo' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(6000)
    expect(eng.pushes.length).toBeGreaterThan(0)
    expect(eng.pushes.every(p => p.transcript === undefined)).toBe(true) // not written yet: not remembered as absent

    eng.s.written = true
    await turn('one')
    await turn('two')
    expect(eng.pushes.filter(p => p.transcript).map(p => [p.session, p.transcript])).toEqual([['s1', '/home/me/.claude/projects/-w/s1.jsonl']])

    eng.pushes.length = 0
    await find('session.load')(eng.$, {}, async () => { eng.s.id = 's2'; eng.s.written = false; return { id: 's2' } })
    await turn('three')
    expect(eng.pushes.some(p => p.session === 's2')).toBe(true)
    expect(eng.pushes.filter(p => p.session === 's2' && p.transcript)).toEqual([])

    eng.s.written = true
    await turn('four')
    expect(eng.pushes.filter(p => p.session === 's2' && p.transcript).map(p => p.transcript)).toEqual(['/home/me/.claude/projects/-w/s2.jsonl'])
  })
})
