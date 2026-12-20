import { describe, expect, it, vi } from 'vitest'
import { createControls, PUSH_DEBOUNCE_MS, type ControlsDeps, type ControlsEngine } from './controls'
import type { ControlRelay, ControlsState, Mode } from '../src/shared/controls-protocol'
import type { ModeKeys, ModeSwitch } from './mode-keys'

const tick = async (n = 60) => { for (let i = 0; i < n; i++) await Promise.resolve() }

function rig(over: { engine?: Partial<ControlsEngine>; keys?: Partial<ModeKeys>; deps?: Partial<ControlsDeps> } = {}) {
  const w = {
    status: 'idle' as 'idle' | 'busy' | 'waiting',
    mode: 'default' as string,
    rows: [
      { key: 'model', value: 'opus', options: ['default', 'sonnet', 'opus'], isLocked: false },
      { key: 'thinking', value: true, isLocked: false },
    ] as { key: string; value: unknown; options?: string[]; isLocked: boolean }[],
    settings: {} as Record<string, unknown>,
  }
  const timers: { f: () => void; ms: number; live: boolean }[] = []
  const pushed: ControlsState[] = []
  const commands: any[][] = []
  const runs: { command: string; args?: string; resolve: () => void }[] = []
  const aborts: string[] = []
  // agents (subagent-view D8): what the engine lists, what TaskStop was given, and how the mod holds each id
  const agents = {
    list: [] as { id: string; status: string }[],
    held: {} as Record<string, 'runs' | 'status-only'>,
    stops: [] as unknown[],
    after: [] as string[],
    stop: async (_id: string): Promise<{ deny?: string } | undefined> => undefined,
  }
  const engine: ControlsEngine = {
    sessionInfo: async () => ({ status: w.status }),
    model: async () => 'claude-opus-5-5',
    cwd: async () => '/work/p',
    mode: async () => w.mode,
    configList: async () => w.rows.map(r => ({ ...r })),
    configSet: vi.fn(async (a: { key: string; value: string | boolean }) => { const row = w.rows.find(r => r.key === a.key)!; row.value = a.value; return { value: a.value } }),
    commandRun: vi.fn((a: { command: string; args?: string }) => new Promise<unknown>(res => { runs.push({ ...a, resolve: () => res({}) }) })),
    commandList: async () => [
      { name: 'compact', description: 'Compact', source: 'builtin' as const },
      { name: 'opsx:propose', description: 'Propose', source: 'plugin' as const, plugin: 'opsx' },
    ],
    abort: async id => { aborts.push(id) },
    agentList: async () => agents.list.map(a => ({ ...a })),
    taskStop: vi.fn(async (id: string) => { agents.stops.push(id); return agents.stop(id) }),
    settings: async () => w.settings,
    ...over.engine,
  }
  const keys: ModeKeys = {
    supported: () => true,
    noteMode: () => {},
    switchTo: vi.fn(async (_f: Mode, t: Mode): Promise<ModeSwitch> => { w.mode = t; return { ok: true, mode: t, presses: 1 } }),
    ...over.keys,
  } as ModeKeys
  const closed: string[] = []
  const deps: ControlsDeps = {
    engine, keys, session: () => 's1',
    reportState: async (_s, st) => { pushed.push(st); return true },
    reportCommands: async (_s, c) => { commands.push(c); return true },
    after: (f, ms) => { const t = { f, ms, live: true }; timers.push(t); return () => { t.live = false } },
    closeAsks: s => closed.push(s),
    agents: { tracked: id => agents.held[id], afterStop: async id => { agents.after.push(id) } },
    log: () => {},
    ...over.deps,
  }
  const c = createControls(deps)
  const fire = async () => { for (const t of timers.splice(0)) if (t.live) t.f(); await tick() }
  const call = (op: ControlRelay['op'], args: Record<string, unknown> = {}) => c.handle({ id: 'x', op, args })
  return { c, w, keys, engine, pushed, commands, runs, aborts, closed, fire, call, timers, agents }
}

