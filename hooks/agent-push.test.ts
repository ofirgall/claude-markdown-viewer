import { describe, expect, it } from 'vitest'
import { collapseUserRuns, createAgents, statusFromComplete, statusFromList, type AgentDeps, type AgentListEntry, type AgentReg } from './agent-push'
import type { AgentPushBody } from '../src/shared/messages'
import type { Msg, PostResult } from './push'

const u = (text: string): Msg => ({ role: 'user', text, toolUses: [] })
const a = (text: string): Msg => ({ role: 'assistant', text, toolUses: [] })
const flush = async (n = 40) => { for (let i = 0; i < n; i++) await Promise.resolve() }

/** a fake clock, a stub socket and a stub engine */
function rig(over: Partial<AgentDeps> = {}) {
  let now = 1_000_000
  const timers: { at: number; f: () => void; live: boolean }[] = []
  const transcripts = new Map<string, Msg[] | undefined>()
  const posts: AgentPushBody[] = []
  const times: number[] = []
  let list: AgentListEntry[] = []
  let inflight = 0
  let maxInflight = 0
  let latency = 50
  let reply: (b: AgentPushBody) => PostResult = () => ({ status: 200, seq: posts.length })
  let listReads = 0
  const deps: AgentDeps = {
    session: () => 's1',
    messages: async id => transcripts.get(id),
    list: async () => { listReads++; return list },
    post: async body => {
      inflight++; maxInflight = Math.max(maxInflight, inflight)
      posts.push(JSON.parse(JSON.stringify(body))); times.push(now)
      const r = reply(body)
      await new Promise<void>(res => { timers.push({ at: now + latency, f: res, live: true }) })
      inflight--
      return r
    },
    daemonOk: async () => true,
    reensure: async () => {},
    now: () => now,
    after: (f, ms) => { const t = { at: now + ms, f, live: true }; timers.push(t); return () => { t.live = false } },
    log: () => {},
    ...over,
  }
  const agents = createAgents(deps)
  const advance = async (ms: number) => {
    const end = now + ms
    for (;;) {
      await flush()
      const next = timers.filter(t => t.live).sort((x, y) => x.at - y.at)[0]
      if (!next || next.at > end) break
      next.live = false
      now = Math.max(now, next.at)
      next.f()
    }
    now = end
    await flush()
  }
  const reg = (id: string, more: Partial<AgentReg> = {}): AgentReg => ({
    id, call: `toolu_${id}`, type: 'general-purpose', description: `task ${id}`, background: false, kind: 'subagent', startedAt: now, prompt: `do ${id}`, ...more,
  })
  return {
    agents, posts, times, transcripts, advance, reg,
    maxInflight: () => maxInflight, listReads: () => listReads,
    setList: (l: AgentListEntry[]) => { list = l },
    setReply: (f: (b: AgentPushBody) => PostResult) => { reply = f },
    setLatency: (ms: number) => { latency = ms },
    now: () => now,
  }
}

