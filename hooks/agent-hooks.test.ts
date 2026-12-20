// Wiring of the agent pushes in register.tsx (subagent-view task 3.6): which engine events push, and which do not.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Fn = (...a: any[]) => any
interface Handler { event: string; matcher?: unknown; fn: Fn }
const g = () => globalThis as unknown as { setTimeout: (f: () => void, ms: number) => unknown }
const idle = () => ({ [Symbol.asyncIterator]: () => ({ next: () => new Promise(() => {}) }), result: new Promise(() => {}) })

function fakeEngine(minor = 5) {
  const posts: { url: string; body: any }[] = []
  const transcripts: Record<string, any[]> = { main: [] }
  let list: any[] = []
  const base: Record<string, any> = {
    ui: { log: () => {} },
    plugin: { root: '/plugins/cache/mp/markdown-preview/1.0.0' },
    clock: { now: async () => Date.now(), sleep: (ms: number) => new Promise<void>(r => { g().setTimeout(r, ms) }) },
    command: { register: async () => {}, list: async () => [], run: async () => ({}) },
    fs: { read: async (p: string) => { if (p.endsWith('plugin.json')) return '{"version":"1.0.0"}'; throw new Error('ENOENT') }, list: async () => [], exists: async () => false, write: async () => {}, stat: async () => undefined },
    process: {
      run: async (argv: string[]) => {
        const out = (stdout: string, exitCode = 0) => ({ exitCode, stdout, stderr: '' })
        if (argv[0] === 'printenv') return argv[1] === 'HOME' ? out('/home/me') : argv[1] === 'MDP_RUN_DIR' ? out('/run/mdp') : out('', 1)
        if (argv[0] === 'node') return argv.includes('bridge') ? out('{"missing":true}') : out('{"port":1234,"token":"t"}')
        return out('')
      },
    },
    session: {
      id: async () => 's1', cwd: async () => '/home/me/repo', model: async () => 'claude-opus-5-5', repo: async () => null,
      info: async () => ({ state: { status: 'idle' } }),
      messages: async (a?: { agentId?: string }) => (a?.agentId ? transcripts[a.agentId] ?? { deny: 'no conversation' } : transcripts.main),
      usage: async () => ({ startedAt: 0, context: { tokens: 1, window: 100 }, rateLimits: [] }),
    },
    agent: { list: async () => list },
    config: { list: async () => [], set: async () => ({}) },
    settings: { read: async () => ({}) },
    env: { get: async () => undefined },
    state: { get: async () => ({ value: 'default' }) },
    http: {
      fetch: async (url: string, o: { body?: string }) => {
        if (url.endsWith('/health')) return { status: 200, text: JSON.stringify({ protocol: { major: 1, minor } }) }
        posts.push({ url, body: o.body ? JSON.parse(o.body) : undefined })
        return { status: 200, text: '{"seq":1}' }
      },
      stream: () => idle(),
    },
    turn: { abort: async () => {} },
  }
  const deep = (): any => new Proxy(() => {}, { get: (_t, p) => (p === 'then' ? undefined : deep()), apply: async () => undefined })
  const $: any = new Proxy(base, { get: (t, p: string) => (p in t ? t[p] : deep()) })
  return {
    $, transcripts, setList: (l: any[]) => { list = l },
    agentPosts: () => posts.filter(p => p.url.endsWith('/ingest/agent')).map(p => p.body),
    mainPosts: () => posts.filter(p => p.url.endsWith('/ingest')).map(p => p.body),
  }
}

async function load() {
  vi.resetModules()
  const { register } = await import('./register')
  const handlers: Handler[] = []
  const on: any = (event: string, a: unknown, b?: Fn) => { handlers.push({ event, matcher: b ? a : undefined, fn: (b ?? a) as Fn }) }
  register(on, {})
  const all = (event: string) => handlers.filter(h => h.event === event && h.matcher === undefined)
  return { find: (event: string) => all(event)[0]!.fn, all: (event: string) => all(event).map(h => h.fn) }
}

