import { describe, expect, it } from 'vitest'
import { CYCLE, modePathAllowed, parseControlsBody, publicControls, tildePath, looseness, type ControlsState, type Mode, type Status } from './controls-protocol.ts'

const ALL: Mode[] = [...CYCLE]
const [D, A, P, B, U] = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto'] as const

// Busy, every mode offered. Hand-derived from the cycle default → acceptEdits → plan → bypassPermissions → auto
// and the order plan < default < acceptEdits < auto < bypassPermissions: refused when a mode passed is looser than both ends.
const BUSY_ALL: Record<Mode, Partial<Record<Mode, { via: Mode[] } | 'busy'>>> = {
  default: { acceptEdits: { via: [] }, plan: 'busy', bypassPermissions: { via: [A, P] }, auto: 'busy' },
  acceptEdits: { plan: { via: [] }, bypassPermissions: { via: [P] }, auto: 'busy', default: 'busy' },
  plan: { bypassPermissions: { via: [] }, auto: 'busy', default: 'busy', acceptEdits: 'busy' },
  bypassPermissions: { auto: { via: [] }, default: { via: [U] }, acceptEdits: { via: [U, D] }, plan: { via: [U, D, A] } },
  auto: { default: { via: [] }, acceptEdits: { via: [D] }, plan: { via: [D, A] }, bypassPermissions: { via: [D, A, P] } },
}

describe('modePathAllowed, all modes offered', () => {
  for (const from of ALL) for (const to of ALL) {
    if (from === to) continue
    const want = BUSY_ALL[from][to]!
    it(`busy ${from} → ${to}: ${want === 'busy' ? 'refused as busy' : 'allowed'}`, () => {
      expect(modePathAllowed(from, to, 'busy', ALL)).toEqual(want === 'busy' ? { ok: false, reason: 'busy' } : { ok: true, via: want.via })
    })
    it(`idle ${from} → ${to}: allowed through the cycle`, () => {
      const r = modePathAllowed(from, to, 'idle', ALL)
      expect(r.ok).toBe(true)
      if (r.ok) expect(r.via.length).toBeLessThanOrEqual(3)
    })
    it(`waiting ${from} → ${to}: refused`, () => {
      expect(modePathAllowed(from, to, 'waiting', ALL)).toEqual({ ok: false, reason: 'waiting' })
    })
  }
  it('the scenarios: accept edits while working; leaving plan while working', () => {
    expect(modePathAllowed(D, A, 'busy', ALL).ok).toBe(true)
    expect(modePathAllowed(P, D, 'busy', ALL)).toEqual({ ok: false, reason: 'busy' })
  })
  it('the order puts plan tightest and bypass loosest', () => {
    expect([P, D, A, U, B].map(looseness)).toEqual([0, 1, 2, 3, 4])
  })
  it('the same mode needs no key, but a waiting session still refuses', () => {
    expect(modePathAllowed(D, D, 'busy', ALL)).toEqual({ ok: true, via: [] })
    expect(modePathAllowed(D, D, 'waiting', ALL)).toEqual({ ok: false, reason: 'waiting' })
  })
})

describe('modePathAllowed, a cycle without bypass and auto', () => {
  const three: Mode[] = [D, A, P]
  it('skips what the session lacks: plan → default is one press, so it is allowed while busy', () => {
    expect(modePathAllowed(P, D, 'busy', three)).toEqual({ ok: true, via: [] })
    expect(modePathAllowed(P, A, 'busy', three)).toEqual({ ok: true, via: [D] })
    expect(modePathAllowed(A, D, 'busy', three)).toEqual({ ok: true, via: [P] })
    expect(modePathAllowed(D, P, 'busy', three)).toEqual({ ok: false, reason: 'busy' })
    expect(modePathAllowed(D, A, 'busy', three)).toEqual({ ok: true, via: [] })
  })
  it('an unseen bypass or auto is tried only when idle', () => {
    expect(modePathAllowed(D, B, 'idle', three).ok).toBe(true)
    expect(modePathAllowed(D, U, 'idle', three).ok).toBe(true)
    expect(modePathAllowed(D, B, 'busy', three)).toEqual({ ok: false, reason: 'mode_unavailable' })
    expect(modePathAllowed(D, B, 'waiting', three)).toEqual({ ok: false, reason: 'waiting' })
  })
  it('a session started in bypass offers it', () => {
    expect(modePathAllowed(B, D, 'busy', [D, A, P, B])).toEqual({ ok: true, via: [] })
    expect(modePathAllowed(D, B, 'busy', [D, A, P, B])).toEqual({ ok: true, via: [A, P] })
  })
  it('a from mode outside `offered` still walks the cycle', () => {
    expect(modePathAllowed(B, D, 'idle', three)).toEqual({ ok: true, via: [] })
  })
})

describe('parseControlsBody', () => {
  it('accepts each key', () => {
    expect(parseControlsBody({ key: 'mode', value: 'plan', from: 'phone' })).toEqual({ ok: true, body: { key: 'mode', value: 'plan', from: 'phone' } })
    expect(parseControlsBody({ key: 'mode', value: 'bypassPermissions', confirm: true })).toEqual({ ok: true, body: { key: 'mode', value: 'bypassPermissions', confirm: true } })
    expect(parseControlsBody({ key: 'model', value: 'sonnet' }).ok).toBe(true)
    expect(parseControlsBody({ key: 'effort', value: 'low' }).ok).toBe(true)
    expect(parseControlsBody({ key: 'thinking', value: false }).ok).toBe(true)
  })
  it('refuses bad shapes', () => {
    for (const b of [{ key: 'mode', value: 'nope' }, { key: 'mode', value: 'plan', confirm: 'yes' }, { key: 'model', value: '' }, { key: 'model', value: 3 }, { key: 'thinking', value: 'on' }, { key: 'x', value: 1 }, { key: 'effort', value: 'low', from: 'tv' }]) {
      expect(parseControlsBody(b as Record<string, unknown>).ok, JSON.stringify(b)).toBe(false)
    }
  })
})

describe('the cwd never leaves in absolute form', () => {
  it('tildePath', () => {
    expect(tildePath('/home/u/work/p', '/home/u')).toBe('~/work/p')
    expect(tildePath('/home/u', '/home/u')).toBe('~')
    expect(tildePath('/home/ux/p', '/home/u')).toBe('/home/ux/p')
  })
  it('publicControls', () => {
    const s = { cwd: '/home/u/p', rev: 1 } as ControlsState
    expect(publicControls(s, '/home/u').cwd).toBe('~/p')
    expect(s.cwd).toBe('/home/u/p')
  })
})
const _s: Status = 'idle'; void _s