describe('state reports', () => {
  it('builds the state from the engine: mode, model row and id, thinking, status, cwd', async () => {
    const r = rig()
    r.w.mode = 'plan'
    const s = await r.c.snapshot()
    expect(s).toMatchObject({
      status: 'idle', turn: false, cwd: '/work/p',
      mode: { value: 'plan', switchable: 'keys' },
      model: { value: 'opus', id: 'claude-opus-5-5', options: ['default', 'sonnet', 'opus'], locked: false },
      thinking: { value: true, locked: false },
    })
    expect(s.mode.offered).toEqual(['default', 'acceptEdits', 'plan'])
  })

  it('a locked thinking row is reported locked, a missing one is null', async () => {
    const r = rig()
    r.w.rows[1]!.isLocked = true
    expect((await r.c.snapshot()).thinking).toEqual({ value: true, locked: true })
    r.w.rows.pop()
    expect((await r.c.snapshot()).thinking).toBeNull()
  })

  it('effort comes from settings before any turn (model entry first), then from the turn step', async () => {
    const r = rig()
    r.w.settings = { effortLevel: 'medium', modelSettings: { opus: { effortLevel: 'high' } } }
    expect((await r.c.snapshot()).effort).toMatchObject({ value: 'high', source: 'settings' })
    r.w.settings = { effortLevel: 'medium' }
    expect((await r.c.snapshot()).effort).toMatchObject({ value: 'medium', source: 'settings' })
    r.c.turnStep({ index: 0, effort: 'xhigh' })
    expect((await r.c.snapshot()).effort).toMatchObject({ value: 'xhigh', source: 'turn', levels: ['low', 'medium', 'high', 'xhigh', 'max'] })
  })

  it('a main turn counts as a turn, a background agent\'s does not', async () => {
    const r = rig()
    r.c.turnStart({ turnId: 'bg', agentId: 'a1' })
    expect((await r.c.snapshot()).turn).toBe(false)
    r.c.turnStart({ turnId: 't1' })
    expect((await r.c.snapshot()).turn).toBe(true)
    r.c.turnComplete({ turnId: 'bg', agentId: 'a1' })
    expect((await r.c.snapshot()).turn).toBe(true)
    r.c.turnComplete({ turnId: 't1' })
    expect((await r.c.snapshot()).turn).toBe(false)
  })

  it('each hook causes one push, coalesced to 100 ms', async () => {
    const r = rig()
    r.c.turnStart({ turnId: 't1' })
    r.c.turnStart({ turnId: 't1' })
    expect(r.timers).toHaveLength(1)
    expect(r.timers[0]!.ms).toBe(PUSH_DEBOUNCE_MS)
    await r.fire()
    expect(r.pushed).toHaveLength(1)
    expect(r.pushed[0]!.turn).toBe(true)

    r.w.mode = 'acceptEdits'; r.c.noteMode('acceptEdits'); await r.fire()
    expect(r.pushed.at(-1)!.mode.value).toBe('acceptEdits')
    r.w.rows[0]!.value = 'sonnet'; r.c.configChanged(); await r.fire()
    expect(r.pushed.at(-1)!.model.value).toBe('sonnet')
    r.c.turnStep({ index: 0, effort: 'low' }); await r.fire()
    expect(r.pushed.at(-1)!.effort.value).toBe('low')
    r.c.turnComplete({ turnId: 't1' }); await r.fire()
    expect(r.pushed.at(-1)!.turn).toBe(false)
    expect(r.pushed).toHaveLength(5)
    expect(new Set(r.pushed.map(p => p.rev)).size).toBe(5)
  })

  it('commands that change the controls push; others only refresh the command list', async () => {
    const r = rig()
    r.c.commandRan('compact'); await r.fire()
    expect(r.pushed).toHaveLength(0)
    expect(r.commands).toHaveLength(1)
    r.w.rows[0]!.value = 'sonnet'
    r.c.commandRan('model'); await r.fire()
    expect(r.pushed).toHaveLength(1)
  })

  it('an unchanged state is not pushed twice, but a reconnect sends it again', async () => {
    const r = rig()
    r.c.configChanged(); await r.fire()
    r.c.configChanged(); await r.fire()
    expect(r.pushed).toHaveLength(1)
    r.c.reconnected(); await r.fire()
    expect(r.pushed).toHaveLength(2)
    expect(r.commands).toHaveLength(1) // the list is sent again with it
  })

  it('a push the daemon refused is sent again with the next poke, even though the state is unchanged', async () => {
    let ok = false
    const seen: ControlsState[] = []
    const r = rig({ deps: { reportState: async (_s, st) => { seen.push(st); return ok } } })
    r.c.configChanged(); await r.fire()
    expect(seen).toHaveLength(1)
    ok = true
    r.c.configChanged(); await r.fire()
    expect(seen).toHaveLength(2)
    r.c.configChanged(); await r.fire()
    expect(seen).toHaveLength(2) // taken now: unchanged is skipped
  })

  it('switchable is plan-only without keys, and no when already in plan', async () => {
    const r = rig({ keys: { supported: () => false } })
    expect((await r.c.snapshot()).mode.switchable).toBe('plan-only')
    r.w.mode = 'plan'
    expect((await r.c.snapshot()).mode.switchable).toBe('no')
  })

  it('offered grows with the modes seen', async () => {
    const r = rig()
    r.w.mode = 'bypassPermissions'
    const s = await r.c.snapshot()
    expect(s.mode.offered).toEqual(['default', 'acceptEdits', 'plan', 'bypassPermissions'])
  })
})

