// The agents data layer (subagent-view 8.1, 8.2): the summary table from the two events, the gate, and runs fetched on demand.
import { describe, expect, it } from 'vitest'
import { createEffect, createRoot, createSignal } from 'solid-js'
import type { AgentIndex, AgentSummary, IndexTurn, SessionIndex, Turn } from '../../../shared/model'
import { createSessionRoot, type Session } from './session'
import type { Transport } from './transport'
import type { VisibilitySource } from './agents'

const sum = (id: string, over: Partial<AgentSummary> = {}): AgentSummary => ({
  id, call: `toolu_${id}`, type: 'Explore', description: `agent ${id}`, background: false, kind: 'subagent', status: 'running',
  startedAt: 1000, runs: 1, rev: 1, sealed: false, live: { k: 1, rev: 1 }, ...over,
})
const line = (n: number, rev: number, sealed: boolean): IndexTurn => ({ n, rev, sealed, prompt: `task ${n}`, failed: false, counts: { code: 0, diagrams: 0, tables: 0 } as any, items: 1 })
const run = (k: number, rev: number, texts: string[], sealed = false): Turn => ({
  n: k, rev, sealed, prompt: `task ${k}`, failed: false, items: texts.map(md => ({ kind: 'text' as const, md })),
} as unknown as Turn)

interface Fake {
  t: Transport
  log: string[]
  emit(type: string, data: unknown): void
  ready(): boolean
  /** the run the fake serves for agent a1 */
  serve: { run: Turn; delay: number; index: AgentIndex | null }
}
function fake(idx: SessionIndex): Fake {
  let on: ((type: string, data: string, id?: string) => void) | undefined
  const log: string[] = []
  const serve: Fake['serve'] = { run: run(1, 1, ['one']), delay: 0, index: null }
  const t: Transport = {
    async fetch(path) {
      log.push(path)
      if (path === 'index') return new Response(JSON.stringify(idx), { status: 200 })
      if (serve.delay) await new Promise(r => setTimeout(r, serve.delay))
      if (/^a\/a1\/r\/1/.test(path)) return new Response(JSON.stringify(serve.run), { status: 200 })
      if (/^a\/a1(\?|$)/.test(path) && serve.index) return new Response(JSON.stringify(serve.index), { status: 200 })
      return new Response('{}', { status: 404 })
    },
    events(_p, cb, onState) { on = cb; queueMicrotask(() => onState('live')); return () => { on = undefined } },
  }
  return { t, log, serve, emit: (type, data) => on!(type, JSON.stringify(data), type.startsWith('agent') ? undefined : '3'), ready: () => !!on }
}
const until = async (f: () => boolean, ms = 1000) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 2)); expect(f()).toBe(true) }
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const index = (agents?: { total: number; running: number }): SessionIndex => ({ session: 's', seq: 3, turns: [], files: [], ...(agents ? { agents } : {}) } as unknown as SessionIndex)

function visibility(hidden = false) {
  const fns = new Set<() => void>()
  const v = { hidden, set(h: boolean) { v.hidden = h; for (const f of fns) f() } }
  const src: VisibilitySource = { hidden: () => v.hidden, listen(fn) { fns.add(fn); return () => fns.delete(fn) } }
  return { v, src }
}

async function open(idx: SessionIndex, vis?: VisibilitySource): Promise<{ s: Session; f: Fake }> {
  const f = fake(idx)
  const s = createSessionRoot('s', { transport: f.t, visibility: vis })
  await until(f.ready)
  return { s, f }
}

