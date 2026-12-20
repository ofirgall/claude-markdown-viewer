// subagent-view 8.3: times, model names, names without ticking seconds.
import { describe, expect, it } from 'vitest'
import { accessibleName, callWord, elapsed, elapsedWords, firstLine, marks, modelShort } from './format'

describe('elapsed', () => {
  it('reads 12s, 2m 14s, 1h 03m', () => {
    expect(elapsed(12_400)).toBe('12s')
    expect(elapsed(134_000)).toBe('2m 14s')
    expect(elapsed(63 * 60_000 + 5000)).toBe('1h 03m')
    expect(elapsed(60_000)).toBe('1m 00s')
  })
  it('clamps a negative time (a start in the future) to 0s', () => {
    expect(elapsed(-5000)).toBe('0s')
    expect(elapsed(NaN)).toBe('0s')
  })
  it('spells a duration for a screen reader', () => {
    expect(elapsedWords(123_000)).toBe('2 minutes 3 seconds')
    expect(elapsedWords(1000)).toBe('1 second')
    expect(elapsedWords(3_600_000)).toBe('1 hour')
  })
})

describe('modelShort', () => {
  it('names a resolved id by family and version', () => {
    expect(modelShort('claude-haiku-5-5')).toBe('Haiku 5.5')
    expect(modelShort('claude-opus-5-5')).toBe('Opus 5.5')
    expect(modelShort('claude-sonnet-4-5-20250929')).toBe('Sonnet 4.5')
    expect(modelShort('claude-3-5-sonnet-20241022')).toBe('Sonnet 3.5')
    expect(modelShort('claude-opus-4')).toBe('Opus 4')
    expect(modelShort('haiku')).toBe('Haiku')
    expect(modelShort(undefined)).toBe('')
    expect(modelShort('gpt-x')).toBe('gpt-x')
  })
})

describe('names and marks', () => {
  it('builds the accessible name without seconds; a finished one with its duration', () => {
    expect(accessibleName({ type: 'Explore', description: 'find usages of the old API', status: 'running' })).toBe('Agent Explore, find usages of the old API, running')
    expect(accessibleName({ type: 'Plan', description: 'plan', status: 'done', durationMs: 123_000 })).toBe('Agent Plan, plan, done, 2 minutes 3 seconds')
    expect(accessibleName({ word: callWord('SendMessage'), type: 'Explore', description: 'd', status: 'idle' })).toBe('Message to Explore, d, idle')
  })
  it('marks a background agent, a teammate and a workflow agent', () => {
    expect(marks({ background: true, kind: 'subagent' })).toEqual(['background'])
    expect(marks({ background: true, kind: 'teammate' })).toEqual(['teammate'])
    expect(marks({ background: false, kind: 'workflow' })).toEqual(['workflow'])
    expect(marks({ background: false, kind: 'subagent' })).toEqual([])
  })
  it('cuts a run header line', () => {
    expect(firstLine('\n  hello there\nsecond')).toBe('hello there')
    expect(firstLine('x'.repeat(100), 10)).toBe('xxxxxxxxx…')
  })
})