describe('command list', () => {
  it('maps to {name, description, source, plugin?} in the engine\'s order, on a `commands` request', async () => {
    const r = rig()
    expect(await r.call('commands')).toEqual({ ok: true, result: 'listed' })
    expect(r.commands[0]).toEqual([
      { name: 'compact', description: 'Compact', source: 'builtin' },
      { name: 'opsx:propose', description: 'Propose', source: 'plugin', plugin: 'opsx' },
    ])
  })
})

describe('Stop', () => {
  it('aborts the main turn and answers stopped, closing the asks as well', async () => {
    const r = rig()
    r.c.turnStart({ turnId: 't1' })
    const out = await r.call('stop')
    expect(out).toMatchObject({ ok: true, result: 'stopped' })
    expect(r.aborts).toEqual(['t1'])
    expect(r.closed).toEqual(['s1'])
  })

  it('answers idle with no turn, and for a second Stop after the turn ended', async () => {
    const r = rig()
    expect(await r.call('stop')).toMatchObject({ ok: true, result: 'idle' })
    r.c.turnStart({ turnId: 't1' })
    await r.call('stop')
    r.c.turnComplete({ turnId: 't1' })
    expect(await r.call('stop')).toMatchObject({ ok: true, result: 'idle' })
    expect(r.aborts).toEqual(['t1'])
  })

  it('a background agent\'s turn alone is no turn to stop', async () => {
    const r = rig()
    r.c.turnStart({ turnId: 'bg', agentId: 'a' })
    expect(await r.call('stop')).toMatchObject({ result: 'idle' })
    expect(r.aborts).toEqual([])
  })

  it('an abort the engine refuses while the turn runs is `unavailable`; one that raced the turn\'s end is idle', async () => {
    const r = rig({ engine: { abort: async () => { throw new Error('nope') } } })
    r.c.turnStart({ turnId: 't1' })
    expect(await r.call('stop')).toMatchObject({ ok: false, error: { code: 'unavailable' } })
    const r2 = rig({ engine: { abort: async () => { r2.c.turnComplete({ turnId: 't1' }); throw new Error('gone') } } })
    r2.c.turnStart({ turnId: 't1' })
    expect(await r2.call('stop')).toMatchObject({ ok: true, result: 'idle' })
  })

  it('is answered while a mode switch is in progress (and the switch is not cut)', async () => {
    let finish!: (s: ModeSwitch) => void
    const r = rig({ keys: { switchTo: () => new Promise<ModeSwitch>(res => { finish = res }) } })
    r.c.turnStart({ turnId: 't1' })
    r.w.status = 'busy'
    const mode = r.call('mode', { value: 'acceptEdits' })
    await tick()
    expect(finish).toBeTypeOf('function') // the press sequence is running
    const stop = await r.call('stop') // answered at once, not queued behind it
    expect(stop).toMatchObject({ ok: true, result: 'stopped' })
    // model and thinking are not held either
    expect(await r.call('model', { value: 'sonnet' })).toMatchObject({ ok: true })
    finish({ ok: true, mode: 'acceptEdits', presses: 1 })
    expect(await mode).toMatchObject({ ok: true, result: 'done' })
  })

  it('two mode requests do not interleave their presses', async () => {
    const order: string[] = []
    const finishers: ((s: ModeSwitch) => void)[] = []
    const r = rig({ keys: { switchTo: (_f, t) => { order.push(`start ${t}`); return new Promise<ModeSwitch>(res => finishers.push(res)) } } })
    const a = r.call('mode', { value: 'acceptEdits' })
    const b = r.call('mode', { value: 'plan' })
    await tick()
    expect(order).toEqual(['start acceptEdits'])
    finishers[0]!({ ok: true, mode: 'acceptEdits', presses: 1 }); r.w.mode = 'acceptEdits'
    await a
    await tick()
    expect(order).toEqual(['start acceptEdits', 'start plan'])
    finishers[1]!({ ok: true, mode: 'plan', presses: 1 })
    await b
  })
})

