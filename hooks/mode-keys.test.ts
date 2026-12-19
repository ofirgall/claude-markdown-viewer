import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_PRESSES, PRESS_TIMEOUT_MS, createModeKeys, type ModeKeyDeps } from './mode-keys'
import type { Mode } from '../src/shared/controls-protocol'

// read at call time: vi.useFakeTimers() replaces them on globalThis
const g = globalThis as unknown as { setTimeout: (f: () => void, ms: number) => unknown; clearTimeout: (t: unknown) => void }
const setTimeout = (f: () => void, ms: number) => g.setTimeout(f, ms)
const clearTimeout = (t: unknown) => g.clearTimeout(t)
const sleep = (ms: number, signal: AbortSignal) => new Promise<void>((res, rej) => {
  const t = setTimeout(res, ms)
  signal.addEventListener('abort', () => { clearTimeout(t); rej(new Error('aborted')) })
})

// a fake terminal: a cycle of modes; each backtab press reports the next one after `delay` ms (or nothing)
function rig(cycle: Mode[], start: Mode, over: Partial<ModeKeyDeps> = {}, opts: { silent?: boolean } = {}) {
  let cur = start
  const sent: any[] = []
  const holder: { keys?: ReturnType<typeof createModeKeys> } = {}
  const deps: ModeKeyDeps = {
    agent: () => 'herdr:p1',
    version: () => ({ major: 1, minor: 2 }),
    rpc: async (op, args) => {
      sent.push({ op, args })
      if (!opts.silent) { cur = cycle[(cycle.indexOf(cur) + 1) % cycle.length]!; setTimeout(() => holder.keys!.noteMode(cur), 20) }
      return { ok: true }
    },
    sleep,
    log: () => {},
    ...over,
  }
  holder.keys = createModeKeys(deps)
  return { keys: holder.keys, sent, deps }
}
const FULL: Mode[] = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto']
const NOBYPASS: Mode[] = ['default', 'acceptEdits', 'plan', 'auto']

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

const run = async (p: Promise<any>) => { await vi.advanceTimersByTimeAsync(10_000); return p }

describe('mode keys', () => {
  it.each([['acceptEdits', 1], ['plan', 2], ['bypassPermissions', 3], ['auto', 4]] as const)('reaches %s from default in %i presses', async (target, n) => {
    const r = rig(FULL, 'default')
    const out = await run(r.keys.switchTo('default', target))
    expect(out).toEqual({ ok: true, mode: target, presses: n })
    expect(r.sent).toHaveLength(n)
    expect(r.sent[0]).toEqual({ op: 'agent.keys', args: { agent: 'herdr:p1', keys: [{ key: 'backtab' }] } })
  })

  it('wraps around: plan to default', async () => {
    const r = rig(NOBYPASS, 'plan')
    expect(await run(r.keys.switchTo('plan', 'default'))).toMatchObject({ ok: true, mode: 'default', presses: 2 })
  })

  it('a target the cycle lacks is mode_unavailable with the mode back at the start', async () => {
    const r = rig(NOBYPASS, 'default')
    const out = await run(r.keys.switchTo('default', 'bypassPermissions'))
    expect(out).toMatchObject({ ok: false, code: 'mode_unavailable', mode: 'default', presses: 4 })
  })

  it('a press that changes nothing within 1.5 s is mode_unavailable and presses no more', async () => {
    const r = rig(FULL, 'default', {}, { silent: true })
    const p = r.keys.switchTo('default', 'plan')
    await vi.advanceTimersByTimeAsync(PRESS_TIMEOUT_MS - 1)
    expect(r.sent).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(2)
    expect(await p).toMatchObject({ ok: false, code: 'mode_unavailable', mode: 'default', presses: 1 })
    expect(r.sent).toHaveLength(1)
  })

  it('stops after 6 presses', async () => {
    // a cycle of 7 modes would never come back to the start inside 6 presses: fake it with names that never match
    const odd = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto', 'x1', 'x2', 'x3'] as Mode[]
    const r = rig(odd, 'default')
    const out = await run(r.keys.switchTo('default', 'x9' as Mode))
    expect(out).toMatchObject({ ok: false, code: 'mode_unavailable', presses: MAX_PRESSES })
  })

  it('a mode reported before the wait began is not missed', async () => {
    const holder: { keys?: ReturnType<typeof createModeKeys> } = {}
    const r = rig(FULL, 'default', { rpc: async () => { holder.keys!.noteMode('acceptEdits'); return { ok: true } } })
    holder.keys = r.keys
    expect(await run(r.keys.switchTo('default', 'acceptEdits'))).toMatchObject({ ok: true, presses: 1 })
  })

  it('is not supported with the bridge at minor 1, disconnected, or without an agent key; presses nothing', () => {
    expect(rig(FULL, 'default').keys.supported()).toBe(true)
    expect(rig(FULL, 'default', { version: () => ({ major: 1, minor: 1 }) }).keys.supported()).toBe(false)
    expect(rig(FULL, 'default', { version: () => undefined }).keys.supported()).toBe(false)
    expect(rig(FULL, 'default', { agent: () => undefined }).keys.supported()).toBe(false)
  })

  it('maps a refused press: unsupported key, or an unreachable bridge', async () => {
    const a = rig(FULL, 'default', { rpc: async () => ({ ok: false, error: { code: 'unsupported' } }) })
    expect(await a.keys.switchTo('default', 'plan')).toMatchObject({ ok: false, code: 'unsupported', presses: 1 })
    const b = rig(FULL, 'default', { rpc: async () => { throw new Error('bridge not connected') } })
    expect(await b.keys.switchTo('default', 'plan')).toMatchObject({ ok: false, code: 'unavailable' })
  })
})