describe('push pacing (D4)', () => {
  it('eight agents changing 5 times a second: at most one push per agent per second, never two in flight', async () => {
    const r = rig()
    const ids = Array.from({ length: 8 }, (_, i) => `ag${i}`)
    for (const id of ids) { r.transcripts.set(id, [u(`do ${id}`)]); r.agents.register(r.reg(id)) }
    for (let tick = 0; tick < 50; tick++) { // 10 s at 5 changes a second
      for (const id of ids) {
        r.transcripts.get(id)!.push(a(`step ${tick}`))
        r.agents.touch(id)
      }
      await r.advance(200)
    }
    await r.advance(2000)
    expect(r.maxInflight()).toBe(1)
    for (const id of ids) {
      const ts = r.posts.map((p, i) => ({ p, t: r.times[i]! })).filter(x => x.p.agent === id).map(x => x.t)
      expect(ts.length).toBeGreaterThan(5)
      for (let i = 1; i < ts.length; i++) expect(ts[i]! - ts[i - 1]!).toBeGreaterThanOrEqual(1000)
    }
    // the last state arrived for each
    for (const id of ids) expect(r.posts.filter(p => p.agent === id).flatMap(p => p.messages).some(m => m.text === 'step 49')).toBe(true)
  })

  it('the first push and the `ended` push skip the throttle', async () => {
    const r = rig()
    r.transcripts.set('a1', [u('do a1')])
    r.agents.register(r.reg('a1'))
    await r.advance(100)
    expect(r.posts).toHaveLength(1) // at once
    r.transcripts.get('a1')!.push(a('done'))
    r.agents.turnComplete('a1', { reason: 'answer', durationMs: 1200 })
    await r.advance(100)
    expect(r.posts).toHaveLength(2) // 100 ms after the first, not 1,000
    expect(r.posts[1]).toMatchObject({ ended: true })
  })

  it('a 409 resends that agent in full and no other', async () => {
    const r = rig()
    r.transcripts.set('a1', [u('do a1'), a('x')])
    r.transcripts.set('a2', [u('do a2')])
    r.agents.register(r.reg('a1'))
    r.agents.register(r.reg('a2'))
    await r.advance(300)
    const before = r.posts.length
    r.transcripts.get('a1')!.push(a('y'))
    r.agents.touch('a1')
    let first = true
    r.setReply(b => { if (b.agent === 'a1' && first) { first = false; return { status: 409 } } return { status: 200, seq: 7 } })
    await r.advance(1200)
    const again = r.posts.slice(before)
    expect(again.map(p => p.agent)).toEqual(['a1', 'a1'])
    expect(again[1]).toMatchObject({ base: 0, from: 0 })
    expect(again[1]!.messages.map(m => m.text)).toEqual(['do a1', 'x', 'y'])
    expect(again[1]!.info).toMatchObject({ type: 'general-purpose', description: 'task a1' }) // the summary again too
  })

  it('a fork\'s first pushed message is its own task, not the inherited conversation', async () => {
    const r = rig()
    r.transcripts.set('f1', [u('old prompt'), a('old reply'), u('older'), a('x'), u('the fork task'), a('on it')])
    r.agents.register(r.reg('f1', { fork: true }))
    r.agents.turnStart('f1', 'the fork task')
    await r.advance(200)
    const body = r.posts.at(-1)!
    expect(body.messages[0]).toMatchObject({ role: 'user', text: 'the fork task' })
    expect(body.messages.map(m => m.text)).toEqual(['the fork task', 'on it'])
  })

  it('a fork whose task cannot be matched starts at the last prompt', async () => {
    const r = rig()
    r.transcripts.set('f2', [u('old'), a('x'), u('rewritten task'), a('y')])
    r.agents.register(r.reg('f2', { fork: true }))
    await r.advance(200)
    expect(r.posts.at(-1)!.messages[0]).toMatchObject({ text: 'rewritten task' })
  })

  it('a transcript without the task message (no persisted session) gets the spawn prompt in front', async () => {
    const r = rig()
    r.transcripts.set('a1', [a('working')])
    r.agents.register(r.reg('a1', { prompt: 'the task' }))
    await r.advance(200)
    expect(r.posts[0]!.messages.map(m => m.text)).toEqual(['the task', 'working'])
  })

  it('agent pushes are off for a daemon that does not speak agents, or that answers 404 for the route', async () => {
    const off = rig({ daemonOk: async () => false })
    off.transcripts.set('a1', [u('x')])
    off.agents.register(off.reg('a1'))
    await off.advance(2000)
    expect(off.posts).toHaveLength(0)
    const nf = rig()
    nf.transcripts.set('a1', [u('x')])
    nf.setReply(() => ({ status: 404 }))
    nf.agents.register(nf.reg('a1'))
    await nf.advance(200)
    nf.transcripts.get('a1')!.push(a('y'))
    nf.agents.touch('a1')
    await nf.advance(2000)
    expect(nf.posts).toHaveLength(1)
    // a session the daemon does not know yet is not a missing route: the next change tries again
    const unk = rig()
    unk.transcripts.set('a1', [u('x')])
    let n = 0
    unk.setReply(() => (n++ === 0 ? { status: 404, error: 'unknown session' } : { status: 200, seq: 1 }))
    unk.agents.register(unk.reg('a1'))
    await unk.advance(200)
    unk.transcripts.get('a1')!.push(a('y'))
    unk.agents.touch('a1')
    await unk.advance(2000)
    expect(unk.posts).toHaveLength(2)
  })

  it('an event for an agent no spawn registered causes no push', async () => {
    const r = rig()
    r.agents.turnStart('ghost', 'x')
    r.agents.touch('ghost')
    r.agents.turnComplete('ghost', { reason: 'answer' })
    await r.advance(3000)
    expect(r.posts).toHaveLength(0)
    expect(r.agents.has('ghost')).toBe(false)
  })

  it('reads the list once per batch, not once per push', async () => {
    const r = rig()
    for (const id of ['a', 'b', 'c']) { r.transcripts.set(id, [u(id)]); r.agents.register(r.reg(id)) }
    await r.advance(500)
    expect(r.posts).toHaveLength(3)
    expect(r.listReads()).toBeLessThanOrEqual(2)
  })
})

