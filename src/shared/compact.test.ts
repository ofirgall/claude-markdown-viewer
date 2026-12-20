import { describe, expect, it } from 'vitest'
import { parseTokens, resolveCompact } from './compact.ts'

const M = 1_000_000
const opus = 'claude-opus-5-5'
const r = (layers: Record<string, unknown>[], env = {}, modelWindow = M, modelId = opus) => resolveCompact({ modelId, modelWindow, layers, env })

describe('resolveCompact: the spec scenarios', () => {
  it('autoCompactWindow 300000 on a 1M model: window 300000, threshold 267000', () => {
    expect(r([{ autoCompactWindow: 300000 }])).toEqual({ window: 300000, threshold: 267000, enabled: true })
  })
  it('a user per-model 1M with a project top-level 400k gives 400000', () => {
    const user = { modelSettings: { [opus]: { autoCompactWindow: 1_000_000 } } }
    const project = { autoCompactWindow: 400000 }
    expect(r([user, project])).toEqual({ window: 400000, threshold: 367000, enabled: true })
  })
  it('CLAUDE_AUTOCOMPACT_PCT_OVERRIDE 50 on a 300000 window gives 140000', () => {
    expect(r([{ autoCompactWindow: 300000 }], { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '50' }).threshold).toBe(140000)
  })
  it('auto-compact off: threshold null, the window is the model window', () => {
    expect(r([{ autoCompactWindow: 300000, autoCompactEnabled: false }])).toEqual({ window: M, threshold: null, enabled: false })
  })
  it('no setting: the model window, threshold = window - 33000', () => {
    expect(r([])).toEqual({ window: M, threshold: 967000, enabled: true })
  })
})

describe('resolveCompact: the layers and the env', () => {
  it('within one layer the model setting beats its own top-level one', () => {
    expect(r([{ autoCompactWindow: 400000, modelSettings: { [opus]: { autoCompactWindow: 300000 } } }]).window).toBe(300000)
  })
  it('the id without its [..] suffix is the fallback key', () => {
    expect(r([{ modelSettings: { [opus]: { autoCompactWindow: 250000 } } }], {}, M, `${opus}[1m]`).window).toBe(250000)
    // the full id wins over the stripped one
    expect(r([{ modelSettings: { [`${opus}[1m]`]: { autoCompactWindow: 200000 }, [opus]: { autoCompactWindow: 250000 } } }], {}, M, `${opus}[1m]`).window).toBe(200000)
  })
  it('a later layer with `auto` resets an earlier number', () => {
    expect(r([{ autoCompactWindow: 300000 }, { autoCompactWindow: 'auto' }]).window).toBe(M)
  })
  it('an empty value does not override', () => {
    expect(r([{ autoCompactWindow: 300000 }, { autoCompactWindow: '' }]).window).toBe(300000)
  })
  it('the env var overrides every layer', () => {
    expect(r([{ autoCompactWindow: 300000 }], { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '200k' }).window).toBe(200000)
  })
  it('autoCompactEnabled comes from the last layer that has it', () => {
    expect(r([{ autoCompactEnabled: false }, { autoCompactEnabled: true }]).enabled).toBe(true)
    expect(r([{ autoCompactEnabled: true }, { autoCompactEnabled: false }]).enabled).toBe(false)
    expect(r([{ autoCompactEnabled: false }, {}]).enabled).toBe(false)
  })
  it('the window never grows past the model window', () => {
    expect(r([{ autoCompactWindow: 1_000_000 }], {}, 200_000)).toEqual({ window: 200_000, threshold: 167_000, enabled: true })
  })
  it('an unknown model window takes the set window', () => {
    expect(r([{ autoCompactWindow: 300000 }], {}, 0).window).toBe(300000)
  })
  it('a percentage override above 100, zero or not a number is ignored; a bigger one cannot raise the threshold', () => {
    for (const pct of ['0', '101', 'x', '']) expect(r([{ autoCompactWindow: 300000 }], { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: pct }).threshold).toBe(267000)
    expect(r([{ autoCompactWindow: 300000 }], { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '99.5' }).threshold).toBe(267000)
    expect(r([{ autoCompactWindow: 300000 }], { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '75.5' }).threshold).toBe(211400)
  })
  it('a threshold that is not positive means auto-compact is off', () => {
    expect(r([], {}, 30_000)).toEqual({ window: 30_000, threshold: null, enabled: false })
  })
})

describe('parseTokens', () => {
  it('reads plain numbers, k and m', () => {
    expect(parseTokens(300000)).toBe(300000)
    expect(parseTokens('200k')).toBe(200000)
    expect(parseTokens('1m')).toBe(1_000_000)
    expect(parseTokens('1.5m')).toBe(1_000_000)
    expect(parseTokens('250K')).toBe(250000)
    expect(parseTokens(' 2_50,000 ')).toBe(250000)
  })
  it('a bare 200 means 200k', () => {
    expect(parseTokens('200')).toBe(200000)
    expect(parseTokens(1000)).toBe(1_000_000)
  })
  it('auto, default, reset, unset, empty and junk are none', () => {
    for (const s of ['auto', 'DEFAULT', 'reset', 'unset', '', 'lots', '12x', true]) expect(parseTokens(s)).toBeUndefined()
  })
  it('clamps to 100k and 1M', () => {
    expect(parseTokens('50k')).toBe(100000)
    expect(parseTokens('2m')).toBe(1_000_000)
    expect(parseTokens(5_000_000)).toBe(1_000_000)
    expect(parseTokens('1.5k')).toBe(100000)
  })
})
