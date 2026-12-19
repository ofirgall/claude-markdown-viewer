// controls/state.ts (composer-controls 10.3): one request per key, answers over late events, error notes.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createStore, reconcile } from 'solid-js/store'
import type { ControlErrorCode, ControlsView, PublicControlsState } from '../../../shared/controls-protocol'
import { mergeAnswerState, mergeControls } from '../data/controls'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { errorText, modeOption, modelChipText, REASON } from './labels'
import { canControl, controlError, initControls, openControl, openSurface, pending, resetControls, setEffort, setMode, setModel, setThinking, showStop, stop, stopping } from './state'

const st = (rev: number, over: Partial<PublicControlsState> = {}): PublicControlsState => ({
  rev, status: 'idle', turn: false,
  mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' },
  model: { value: 'opus', id: 'claude-opus-5-5', options: ['default', 'sonnet', 'opus'], locked: false },
  effort: { value: 'high', levels: ['low', 'medium', 'high'], source: 'settings' },
  thinking: { value: true, locked: false },
  cwd: '~/p',
  ...over,
})

function fakeSession(v: ControlsView | null, working = false) {
  const [state, set] = createStore<{ controls: ControlsView | null; index: { working?: boolean } | null }>({ controls: v, index: { working } })
  const s = {
    state,
    applyControlsState(x: PublicControlsState) { set('controls', reconcile(mergeAnswerState(state.controls, x))) },
    event(x: ControlsView) { set('controls', reconcile(mergeControls(state.controls, x))) },
  }
  return s
}
interface Call { path: string; body: any; headers: Headers }
function fakeTransport(answer: (c: Call) => Promise<Response> | Response) {
  const calls: Call[] = []
  const t: Transport = {
    async fetch(path, init = {}) { const c = { path, body: JSON.parse(String(init.body ?? '{}')), headers: new Headers(init.headers) }; calls.push(c); return answer(c) },
    events: () => () => {},
  }
  return { t, calls }
}
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const deferred = () => { let resolve!: (r: Response) => void; const p = new Promise<Response>(r => (resolve = r)); return { p, resolve } }

afterEach(() => resetControls())