describe('info and status (D4, spike 1.1)', () => {
  it('maps the list and the end of a turn', () => {
    expect(['pending', 'running', 'waiting', 'idle', 'completed', 'failed', 'killed'].map(statusFromList))
      .toEqual(['running', 'running', 'waiting', 'idle', 'completed', 'failed', 'stopped'])
    expect(statusFromComplete('answer', 'subagent')).toBe('completed')
    expect(statusFromComplete('answer', 'teammate')).toBe('idle')
    expect(statusFromComplete('aborted', 'subagent')).toBe('stopped')
    expect(statusFromComplete('error', 'subagent')).toBe('failed')
    expect(statusFromComplete('refusal', 'subagent')).toBe('failed')
  })

  it('answer → completed with a duration; the final status is sent after the list dropped the agent', async () => {
    const r = rig()
    r.transcripts.set('a1', [u('do a1')])
    r.setList([{ id: 'a1', type: 'general-purpose', description: 'd', status: 'running', kind: 'local_agent', model: 'claude-haiku-5-5', startTime: 5 }])
    r.agents.register(r.reg('a1'))
    r.agents.turnStart('a1', 'do a1')
    await r.advance(100)
    expect(r.posts[0]!.info).toMatchObject({ status: 'running', model: 'claude-haiku-5-5', startedAt: 5 })
    expect(r.posts[0]!.info!.runStartedAt).toBeTypeOf('number')
    r.setList([]) // the list forgets a finished foreground agent within a second
    r.transcripts.get('a1')!.push(a('done'))
    r.agents.turnComplete('a1', { reason: 'answer', durationMs: 4020 })
    await r.advance(100)
    const last = r.posts.at(-1)!
    expect(last.ended).toBe(true)
    expect(last.info).toMatchObject({ status: 'completed', durationMs: 4020, runStartedAt: null })
    expect(last.info!.endedAt).toBeTypeOf('number')
    await r.advance(3000)
    expect(r.posts.at(-1)!.info?.status ?? 'completed').toBe('completed') // never reverted
    expect(r.agents.status('a1')).toBe('completed')
  })

  it('aborted → stopped, error → failed, a teammate\'s answer → idle', async () => {
    const r = rig()
    for (const id of ['x', 'y']) { r.transcripts.set(id, [u(id)]); r.agents.register(r.reg(id)) }
    r.transcripts.set('t', [u('t')]); r.agents.register(r.reg('t', { kind: 'teammate', background: true }))
    r.agents.turnComplete('x', { reason: 'aborted', durationMs: 10 })
    r.agents.turnComplete('y', { reason: 'error', durationMs: 10 })
    r.agents.turnComplete('t', { reason: 'answer', durationMs: 10 })
    await r.advance(500)
    expect([r.agents.status('x'), r.agents.status('y'), r.agents.status('t')]).toEqual(['stopped', 'failed', 'idle'])
    const last = (id: string) => r.posts.filter(p => p.agent === id).at(-1)!
    expect(last('x').info?.status).toBe('stopped')
    expect(last('y').info?.status).toBe('failed')
    expect(last('t').info?.status).toBe('idle')
    // a wake: running again, the run clock restarts, durations add up
    r.agents.turnStart('t', 'wake')
    r.agents.turnComplete('t', { reason: 'answer', durationMs: 30 })
    await r.advance(1500)
    expect(last('t').info?.durationMs).toBe(40)
  })

  it('only changed fields are sent', async () => {
    const r = rig()
    r.transcripts.set('a1', [u('do a1')])
    r.agents.register(r.reg('a1', { name: 'scout', model: 'claude-haiku-5-5' }))
    await r.advance(100)
    expect(r.posts[0]!.info).toMatchObject({ name: 'scout', model: 'claude-haiku-5-5', call: 'toolu_a1' })
    r.transcripts.get('a1')!.push(a('more'))
    r.agents.touch('a1')
    await r.advance(1100)
    expect(r.posts[1]!.info).toBeUndefined()
  })

  it('a teammate that left the list without an event is stopped; a killed row is stopped', async () => {
    const r = rig()
    r.transcripts.set('t', [u('t')])
    r.agents.register(r.reg('t', { kind: 'teammate', background: true }))
    r.setList([{ id: 't', type: 'teammate', description: 'd', status: 'idle', kind: 'in_process_teammate', startTime: 1 }])
    await r.advance(100)
    r.agents.touch('t'); await r.advance(1100)
    expect(r.agents.status('t')).toBe('idle')
    r.setList([{ id: 't', type: 'teammate', description: 'd', status: 'killed', kind: 'in_process_teammate', startTime: 1 }])
    await r.agents.afterStop('t')
    await r.advance(100)
    expect(r.agents.status('t')).toBe('stopped')
  })

  it('adopts the running agents of the list, not the ended ones', async () => {
    const r = rig()
    r.transcripts.set('ad1', [u('x')])
    await r.agents.adopt([
      { id: 'ad1', type: 'Explore', description: 'look', status: 'running', kind: 'local_agent', startTime: 7 },
      { id: 'ad2', type: 'Explore', description: 'old', status: 'completed', kind: 'local_agent', startTime: 7 },
    ], id => (id === 'ad1' ? 'toolu_main' : undefined))
    expect(r.agents.ids).toEqual(['ad1'])
    await r.advance(100)
    expect(r.posts[0]).toMatchObject({ agent: 'ad1', info: { call: 'toolu_main', type: 'Explore', startedAt: 7 } })
  })
})

