// subagent-view 8.3: the status a row shows is the agent's, with the time of its current run.
import { describe, expect, it } from 'vitest'
import type { AgentSummary } from '../../../shared/model'
import { lifetime, rowStatus, statusTime } from './status'

const s = (over: Partial<AgentSummary>): AgentSummary => ({
  id: 'a1', call: 'c1', type: 'Explore', description: 'd', background: false, kind: 'subagent', status: 'running', startedAt: 100_000,
  runs: 1, rev: 1, sealed: false, ...over,
})

describe('rowStatus', () => {
  it('a running agent ticks from its start', () => {
    const r = rowStatus(s({}), { status: 'running' })
    expect(r).toMatchObject({ word: 'running', tone: 'run', ticking: true, since: 100_000 })
    expect(statusTime(r, 175_000)).toBe('1m 15s')
  })
  it('a stopped agent whose call failed reads "stopped"', () => {
    const r = rowStatus(s({ status: 'stopped', durationMs: 4000, sealed: true }), { status: 'failed' })
    expect(r.word).toBe('stopped')
    expect(r.tone).toBe('stop')
    expect(statusTime(r, 0)).toBe('4s')
  })
  it('a background agent whose call is done reads "running"', () => {
    expect(rowStatus(s({ background: true }), { status: 'done' }).word).toBe('running')
  })
  it('unknown and idle have no time', () => {
    for (const st of ['unknown', 'idle'] as const) {
      const r = rowStatus(s({ status: st }))
      expect(r.ticking).toBe(false)
      expect(statusTime(r, 999_999)).toBe('')
    }
  })
  it('a start in the future reads 0s', () => {
    expect(statusTime(rowStatus(s({ startedAt: 200_000 })), 150_000)).toBe('0s')
  })
  it('a resumed agent counts from runStartedAt', () => {
    const r = rowStatus(s({ runStartedAt: 160_000, runs: 2 }))
    expect(r.since).toBe(160_000)
    expect(statusTime(r, 172_000)).toBe('12s')
  })
  it('a done agent shows its duration; waiting ticks; without a summary the call says running or failed, never done', () => {
    expect(statusTime(rowStatus(s({ status: 'completed', durationMs: 123_000 })), 0)).toBe('2m 03s')
    expect(rowStatus(s({ status: 'waiting' })).ticking).toBe(true)
    expect(rowStatus(undefined, { status: 'done' }).word).toBe('unknown')
    expect(rowStatus(undefined, { status: 'failed' }).word).toBe('failed')
    expect(rowStatus(undefined, { status: 'running' })).toMatchObject({ word: 'running', ticking: false })
  })
  it('an ended agent of several runs shows how long it lived, not its last run (live check bug 5)', () => {
    // "outer agent": a 3 s last run (the mod's durationMs), 29 s from start to end
    const r = rowStatus(s({ status: 'completed', startedAt: 1000, endedAt: 30_064, durationMs: 3000, runs: 2, sealed: true }))
    expect(statusTime(r, 0)).toBe('29s')
    expect(r.durationMs).toBe(29_064)
    // no end known: the served duration
    expect(lifetime({ startedAt: 1000, durationMs: 3000 })).toBe(3000)
    // an end before the start (a clock step) is 0, not negative
    expect(lifetime({ startedAt: 5000, endedAt: 4000 })).toBe(0)
  })
})
