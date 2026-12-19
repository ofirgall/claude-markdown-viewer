// The session store's controls (composer-controls 10.1): from the index and `controls` events, keeping the newer rev.
import { describe, expect, it } from 'vitest'
import type { ControlsView, PublicControlsState } from '../../../shared/controls-protocol'
import type { SessionIndex } from '../../../shared/model'
import { mergeControls } from './controls'
import { createSessionRoot, type Session } from './session'
import type { Transport } from './transport'

const st = (rev: number, over: Partial<PublicControlsState> = {}): PublicControlsState => ({
  rev, status: 'idle', turn: false,
  mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' },
  model: { value: 'opus', id: 'claude-opus-5-5', options: ['default', 'sonnet', 'opus'], locked: false },
  effort: { value: 'high', levels: ['low', 'medium', 'high'], source: 'settings' },
  thinking: { value: true, locked: false },
  cwd: '~/p',
  ...over,
})
const index = (controls?: ControlsView): SessionIndex => ({ session: 's', seq: 3, turns: [], files: [], ...(controls ? { controls } : {}) } as unknown as SessionIndex)

/** A transport whose index is `idx` and whose event stream the test drives. */
function fake(idx: SessionIndex) {
  let on: ((type: string, data: string, id?: string) => void) | undefined
  const t: Transport = {
    fetch: async path => (path === 'index' ? new Response(JSON.stringify(idx), { status: 200 }) : new Response('{}', { status: 404 })),
    events(_p, cb, onState) { on = cb; queueMicrotask(() => onState('live')); return () => { on = undefined } },
  }
  return { t, emit: (type: string, data: unknown) => on!(type, JSON.stringify(data), '3'), ready: () => !!on }
}
const until = async (f: () => boolean) => { for (let i = 0; i < 200 && !f(); i++) await new Promise(r => setTimeout(r, 2)); expect(f()).toBe(true) }

async function open(idx: SessionIndex): Promise<{ s: Session; emit: (type: string, data: unknown) => void }> {
  const f = fake(idx)
  const s = createSessionRoot('s', { transport: f.t })
  await until(f.ready)
  return { s, emit: f.emit }
}

describe('mergeControls', () => {
  it('takes the first view, an unavailable one, and an available one after unavailable whatever its rev', () => {
    const a = { available: true, state: st(5) }
    expect(mergeControls(null, a)).toBe(a)
    const off = { available: false }
    expect(mergeControls(a, off)).toBe(off)
    const back = { available: true, state: st(1) }
    expect(mergeControls(off, back)).toBe(back)
  })
  it('keeps the newer rev and an existing state over a stateless available view', () => {
    const a = { available: true, state: st(5) }
    expect(mergeControls(a, { available: true, state: st(4) })).toBe(a)
    const b = { available: true, state: st(5, { status: 'busy' }) }
    expect(mergeControls(a, b)).toBe(b)
    expect(mergeControls(a, { available: true })).toBe(a)
  })
})

describe('mergeControls across control streams (epoch)', () => {
  it('takes a newer stream whatever its rev, with no unavailable view between, and drops an older stream\'s view', () => {
    const old = { available: true, epoch: 100, state: st(9, { epoch: 100 }) }
    const restarted = { available: true, epoch: 200, state: st(1, { epoch: 200, status: 'busy' }) }
    expect(mergeControls(old, restarted)).toBe(restarted)
    const connected = { available: true, epoch: 200 } // the new stream before its first push: the old stream's state is not kept
    expect(mergeControls(old, connected)).toBe(connected)
    expect(mergeControls(connected, restarted)).toBe(restarted)
    expect(mergeControls(restarted, old)).toBe(restarted) // a late view of the old stream
    expect(mergeControls(restarted, { available: true, epoch: 200, state: st(2, { epoch: 200 }) }).state?.rev).toBe(2)
    expect(mergeControls(restarted, { available: true, epoch: 200, state: st(0, { epoch: 200 }) })).toBe(restarted)
  })
  it('a session follows a restarted mod at once, and ignores a late answer from the old stream', async () => {
    const { s, emit } = await open(index({ available: true, epoch: 100, state: st(9, { epoch: 100 }) }))
    emit('controls', { available: true, epoch: 200, state: st(1, { epoch: 200, mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }) })
    expect(s.state.controls?.state?.mode.value).toBe('plan')
    expect(s.state.controls?.state?.rev).toBe(1)
    s.applyControlsState(st(12, { epoch: 100 })) // an answer relayed on the old stream, arriving late
    expect(s.state.controls?.state?.mode.value).toBe('plan')
    s.applyControlsState(st(2, { epoch: 200, status: 'busy' }))
    expect(s.state.controls?.state?.status).toBe('busy')
    s.close()
  })
})

describe('session.state.controls', () => {
  it('is null for an index without controls (an older daemon), and stays so', async () => {
    const { s } = await open(index())
    expect(s.state.controls).toBeNull()
    expect(s.state.index).not.toBeNull()
    expect((s.state.index as any).controls).toBeUndefined()
    s.close()
  })
  it('comes from the index and follows the controls event', async () => {
    const { s, emit } = await open(index({ available: true, state: st(2) }))
    expect(s.state.controls?.state?.mode.value).toBe('default')
    emit('controls', { available: true, state: st(3, { mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }) })
    expect(s.state.controls?.state?.mode.value).toBe('plan')
    emit('controls', { available: false })
    expect(s.state.controls).toEqual({ available: false })
    s.close()
  })
  it('ignores an event with an older rev, and an answer state older than the event', async () => {
    const { s, emit } = await open(index({ available: true, state: st(4, { status: 'busy' }) }))
    emit('controls', { available: true, state: st(3, { status: 'idle' }) })
    expect(s.state.controls?.state?.status).toBe('busy')
    s.applyControlsState(st(6, { model: { value: 'sonnet', id: 'claude-sonnet-5-5', options: ['sonnet', 'opus'], locked: false } }))
    expect(s.state.controls?.state?.model.value).toBe('sonnet')
    emit('controls', { available: true, state: st(5) }) // a late event under the answer
    expect(s.state.controls?.state?.model.value).toBe('sonnet')
    s.close()
  })
  it('takes controls from an index event too', async () => {
    const { s, emit } = await open(index({ available: false }))
    expect(s.state.controls?.available).toBe(false)
    emit('index', index({ available: true, state: st(1) }))
    expect(s.state.controls?.available).toBe(true)
    s.close()
  })
})