describe('permission mode', () => {
  it('switches through the keys and answers done with the new state', async () => {
    const r = rig()
    const out = await r.call('mode', { value: 'plan' })
    expect(out).toMatchObject({ ok: true, result: 'done', state: { mode: { value: 'plan' } } })
    expect(r.keys.switchTo).toHaveBeenCalledWith('default', 'plan')
  })

  it('refuses an unconfirmed bypass or auto without pressing, accepts a confirmed one (idle, any path)', async () => {
    const r = rig()
    expect(await r.call('mode', { value: 'bypassPermissions' })).toMatchObject({ ok: false, error: { code: 'confirm_required' } })
    expect(await r.call('mode', { value: 'auto' })).toMatchObject({ ok: false, error: { code: 'confirm_required' } })
    expect(r.keys.switchTo).not.toHaveBeenCalled()
    expect(await r.call('mode', { value: 'auto', confirm: true })).toMatchObject({ ok: true, result: 'done' })
  })

  it('refuses a bad value, and a mode that is already current is done without a key', async () => {
    const r = rig()
    expect(await r.call('mode', { value: 'nope' })).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    expect(await r.call('mode', { value: 'default' })).toMatchObject({ ok: true, result: 'done' })
    expect(r.keys.switchTo).not.toHaveBeenCalled()
  })

  it('refuses while a dialog waits (busy), pressing nothing', async () => {
    const r = rig()
    r.w.status = 'waiting'
    expect(await r.call('mode', { value: 'plan' })).toMatchObject({ ok: false, error: { code: 'busy' } })
    expect(r.keys.switchTo).not.toHaveBeenCalled()
  })

  it('busy rule: leaving plan for default passes a looser mode once it is known, so it is refused with nothing pressed; accept edits from default is allowed', async () => {
    const r = rig()
    r.w.status = 'busy'
    r.w.mode = 'acceptEdits'
    expect(await r.call('mode', { value: 'plan' })).toMatchObject({ ok: true })
    // plan -> default while busy, with auto seen: the cycle passes auto
    r.w.mode = 'auto'; await r.c.snapshot() // sighting
    r.w.mode = 'plan'
    ;(r.keys.switchTo as any).mockClear()
    expect(await r.call('mode', { value: 'default' })).toMatchObject({ ok: false, error: { code: 'busy' }, state: { mode: { value: 'plan' } } })
    expect(r.keys.switchTo).not.toHaveBeenCalled()
    r.w.mode = 'default'
    expect(await r.call('mode', { value: 'acceptEdits' })).toMatchObject({ ok: true })
  })

  it('an unseen mode is tried when idle, and refused as mode_unavailable while busy', async () => {
    const r = rig()
    r.w.status = 'busy'
    expect(await r.call('mode', { value: 'bypassPermissions', confirm: true })).toMatchObject({ ok: false, error: { code: 'mode_unavailable' } })
    expect(r.keys.switchTo).not.toHaveBeenCalled()
  })

  it('reports mode_unavailable from the keys with the mode back at the start', async () => {
    const r = rig({ keys: { switchTo: async () => ({ ok: false, code: 'mode_unavailable', message: 'not in the cycle', mode: 'default', presses: 4 }) } })
    expect(await r.call('mode', { value: 'bypassPermissions', confirm: true })).toMatchObject({ ok: false, error: { code: 'mode_unavailable' }, state: { mode: { value: 'default' } } })
  })

  describe('without key support', () => {
    const noKeys = { keys: { supported: () => false } }
    it('enters plan through /plan when idle', async () => {
      const r = rig(noKeys)
      const p = r.call('mode', { value: 'plan' })
      await tick()
      expect(r.runs[0]).toMatchObject({ command: 'plan' })
      r.runs[0]!.resolve()
      expect(await p).toMatchObject({ ok: true, result: 'done' })
      expect(r.keys.switchTo).not.toHaveBeenCalled()
    })
    it('queues /plan while busy', async () => {
      const r = rig(noKeys)
      r.w.status = 'busy'
      expect(await r.call('mode', { value: 'plan' })).toMatchObject({ ok: true, result: 'queued' })
      expect(r.runs).toHaveLength(1)
    })
    it('refuses every other target as unsupported, and plan when already in plan', async () => {
      const r = rig(noKeys)
      expect(await r.call('mode', { value: 'acceptEdits' })).toMatchObject({ ok: false, error: { code: 'unsupported' } })
      r.w.mode = 'plan'
      expect(await r.call('mode', { value: 'default' })).toMatchObject({ ok: false, error: { code: 'unsupported' } })
      expect(r.runs).toHaveLength(0)
    })
  })
})