describe('status-only agents (D3, spike 1.3)', () => {
  it('a workflow spawn produces info pushes with no messages, and never reads them', async () => {
    let reads = 0
    const r = rig({ messages: async () => { reads++; return [] } })
    r.agents.register(r.reg('wf1', { kind: 'workflow', statusOnly: true, call: 'toolu_workflow', type: 'workflow-subagent' }))
    r.agents.turnStart('wf1', 'computed task')
    await r.advance(200)
    r.agents.touch('wf1')
    r.agents.turnComplete('wf1', { reason: 'answer', durationMs: 17909 })
    await r.advance(1500)
    expect(reads).toBe(0)
    expect(r.posts.length).toBeGreaterThanOrEqual(2)
    for (const p of r.posts) { expect(p.messages).toEqual([]); expect(p.ended).toBeUndefined() }
    expect(r.posts[0]!.info).toMatchObject({ kind: 'workflow', statusOnly: true, call: 'toolu_workflow' })
    expect(r.posts.at(-1)!.info).toMatchObject({ status: 'completed', durationMs: 17909 })
    expect(r.agents.tracked('wf1')).toBe('status-only')
  })

  it('a messages deny for a pane teammate raises nothing, and a tracked agent whose read is denied still sends its status', async () => {
    const logs: string[] = []
    const r = rig({ log: l => logs.push(l) })
    r.agents.register(r.reg('pane@session-1', { kind: 'teammate', statusOnly: true, background: true }))
    r.setList([{ id: 'pane@session-1', type: 'teammate', description: 'd', status: 'idle', kind: 'in_process_teammate', teammateId: 'pane@session-1', startTime: 1 }])
    await r.advance(100)
    expect(r.posts[0]!.messages).toEqual([])
    expect(logs.filter(l => /not give|error|failed/.test(l))).toEqual([])
    // a read that is denied for an agent with runs: info only, one note
    r.transcripts.set('nr', undefined)
    r.agents.register(r.reg('nr'))
    await r.advance(100)
    expect(r.posts.at(-1)).toMatchObject({ agent: 'nr', messages: [] })
    expect(r.posts.at(-1)!.info).toBeDefined()
  })

  it('a pane teammate\'s status is swept from the list while it lives', async () => {
    const r = rig()
    r.agents.register(r.reg('pane@s', { kind: 'teammate', statusOnly: true, background: true }))
    r.setList([{ id: 'pane@s', type: 'teammate', description: 'd', status: 'running', kind: 'in_process_teammate', startTime: 1 }])
    await r.advance(100)
    r.setList([{ id: 'pane@s', type: 'teammate', description: 'd', status: 'idle', kind: 'in_process_teammate', startTime: 1 }])
    await r.advance(6000)
    expect(r.agents.status('pane@s')).toBe('idle')
    expect(r.posts.at(-1)!.info).toMatchObject({ status: 'idle' })
  })

  it('refuses an id the daemon would refuse', () => {
    const r = rig()
    expect(r.agents.register(r.reg('../etc'))).toBe(false)
    expect(r.agents.register(r.reg('helper@session-d2342cc5'))).toBe(true)
  })
})

describe('teammate transcripts (spike 1.1)', () => {
  it('collapses each run of consecutive prompts into its last', () => {
    const task = '<teammate-message>do it</teammate-message>'
    const wake = '<teammate-message>wake</teammate-message>'
    const live = [u(task), u(wake), u(task), a('1'), a('2'), u(wake), a('3')]
    expect(collapseUserRuns(live).map(m => m.text)).toEqual([task, '1', '2', wake, '3'])
    const settled = [u(task), a('1'), u(wake), a('3')]
    expect(collapseUserRuns(settled)).toBe(settled)
  })

  it('pushes the collapsed list', async () => {
    const r = rig()
    r.transcripts.set('h', [u('T'), u('W'), u('T'), a('1')])
    r.agents.register(r.reg('h', { kind: 'teammate', background: true }))
    await r.advance(100)
    expect(r.posts[0]!.messages.map(m => m.text)).toEqual(['T', '1'])
  })
})
