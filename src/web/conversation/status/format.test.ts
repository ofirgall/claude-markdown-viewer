// The formatting table of session-status design "Formatting", row by row.
import { describe, expect, it } from 'vitest'
import { age, clockTime, costText, countdown, countdownWords, fillText, fillTone, limitText, modelLabel, resetTime, shareText, tokens, windowTag } from './format'

const at = (y: number, mo: number, d: number, h: number, mi: number, s = 0) => new Date(y, mo - 1, d, h, mi, s).getTime()
const NOW = at(2026, 12, 20, 14, 26) // a Sunday

describe('format', () => {
  it('tokens: as is under 1000, one decimal under 10K, whole K under 1M, M with one decimal unless whole', () => {
    expect(tokens(850)).toBe('850')
    expect(tokens(8500)).toBe('8.5K')
    expect(tokens(8000)).toBe('8K')
    expect(tokens(112400)).toBe('112K')
    expect(tokens(267000)).toBe('267K')
    expect(tokens(1_000_000)).toBe('1M')
    expect(tokens(1_200_000)).toBe('1.2M')
    expect(tokens(999_700)).toBe('1M')
  })
  it('window tag: whole M for a multiple of 1M, else whole K, as the script', () => {
    expect(windowTag(300_000)).toBe('300K')
    expect(windowTag(1_000_000)).toBe('1M')
    expect(windowTag(2_000_000)).toBe('2M')
    expect(windowTag(1_500_000)).toBe('1500K')
  })
  it('context fill: floored, capped at 100, unknown → —', () => {
    expect(fillText(41.9)).toBe('41%')
    expect(fillText(42)).toBe('42%')
    expect(fillText(100)).toBe('100%')
    expect(fillText(130)).toBe('100%')
    expect(fillText(undefined)).toBe('—')
  })
  it('limit: floored, as the script', () => {
    expect(limitText(62)).toBe('62%')
    expect(limitText(62.9)).toBe('62%')
  })
  it('share: one decimal under 10, whole above, unknown → nothing', () => {
    expect(shareText(4.2)).toBe('4.2%')
    expect(shareText(4.25)).toBe('4.3%')
    expect(shareText(12.4)).toBe('12%')
    expect(shareText(0)).toBe('0.0%')
    expect(shareText(null)).toBe('')
    expect(shareText(undefined)).toBe('')
  })
  it('cost: two decimals with ≈, + when partly priced at another model', () => {
    expect(costText({ usd: 1.234 })).toBe('≈ $1.23')
    expect(costText({ usd: 1.234, hasUnknownPrice: true })).toBe('≈ $1.23+')
  })
  it('countdown: days and hours, hours and minutes, minutes, <1m, passed → reset', () => {
    const iso = (ms: number) => new Date(NOW + ms).toISOString()
    expect(countdown(iso(((3 * 24 + 4) * 60 + 10) * 60_000), NOW)).toBe('3d 4h')
    expect(countdown(iso((2 * 60 + 14) * 60_000 + 30_000), NOW)).toBe('2h 14m')
    expect(countdown(iso(14 * 60_000 + 5000), NOW)).toBe('14m')
    expect(countdown(iso(40_000), NOW)).toBe('<1m')
    expect(countdown(iso(-1000), NOW)).toBe('reset')
    expect(countdown(iso(0), NOW)).toBe('reset')
    // five minutes later, with no new reading
    expect(countdown(iso((2 * 60 + 14) * 60_000 + 30_000), NOW + 5 * 60_000)).toBe('2h 9m')
    expect(countdownWords(iso((2 * 60 + 14) * 60_000 + 30_000), NOW)).toBe('2 hours 14 minutes')
    expect(countdownWords(iso(61 * 60_000), NOW)).toBe('1 hour 1 minute')
  })
  it('reset time: the time today, weekday and time within 7 days, else the date', () => {
    expect(resetTime(at(2026, 12, 20, 16, 40), NOW)).toBe('16:40')
    expect(resetTime(new Date(at(2026, 12, 22, 9, 0)).toISOString(), NOW)).toBe('Tue 09:00')
    expect(resetTime(at(2026, 12, 28, 9, 0), NOW)).toBe('Dec 28 09:00')
  })
  it('age: just now, minutes, hours, yesterday HH:MM, date', () => {
    expect(age(NOW - 20_000, NOW)).toBe('just now')
    expect(age(NOW - 5 * 60_000, NOW)).toBe('5m ago')
    expect(age(NOW - 40 * 60_000, NOW)).toBe('40m ago')
    expect(age(NOW - 2 * 3600_000, NOW)).toBe('2h ago')
    expect(age(at(2026, 12, 19, 14, 32), NOW)).toBe('yesterday 14:32')
    expect(age(at(2026, 12, 15, 8, 5), NOW)).toBe('Dec 15 08:05')
  })
  it('clock time for "as of": today, yesterday, date', () => {
    expect(clockTime(at(2026, 12, 20, 14, 2), NOW)).toBe('14:02')
    expect(clockTime(at(2026, 12, 19, 14, 32), NOW)).toBe('yesterday 14:32')
    expect(clockTime(at(2026, 12, 1, 9, 0), NOW)).toBe('Dec 1 09:00')
  })
  it('model label: name, then Thinking, Fast, the effort capitalised and the window, in the script\'s order', () => {
    const base = { model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, context: { window: 1_000_000 }, compact: { window: 300_000, threshold: 267_000, enabled: true } }
    expect(modelLabel({ ...base, thinking: true, fast: true, effort: 'high' })).toEqual({ name: 'Opus 5.5', thinking: true, fast: true, effort: 'High', window: '300K' })
    expect(modelLabel(base)).toEqual({ name: 'Opus 5.5', thinking: false, fast: false, window: '300K' })
    // auto-compact off: the model's window, as the script
    expect(modelLabel({ ...base, compact: { window: 300_000, threshold: null, enabled: false } }).window).toBe('1M')
  })
  it('tone of a fill: the cell reached, 1–2 ok, 3–4 warn, 5–7 hot, 8–10 critical', () => {
    expect(fillTone(0)).toBe('ok')
    expect(fillTone(20)).toBe('ok')
    expect(fillTone(21)).toBe('warn')
    expect(fillTone(35)).toBe('warn')
    expect(fillTone(42)).toBe('hot')
    expect(fillTone(50)).toBe('hot')
    expect(fillTone(70)).toBe('hot')
    expect(fillTone(71)).toBe('crit')
    expect(fillTone(100)).toBe('crit')
    expect(fillTone(undefined)).toBe('ok')
  })
})