describe('model and thinking', () => {
  it('sets a model from the row\'s options and answers done with the state', async () => {
    const r = rig()
    expect(await r.call('model', { value: 'sonnet' })).toMatchObject({ ok: true, result: 'done', state: { model: { value: 'sonnet' } } })
    expect(r.engine.configSet).toHaveBeenCalledWith({ key: 'model', value: 'sonnet' })
  })
  it('refuses a value the row does not list, a locked row, and a {deny}', async () => {
    const r = rig()
    expect(await r.call('model', { value: 'gpt' })).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    expect(await r.call('model', {})).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    r.w.rows[0]!.isLocked = true
    expect(await r.call('model', { value: 'sonnet' })).toMatchObject({ ok: false, error: { code: 'locked' } })
    expect(r.engine.configSet).not.toHaveBeenCalled()
    r.w.rows[0]!.isLocked = false
    ;(r.engine.configSet as any).mockResolvedValueOnce({ deny: 'managed policy' })
    expect(await r.call('model', { value: 'sonnet' })).toMatchObject({ ok: false, error: { code: 'locked', message: 'managed policy' } })
  })
  it('toggles thinking; locked and missing rows are refused with the reason', async () => {
    const r = rig()
    expect(await r.call('thinking', { value: false })).toMatchObject({ ok: true, state: { thinking: { value: false } } })
    expect(await r.call('thinking', { value: 'x' })).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    r.w.rows[1]!.isLocked = true
    expect(await r.call('thinking', { value: true })).toMatchObject({ ok: false, error: { code: 'locked' } })
    r.w.rows.pop()
    expect(await r.call('thinking', { value: true })).toMatchObject({ ok: false, error: { code: 'unsupported' } })
  })
})

describe('effort', () => {
  it('refuses a level it does not offer', async () => {
    const r = rig()
    expect(await r.call('effort', { value: 'ultra' })).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    expect(r.runs).toHaveLength(0)
  })
  it('is done when idle: runs /effort and waits for it', async () => {
    const r = rig()
    const p = r.call('effort', { value: 'high' })
    await tick()
    expect(r.runs[0]).toMatchObject({ command: 'effort', args: 'high' })
    r.runs[0]!.resolve()
    const out = await p
    expect(out).toMatchObject({ ok: true, result: 'done', state: { effort: { value: 'high' } } })
    expect((out as any).state.effort.pending).toBeUndefined()
  })
  it('is queued when busy, with pending set at once, then cleared when the level applies', async () => {
    const r = rig()
    r.w.status = 'busy'
    const out = await r.call('effort', { value: 'low' })
    expect(out).toMatchObject({ ok: true, result: 'queued', state: { effort: { pending: 'low' } } })
    r.w.status = 'idle'
    r.runs[0]!.resolve()
    await tick()
    const s = await r.c.snapshot()
    expect(s.effort.pending).toBeUndefined()
    expect(s.effort.value).toBe('low')
    await r.fire()
    expect(r.pushed.at(-1)!.effort).toMatchObject({ value: 'low' })
  })
  it('pending is cleared on session.load, and the old run no longer sets it', async () => {
    const r = rig()
    r.w.status = 'busy'
    await r.call('effort', { value: 'low' })
    r.c.reset()
    expect((await r.c.snapshot()).effort.pending).toBeUndefined()
    r.runs[0]!.resolve()
    await tick()
    expect((await r.c.snapshot()).effort.value).not.toBe('low')
  })
  it('the newer queued level wins', async () => {
    const r = rig()
    r.w.status = 'busy'
    await r.call('effort', { value: 'low' })
    await r.call('effort', { value: 'max' })
    r.runs[0]!.resolve(); await tick()
    expect((await r.c.snapshot()).effort.pending).toBe('max')
    r.runs[1]!.resolve(); await tick()
    const s = await r.c.snapshot()
    expect(s.effort.pending).toBeUndefined()
    expect(s.effort.value).toBe('max')
  })
  it('a queued /effort that fails clears pending', async () => {
    const r = rig({ engine: { commandRun: vi.fn(async () => { throw new Error('unknown level') }) } })
    r.w.status = 'busy'
    await r.call('effort', { value: 'low' })
    await tick()
    expect((await r.c.snapshot()).effort.pending).toBeUndefined()
  })
})