describe('controls state', () => {
  it('sends one request per key at a time, with from and a request id; other keys go meanwhile', async () => {
    const s = fakeSession({ available: true, state: st(1) })
    const gate = deferred()
    const { t, calls } = fakeTransport(c => (c.body.key === 'model' ? gate.p : json(200, { result: 'done', state: st(2, { thinking: { value: false, locked: false } }) })))
    initControls(s as unknown as Session, t, 'desktop')
    const first = setModel('sonnet')
    expect(pending.model).toBe('sonnet')
    expect(await setModel('opus')).toBe(false) // refused while one is in flight
    expect(await setThinking(false)).toBe(true)
    expect(calls.map(c => c.body)).toEqual([{ key: 'model', value: 'sonnet', from: 'desktop' }, { key: 'thinking', value: false, from: 'desktop' }])
    expect(calls[0]!.headers.get('x-request-id')).toBeTruthy()
    gate.resolve(json(200, { result: 'done', state: st(3, { model: { value: 'sonnet', id: 'claude-sonnet-5-5', options: ['sonnet', 'opus'], locked: false } }) }))
    expect(await first).toBe(true)
    expect(pending.model).toBeUndefined()
    expect(s.state.controls!.state!.model.value).toBe('sonnet')
  })

  it("applies an answer's state over a late event, and keeps it when an older event arrives after", async () => {
    const s = fakeSession({ available: true, state: st(1) })
    const gate = deferred()
    const { t } = fakeTransport(() => gate.p)
    initControls(s as unknown as Session, t, 'phone')
    const req = setMode('plan')
    expect(pending.mode).toEqual({ from: 'default', to: 'plan' })
    s.event({ available: true, state: st(2, { mode: { value: 'acceptEdits', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }) })
    gate.resolve(json(200, { result: 'done', state: st(3, { mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }) }))
    await req
    expect(s.state.controls!.state!.mode.value).toBe('plan')
    s.event({ available: true, state: st(2) }) // late
    expect(s.state.controls!.state!.mode.value).toBe('plan')
    expect(pending.mode).toBeUndefined()
  })

  it('shows each error code as a note, applies the state a 409 carries, and clears the note on the next success', async () => {
    const s = fakeSession({ available: true, state: st(1) })
    let next: Response = json(504, { error: 'timeout', message: 'the session did not answer in time' })
    const { t } = fakeTransport(() => next)
    initControls(s as unknown as Session, t, 'desktop')
    await setModel('sonnet')
    expect(controlError()).toEqual({ key: 'model', text: 'Claude Code did not answer in time.' })
    expect(s.state.controls!.state!.model.value).toBe('opus')

    next = json(409, { error: 'mode_unavailable', message: 'x', state: st(4, { mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }) })
    await setMode('plan')
    expect(controlError()!.text).toBe('This session does not offer Plan. The mode is Default.')
    expect(s.state.controls!.state!.rev).toBe(4)

    next = json(200, { result: 'queued', state: st(5, { effort: { value: 'high', levels: ['low', 'high'], source: 'turn', pending: 'low' } }) })
    await setEffort('low')
    expect(controlError()).toBeNull()
    expect(modelChipText(s.state.controls!.state!)).toBe('opus · high → low')
  })

  it('maps every code to words', () => {
    const codes: (ControlErrorCode | 'network')[] = ['unavailable', 'timeout', 'bad_value', 'busy', 'confirm_required', 'mode_unavailable', 'locked', 'unsupported', 'network']
    const texts = codes.map(c => errorText(c, { key: 'effort', target: 'bypassPermissions' }))
    expect(new Set(texts).size).toBe(codes.length)
    expect(texts).toEqual([
      "Claude Code can't be reached for this session right now.",
      'Claude Code did not answer in time.',
      'This session does not offer that effort level.',
      'Not while Claude works. Stop first, or wait.',
      'Bypass permissions needs your confirmation.',
      'This session does not offer Bypass permissions.',
      'Locked by settings.',
      "This agent's terminal can't be sent the keys.",
      'The viewer is not reachable.',
    ])
    expect(errorText('http', { status: 500 })).toBe('The request failed (500).')
  })

  it('Stop: one request, "Stopping…" kept after stopped, cleared on idle and on failure with a note', async () => {
    const s = fakeSession({ available: true, state: st(1, { status: 'busy', turn: true }) })
    let next: Response = json(200, { result: 'stopped' })
    const { t, calls } = fakeTransport(() => next)
    initControls(s as unknown as Session, t, 'desktop')
    expect(showStop()).toBe(true)
    const a = stop(), b = stop()
    expect(await a).toBe('stopped')
    expect(await b).toBeNull()
    expect(calls).toHaveLength(1)
    expect(calls[0]!.path).toBe('stop')
    expect(stopping()).toBe(true)
    next = json(200, { result: 'idle' })
    await stop()
    expect(stopping()).toBe(false)
    next = json(503, { error: 'unavailable', message: 'x' })
    await stop()
    expect(stopping()).toBe(false)
    expect(controlError()!.text).toMatch(/^Could not stop: /)
  })

  it('hides everything without controls, and a 404 (older host) reads as unavailable', async () => {
    const none = fakeSession(null, true)
    const { t } = fakeTransport(() => new Response('not found', { status: 404 }))
    initControls(none as unknown as Session, t, 'desktop')
    expect(canControl()).toBe(false)
    expect(showStop()).toBe(false)
    expect(openControl('mode')).toBe(false)
    expect(openSurface()).toBeNull()
    resetControls()
    const s = fakeSession({ available: true, state: st(1) })
    initControls(s as unknown as Session, t, 'desktop')
    await setModel('sonnet')
    expect(controlError()!.text).toBe("Claude Code can't be reached for this session right now.")
  })

  it('the error note goes away after 8 s', async () => {
    vi.useFakeTimers()
    try {
      const s = fakeSession({ available: true, state: st(1) })
      const { t } = fakeTransport(() => json(400, { error: 'bad_value', message: 'x' }))
      initControls(s as unknown as Session, t, 'desktop')
      await setModel('nope')
      expect(controlError()).not.toBeNull()
      vi.advanceTimersByTime(8001)
      expect(controlError()).toBeNull()
    } finally { vi.useRealTimers() }
  })
})

describe('mode options (U6)', () => {
  const plan = (status: PublicControlsState['status']) => st(1, { status, mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' } })
  it('busy in plan: Default is off with the busy reason; waiting: all off; pending: all off', () => {
    expect(modeOption(plan('busy'), 'default', false)).toEqual({ disabled: true, reason: REASON.busy })
    expect(modeOption(plan('idle'), 'default', false)).toEqual({ disabled: false })
    expect(modeOption(plan('waiting'), 'acceptEdits', false)).toEqual({ disabled: true, reason: REASON.waiting })
    expect(modeOption(plan('idle'), 'default', true)).toEqual({ disabled: true, reason: REASON.pending })
  })
  it('plan-only: only Plan', () => {
    const s = st(1, { mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'plan-only' } })
    expect(modeOption(s, 'plan', false)).toEqual({ disabled: false })
    expect(modeOption(s, 'acceptEdits', false)).toEqual({ disabled: true, reason: REASON.planOnly })
  })
})