describe('8.1 the summary table', () => {
  it('the agents event fills the table and an agent event upserts', async () => {
    const { s, f } = await open(index({ total: 2, running: 2 }))
    expect(s.agents.on()).toBe(true)
    f.emit('agents', { agents: [sum('a1'), sum('a2')] })
    expect(s.agents.state.order).toEqual(['a1', 'a2'])
    f.emit('agent', sum('a2', { status: 'completed', rev: 2, sealed: true, live: undefined }))
    expect(s.agents.state.agents.a2!.status).toBe('completed')
    expect(s.agents.running()).toBe(1)
    f.emit('agent', sum('a3', { startedAt: 3000 }))
    expect(s.agents.state.order).toEqual(['a1', 'a2', 'a3'])
    expect(s.agents.total()).toBe(3)
    s.close()
  })

  it('an older agent event is ignored', async () => {
    const { s, f } = await open(index({ total: 1, running: 0 }))
    f.emit('agents', { agents: [sum('a1', { rev: 5, status: 'completed', sealed: true })] })
    f.emit('agent', sum('a1', { rev: 4, status: 'running' }))
    expect(s.agents.state.agents.a1!.status).toBe('completed')
    expect(s.agents.state.agents.a1!.rev).toBe(5)
    s.close()
  })

  it('a replayed agents event changes nothing', async () => {
    const { s, f } = await open(index({ total: 2, running: 2 }))
    f.emit('agents', { agents: [sum('a1'), sum('a2')] })
    const a1 = s.agents.state.agents.a1
    let runs = 0
    const dispose = createRoot(d => { createEffect(() => { void s.agents.state.order.length; void s.agents.state.agents.a1!.status; void s.agents.state.agents.a2!.rev; runs++ }); return d })
    const before = runs
    f.emit('agents', { agents: [sum('a1'), sum('a2')] })
    await sleep(5)
    expect(runs).toBe(before)
    expect(s.agents.state.agents.a1).toBe(a1)
    dispose(); s.close()
  })

  it('the table beats replayed index counts once it is loaded', async () => {
    const { s, f } = await open(index({ total: 2, running: 2 }))
    expect(s.agents.running()).toBe(2) // from the index before the first agents event
    f.emit('agents', { agents: [sum('a1', { status: 'completed', sealed: true }), sum('a2', { status: 'completed', sealed: true })] })
    f.emit('index', index({ total: 2, running: 2 })) // a replayed index with stale counts
    expect(s.agents.running()).toBe(0)
    s.close()
  })

  it('an index without agents keeps on() false', async () => {
    const { s, f } = await open(index())
    expect(s.agents.on()).toBe(false)
    f.emit('index', index())
    expect(s.agents.on()).toBe(false)
    expect(s.agents.summary('a1')).toBeUndefined()
    await sleep(5)
    expect(f.log.filter(p => p.startsWith('a/'))).toEqual([]) // no on-demand summary without the gate
    s.close()
  })

  it('a missing summary is fetched once through a/<id>', async () => {
    const { s, f } = await open(index({ total: 1, running: 1 }))
    f.serve.index = { ...sum('a1'), runList: [line(1, 1, false)] }
    expect(s.agents.summary('a1')).toBeUndefined()
    expect(s.agents.summary('a1')).toBeUndefined()
    await until(() => !!s.agents.state.agents.a1)
    expect(f.log.filter(p => p.startsWith('a/'))).toEqual(['a/a1'])
    s.close()
  })
})