describe('stop-agent (subagent-view D8)', () => {
  it('stops a tracked running agent with TaskStop and its engine id, then refreshes its status', async () => {
    const r = rig()
    r.agents.held['a1'] = 'runs'
    r.agents.list = [{ id: 'a1', status: 'running' }, { id: 'a2', status: 'running' }]
    const out = await r.call('stop-agent', { agent: 'a1' })
    expect(out).toMatchObject({ ok: true, result: 'stopped' })
    expect(r.agents.stops).toEqual(['a1'])
    expect(r.engine.taskStop).toHaveBeenCalledTimes(1)
    expect(r.engine.taskStop).toHaveBeenCalledWith('a1') // the id alone: the flat `{tool, task_id}` input is register.tsx's
    await tick()
    expect(r.agents.after).toEqual(['a1'])
    expect(r.aborts).toEqual([]) // the main turn is not touched
  })

  it('waiting and idle agents are stopped too', async () => {
    const r = rig()
    for (const status of ['waiting', 'idle']) {
      r.agents.held['a1'] = 'runs'
      r.agents.list = [{ id: 'a1', status }]
      expect(await r.call('stop-agent', { agent: 'a1' })).toMatchObject({ ok: true, result: 'stopped' })
    }
    expect(r.agents.stops).toEqual(['a1', 'a1'])
  })

  it('refuses an id the mod does not track for this session: not_found, TaskStop never called (a name is never passed)', async () => {
    const r = rig()
    r.agents.list = [{ id: 'other', status: 'running' }]
    expect(await r.call('stop-agent', { agent: 'other' })).toMatchObject({ ok: false, error: { code: 'not_found' } })
    expect(await r.call('stop-agent', { agent: 'scout' })).toMatchObject({ ok: false, error: { code: 'not_found' } }) // a name
    expect(await r.call('stop-agent', {})).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    expect(await r.call('stop-agent', { agent: 7 })).toMatchObject({ ok: false, error: { code: 'bad_value' } })
    expect(r.engine.taskStop).not.toHaveBeenCalled()
  })

  it('a status-only agent (workflow agent, pane teammate) is unsupported, TaskStop never called', async () => {
    const r = rig()
    r.agents.held['wf1'] = 'status-only'
    r.agents.list = [{ id: 'wf1', status: 'running' }]
    expect(await r.call('stop-agent', { agent: 'wf1' })).toMatchObject({ ok: false, error: { code: 'unsupported' } })
    expect(r.engine.taskStop).not.toHaveBeenCalled()
  })

  it('answers not-running when the list no longer has the agent or shows it ended, without stopping', async () => {
    const r = rig()
    r.agents.held['a1'] = 'runs'
    expect(await r.call('stop-agent', { agent: 'a1' })).toMatchObject({ ok: true, result: 'not-running' }) // gone from the list
    for (const status of ['completed', 'failed', 'killed']) {
      r.agents.list = [{ id: 'a1', status }]
      expect(await r.call('stop-agent', { agent: 'a1' })).toMatchObject({ ok: true, result: 'not-running' })
    }
    expect(r.engine.taskStop).not.toHaveBeenCalled()
  })

  it('a deny or a rejection from the engine is unavailable, with the reason', async () => {
    const r = rig()
    r.agents.held['a1'] = 'runs'
    r.agents.list = [{ id: 'a1', status: 'running' }]
    r.agents.stop = async () => ({ deny: 'a hook said no' })
    expect(await r.call('stop-agent', { agent: 'a1' })).toMatchObject({ ok: false, error: { code: 'unavailable', message: expect.stringContaining('a hook said no') } })
    r.agents.stop = async () => { throw new Error('tool not available') }
    expect(await r.call('stop-agent', { agent: 'a1' })).toMatchObject({ ok: false, error: { code: 'unavailable', message: expect.stringContaining('tool not available') } })
    await tick()
    expect(r.agents.after).toEqual([]) // nothing was stopped: no refresh
  })

  it('presses no key', async () => {
    const r = rig()
    r.agents.held['a1'] = 'runs'
    r.agents.list = [{ id: 'a1', status: 'running' }]
    await r.call('stop-agent', { agent: 'a1' })
    expect(r.keys.switchTo).not.toHaveBeenCalled()
  })
})
