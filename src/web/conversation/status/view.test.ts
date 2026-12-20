// statusView and the announcer (session-status U5, U6, U8, U9).
import { describe, expect, it } from 'vitest'
import type { SessionStatus } from '../../../shared/status-protocol'
import { createAnnouncer, statusView } from './view'

const NOW = new Date(2026, 11, 20, 14, 26).getTime()
const MIN = 60_000
const iso = (ms: number) => new Date(NOW + ms).toISOString()
const status = (over: Partial<SessionStatus> = {}): SessionStatus => ({
  at: NOW - 5000, model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, thinking: true, fast: true, effort: 'high',
  context: { tokens: 112_400, window: 1_000_000, fill: 42.1 }, compact: { window: 300_000, threshold: 267_000, enabled: true },
  limits: [
    { kind: 'five_hour', percentUsed: 62, resetsAt: iso(134 * MIN + 30_000), readAt: NOW - 10_000, share: 4.2 },
    { kind: 'seven_day', percentUsed: 41, resetsAt: iso(3 * 24 * 60 * MIN), readAt: NOW - 10_000, share: null },
  ],
  cost: { usd: 1.234 }, email: 'me@example.com', ...over,
})

describe('statusView', () => {
  it('a full subscription status', () => {
    const v = statusView(status(), NOW, true)
    expect(v.model).toEqual({ name: 'Opus 5.5', thinking: true, fast: true, effort: 'High', window: '300K' })
    expect(v.context).toMatchObject({ text: '42%', tone: 'hot', acOff: false, used: '112K of 267K tokens', compactsAt: 'compacts at 267K', window: 'window 300K', modelWindow: 'model window 1M' })
    expect(v.limits.map(l => [l.short, l.text, l.share, l.own, l.countdown])).toEqual([['5h', '62%', '4.2%', 4.2, undefined], ['wk', '41%', '', undefined, undefined]])
    expect(v.limits[0]!.left).toBe('2h 14m')
    expect(v.stripCost).toBeUndefined()
    expect(v.cost).toEqual({ text: '≈ $1.23', partly: false })
    expect(v.muted).toBe(false)
    expect(v.summary).toBe('Opus 5.5, High. Context 42% of the auto-compact point. 5-hour limit 62%, this session 4.2%. Weekly limit 41%. Opens the status details.')
  })
  it('a limit at 80% or more shows its countdown', () => {
    const v = statusView(status({ limits: [{ kind: 'five_hour', percentUsed: 86, resetsAt: iso(134 * MIN + 30_000), readAt: NOW }] }), NOW, true)
    expect(v.limits[0]).toMatchObject({ text: '86%', countdown: '2h 14m' })
  })
  it('a passed resetsAt reads reset, with an empty bar and no share', () => {
    const v = statusView(status({ limits: [{ kind: 'five_hour', percentUsed: 62, resetsAt: iso(-MIN), readAt: NOW - 2 * 3600_000, share: 4.2 }] }), NOW, true)
    expect(v.limits[0]).toMatchObject({ text: 'reset', reset: true, value: 0, share: '', muted: false })
    expect(v.limits[0]!.own).toBeUndefined()
  })
  it('a 40-minute-old limit reading is muted while the context is not', () => {
    const v = statusView(status({ limits: [{ kind: 'seven_day', percentUsed: 41, resetsAt: iso(3 * 24 * 60 * MIN), readAt: NOW - 40 * MIN }] }), NOW, true)
    expect(v.limits[0]).toMatchObject({ muted: true, read: '40m ago' })
    expect(v.muted).toBe(false)
  })
  it('a status older than 15 minutes of a session not working is muted "as of"; working lifts it', () => {
    const yesterday = new Date(2026, 11, 19, 14, 32).getTime()
    expect(statusView(status({ at: yesterday }), NOW, false)).toMatchObject({ muted: true, asOf: 'yesterday 14:32' })
    expect(statusView(status({ at: NOW - 16 * MIN }), NOW, false)).toMatchObject({ muted: true, asOf: '14:10' })
    expect(statusView(status({ at: NOW - 16 * MIN }), NOW, true).muted).toBe(false)
    expect(statusView(status({ at: NOW - 14 * MIN }), NOW, false).muted).toBe(false)
  })
  it('an unknown fill shows —, an empty bar, and no percentage in the summary', () => {
    const v = statusView(status({ context: { window: 1_000_000 } }), NOW, true)
    expect(v.context).toMatchObject({ text: '—', value: 0, known: false })
    expect(v.context.used).toBeUndefined()
    expect(v.summary).toContain('Context not known yet.')
  })
  it('auto-compact off: AC off and the model window', () => {
    const v = statusView(status({ context: { tokens: 120_000, window: 1_000_000, fill: 12 }, compact: { window: 300_000, threshold: null, enabled: false } }), NOW, true)
    expect(v.context).toMatchObject({ text: '12%', acOff: true, used: '120K of 1M tokens', window: 'window 1M' })
    expect(v.context.compactsAt).toBeUndefined()
  })
  it('without limits the cost shows in the strip; other kinds are only rows', () => {
    const v = statusView(status({ limits: [{ kind: 'spend_limit', percentUsed: 12.5, readAt: NOW }], cost: { usd: 1.234, hasUnknownPrice: true } }), NOW, true)
    expect(v.limits).toEqual([])
    expect(v.others).toEqual([{ kind: 'spend_limit', text: '12%', read: 'just now', muted: false }])
    expect(v.stripCost).toBe('≈ $1.23+')
    expect(v.cost!.partly).toBe(true)
    // neither limits nor cost: neither
    const n = statusView(status({ limits: [], cost: undefined }), NOW, true)
    expect(n.stripCost).toBeUndefined()
  })
  it('no effort: no effort tag', () => {
    expect(statusView(status({ effort: undefined }), NOW, true).model.effort).toBeUndefined()
  })
})

describe('announcer', () => {
  it('88 → 91 → 93 announces once, and the first status after load announces nothing', () => {
    const a = createAnnouncer()
    const at = (fill: number) => status({ context: { tokens: 1, window: 1_000_000, fill } })
    expect(a.next(at(88), NOW)).toBe('')
    expect(a.next(at(91), NOW)).toBe('Context at 91% of the auto-compact point.')
    expect(a.next(at(93), NOW)).toBe('')
    expect(a.next(at(50), NOW)).toBe('') // after compaction
    expect(a.next(at(90), NOW)).toBe('Context at 90% of the auto-compact point.')
    const b = createAnnouncer()
    expect(b.next(at(95), NOW)).toBe('')
  })
  it('a limit crossing 90% says when it resets', () => {
    const a = createAnnouncer()
    const lim = (p: number) => status({ limits: [{ kind: 'five_hour', percentUsed: p, resetsAt: iso(40 * MIN + 10_000), readAt: NOW }] })
    a.next(lim(85), NOW)
    expect(a.next(lim(90), NOW)).toBe('5-hour limit at 90%, resets in 40 minutes.')
  })
})