const toolCall = async (hs: Fn[], $: any, e: any, result: any) => {
  // the catch-all tool.call hook is the last registered without a matcher
  const h = hs[hs.length - 1]!
  return h($, e, async () => result)
}

describe('register.tsx: the agent triggers', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  async function started(minor = 5) {
    const eng = fakeEngine(minor)
    const mod = await load()
    await mod.find('session.start')(eng.$, { cwd: '/home/me/repo' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(200)
    return { eng, mod }
  }
  const spawn = (mod: any, eng: any, e: any, answer: any) => mod.find('agent.spawn')(eng.$, e, async () => answer)
  const input = { tool_use_id: 'toolu_A', prompt: 'do it', description: 'look', subagentType: 'Explore', model: 'haiku', background: false, fork: false }

  it('an event with an agentId no spawn registered causes no push (main or agent)', async () => {
    const { eng, mod } = await started()
    const main0 = eng.mainPosts().length
    await mod.find('turn.start')(eng.$, { turnId: 't', agentId: 'ghost', text: 'x' }, async () => ({}))
    await toolCall(mod.all('tool.call'), eng.$, { tool: 'Bash', tool_use_id: 'b', agentId: 'ghost' }, { text: 'ok' })
    await mod.find('turn.complete')(eng.$, { turnId: 't', agentId: 'ghost', reason: 'answer', durationMs: 5, answer: '' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(3000)
    expect(eng.agentPosts()).toEqual([])
    expect(eng.mainPosts().length).toBe(main0) // a subagent's call no longer pushes the main transcript
  })

  it('a spawn registers the agent and pushes at once; its call carries the link in the main push', async () => {
    const { eng, mod } = await started()
    eng.transcripts['ag1'] = [{ role: 'user', text: 'do it', toolUses: [] }]
    eng.transcripts.main = [{ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'toolu_A', tool: 'Agent', input: {} }] }]
    await spawn(mod, eng, input, { model: 'claude-haiku-5-5', agentId: 'ag1' })
    await vi.advanceTimersByTimeAsync(100)
    const posts = eng.agentPosts()
    expect(posts).toHaveLength(1)
    expect(posts[0]).toMatchObject({ session: 's1', agent: 'ag1', base: 0, info: { call: 'toolu_A', type: 'Explore', model: 'claude-haiku-5-5', kind: 'subagent' } })
    expect(posts[0].messages[0].text).toBe('do it')
    await mod.find('turn.start')(eng.$, { turnId: 'm', text: 'main' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(100)
    expect(eng.mainPosts().at(-1).messages[0].toolUses[0].agentId).toBe('ag1')
  })

  it('a denied spawn registers nothing and links nothing', async () => {
    const { eng, mod } = await started()
    eng.transcripts.main = [{ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'toolu_A', tool: 'Agent', input: {} }] }]
    await spawn(mod, eng, input, { deny: 'no' })
    await mod.find('turn.start')(eng.$, { turnId: 'm', text: 'main' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(3000)
    expect(eng.agentPosts()).toEqual([])
    expect('agentId' in eng.mainPosts().at(-1).messages[0].toolUses[0]).toBe(false)
  })

  it('a workflow spawn is status only: info pushes, no messages, and no link (the agents share one tool_use_id)', async () => {
    const { eng, mod } = await started()
    eng.transcripts.main = [{ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'toolu_W', tool: 'Workflow', input: {} }] }]
    await spawn(mod, eng, { ...input, tool_use_id: 'toolu_W', subagentType: 'workflow-subagent', workflow: { runId: 'wf_1', agentIndex: 1 } }, { model: 'claude-haiku-5-5', agentId: 'wfa' })
    await vi.advanceTimersByTimeAsync(100)
    expect(eng.agentPosts()[0]).toMatchObject({ agent: 'wfa', messages: [], info: { kind: 'workflow', statusOnly: true } })
    await mod.find('turn.start')(eng.$, { turnId: 'm', text: 'main' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(100)
    expect('agentId' in eng.mainPosts().at(-1).messages[0].toolUses[0]).toBe(false)
  })

  it('a resume links the SendMessage call to the agent it resumed', async () => {
    const { eng, mod } = await started()
    eng.transcripts['ag1'] = [{ role: 'user', text: 'do it', toolUses: [] }]
    await spawn(mod, eng, input, { model: 'claude-haiku-5-5', agentId: 'ag1' })
    await spawn(mod, eng, { ...input, tool_use_id: 'toolu_S', resume: { agentId: 'ag1' } }, { model: 'claude-haiku-5-5', agentId: 'ag1' })
    eng.transcripts.main = [{ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'toolu_S', tool: 'SendMessage', input: {} }] }]
    await mod.find('turn.start')(eng.$, { turnId: 'm', text: 'main' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(100)
    expect(eng.mainPosts().at(-1).messages[0].toolUses[0].agentId).toBe('ag1')
  })

  it('a subagent edit\'s result is captured at tool.call and carried by its pushed message', async () => {
    const { eng, mod } = await started()
    eng.transcripts['ag1'] = [{ role: 'user', text: 'do it', toolUses: [] }]
    await spawn(mod, eng, input, { model: 'claude-haiku-5-5', agentId: 'ag1' })
    await vi.advanceTimersByTimeAsync(100)
    const patch = { structuredPatch: [{ oldStart: 1, oldLines: 1, newStart: 1, newLines: 1, lines: ['-a', '+b'] }] }
    eng.transcripts['ag1'].push({ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'e1', tool: 'Edit', input: { file_path: '/x' }, text: 'ok' }] })
    await toolCall(mod.all('tool.call'), eng.$, { tool: 'Edit', tool_use_id: 'e1', agentId: 'ag1' }, { result: patch, text: 'ok' })
    await vi.advanceTimersByTimeAsync(1500)
    const sent = eng.agentPosts().flatMap(p => p.messages).filter((m: any) => m.toolUses.some((t: any) => t.tool_use_id === 'e1')).at(-1)
    expect(sent.toolUses[0].result).toEqual(patch)
  })

  it('no agent pushes to a daemon whose health reports an older minor', async () => {
    const { eng, mod } = await started(4)
    eng.transcripts['ag1'] = [{ role: 'user', text: 'do it', toolUses: [] }]
    await spawn(mod, eng, input, { model: 'claude-haiku-5-5', agentId: 'ag1' })
    await vi.advanceTimersByTimeAsync(3000)
    expect(eng.agentPosts()).toEqual([])
  })

  it('adopts a running agent from the list at session start (after a reload)', async () => {
    const eng = fakeEngine()
    eng.setList([{ id: 'ad1', type: 'Explore', description: 'look', status: 'running', kind: 'local_agent', startTime: 9 }])
    eng.transcripts['ad1'] = [{ role: 'user', text: 'x', toolUses: [] }]
    eng.transcripts.main = [{ role: 'assistant', text: '', toolUses: [{ tool_use_id: 'toolu_M', tool: 'Agent', input: {}, agentId: 'ad1' }] }]
    const mod = await load()
    await mod.find('session.start')(eng.$, { cwd: '/home/me/repo' }, async () => ({}))
    await vi.advanceTimersByTimeAsync(300)
    expect(eng.agentPosts()[0]).toMatchObject({ agent: 'ad1', info: { call: 'toolu_M', startedAt: 9 } })
  })

  it('a subagent\'s turn.step with an agentId stays out of the status and controls', async () => {
    const { eng, mod } = await started()
    const next = () => Object.assign((async function* () {})(), { result: Promise.resolve({}) })
    for await (const _ of mod.find('turn.step')(eng.$, { turnId: 't', agentId: 'ghost', index: 0 }, next)) { /* none */ }
    expect(eng.agentPosts()).toEqual([])
  })
})