describe('8.2 runs on demand', () => {
  it('five closed agents cause no run request', async () => {
    const { s, f } = await open(index({ total: 5, running: 5 }))
    f.emit('agents', { agents: ['a1', 'a2', 'a3', 'a4', 'a5'].map(id => sum(id)) })
    for (const id of ['a1', 'a2', 'a3', 'a4', 'a5']) s.agents.summary(id)
    await sleep(20)
    expect(f.log.filter(p => p.startsWith('a/'))).toEqual([])
    s.close()
  })

  it('ten agent events in a burst cause at most two fetches of the live run', async () => {
    const { s, f } = await open(index({ total: 1, running: 1 }))
    f.serve.index = { ...sum('a1'), runList: [line(1, 1, false)] }
    f.emit('agents', { agents: [sum('a1')] })
    f.serve.delay = 30
    const dispose = createRoot(d => { s.agents.useAgent(() => 'a1'); s.agents.useRun(() => 'a1', () => 1); return d })
    await until(() => s.agents.state.runs['a1/1']?.state === 'data')
    const before = f.log.filter(p => p.startsWith('a/a1/r/')).length
    expect(before).toBe(1)
    for (let r = 2; r <= 11; r++) {
      f.serve.run = run(1, r, ['one', `step ${r}`])
      f.emit('agent', sum('a1', { rev: r, live: { k: 1, rev: r } }))
    }
    await sleep(200)
    const after = f.log.filter(p => p.startsWith('a/a1/r/')).length
    expect(after - before).toBeLessThanOrEqual(2)
    const rec = s.agents.state.runs['a1/1']!
    expect(rec.state === 'data' && rec.rev).toBe(11) // the latest wins
    expect(f.log.filter(p => p.startsWith('a/a1/r/')).every(p => !p.includes('?rev='))).toBe(true) // the live run: no rev
    dispose(); s.close()
  })

  it('an unchanged item keeps its store proxy after a reconcile', async () => {
    const { s, f } = await open(index({ total: 1, running: 1 }))
    f.serve.index = { ...sum('a1'), runList: [line(1, 1, false)] }
    f.emit('agents', { agents: [sum('a1')] })
    const dispose = createRoot(d => { s.agents.useAgent(() => 'a1'); s.agents.useRun(() => 'a1', () => 1); return d })
    await until(() => s.agents.state.runs['a1/1']?.state === 'data')
    const rec = () => s.agents.state.runs['a1/1'] as Extract<ReturnType<typeof s.agents.useRun> extends () => infer R ? R : never, { state: 'data' }>
    const first = rec().value.items[0]
    f.serve.run = run(1, 2, ['one', 'two'])
    f.emit('agent', sum('a1', { rev: 2, live: { k: 1, rev: 2 } }))
    await until(() => rec().rev === 2)
    expect(rec().value.items.length).toBe(2)
    expect(rec().value.items[0]).toBe(first)
    dispose(); s.close()
  })

  it('a sealed run is fetched at its rev and not again while cached', async () => {
    const { s, f } = await open(index({ total: 1, running: 0 }))
    const sealed = sum('a1', { status: 'completed', sealed: true, live: undefined, rev: 4 })
    f.serve.index = { ...sealed, runList: [line(1, 4, true)] }
    f.serve.run = run(1, 4, ['done'], true)
    f.emit('agents', { agents: [sealed] })
    const [on, setOn] = createSignal(true)
    const dispose = createRoot(d => { s.agents.useAgent(() => 'a1', on); s.agents.useRun(() => 'a1', () => 1, on); return d })
    await until(() => s.agents.state.runs['a1/1']?.state === 'data')
    expect(f.log.filter(p => p.startsWith('a/a1'))).toEqual(['a/a1?rev=4', 'a/a1/r/1?rev=4'])
    setOn(false); setOn(true) // closed and opened again
    await sleep(20)
    expect(f.log.filter(p => p.startsWith('a/a1'))).toHaveLength(2)
    dispose(); s.close()
  })

  it('a hidden document fetches nothing; one fetch follows on visibilitychange', async () => {
    const vis = visibility(true)
    const { s, f } = await open(index({ total: 1, running: 1 }), vis.src)
    f.serve.index = { ...sum('a1'), runList: [line(1, 1, false)] }
    f.emit('agents', { agents: [sum('a1')] })
    const dispose = createRoot(d => { s.agents.useAgent(() => 'a1'); s.agents.useRun(() => 'a1', () => 1); return d })
    await sleep(20)
    expect(f.log.filter(p => p.startsWith('a/'))).toEqual([])
    for (let r = 2; r <= 4; r++) f.emit('agent', sum('a1', { rev: r, live: { k: 1, rev: r } }))
    await sleep(20)
    expect(f.log.filter(p => p.startsWith('a/'))).toEqual([])
    f.serve.run = run(1, 4, ['x'])
    vis.v.set(false)
    await until(() => s.agents.state.runs['a1/1']?.state === 'data')
    await sleep(20)
    expect(f.log.filter(p => p.startsWith('a/a1/r/'))).toHaveLength(1)
    dispose(); s.close()
  })

  it('a 404 is "missing", another failure is "error"', async () => {
    const { s, f } = await open(index({ total: 1, running: 1 }))
    f.emit('agents', { agents: [sum('zz')] })
    const dispose = createRoot(d => { s.agents.useAgent(() => 'zz'); return d })
    await until(() => s.agents.state.index.zz?.state === 'missing')
    f.t.fetch = async () => { throw new TypeError('offline') }
    s.agents.retryAgent('zz')
    await until(() => s.agents.state.index.zz?.state === 'error')
    dispose(); s.close()
  })
})
