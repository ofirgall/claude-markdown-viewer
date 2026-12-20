// The shared clock (session-status 6.3): a 30 s tick, paused while hidden, caught up when shown.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot, createMemo } from 'solid-js'
import { createClock, TICK_MS } from './clock'
import { countdown } from './format'

class FakeDoc {
  hidden = false
  private fns = new Set<() => void>()
  addEventListener(_t: string, fn: () => void) { this.fns.add(fn) }
  removeEventListener(_t: string, fn: () => void) { this.fns.delete(fn) }
  listeners() { return this.fns.size }
  set(hidden: boolean) { this.hidden = hidden; for (const f of this.fns) f() }
}

describe('clock', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0)) })
  afterEach(() => vi.useRealTimers())

  it('a countdown string changes after the tick with no status event', () => {
    const doc = new FakeDoc()
    const clock = createClock({ doc: doc as unknown as Document })
    const release = clock.use()
    const resetsAt = new Date(Date.now() + (2 * 60 + 14) * 60_000 + 45_000).toISOString()
    createRoot(dispose => {
      const text = createMemo(() => countdown(resetsAt, clock.now()))
      expect(text()).toBe('2h 14m')
      vi.advanceTimersByTime(TICK_MS) // 12:00:30
      expect(text()).toBe('2h 14m')
      vi.advanceTimersByTime(TICK_MS) // 12:01:00
      expect(text()).toBe('2h 13m')
      vi.advanceTimersByTime(4 * 60_000)
      expect(text()).toBe('2h 9m')
      dispose()
    })
    release()
  })

  it('runs no timer while the document is hidden, and catches up when it shows', () => {
    const doc = new FakeDoc()
    const clock = createClock({ doc: doc as unknown as Document })
    const release = clock.use()
    expect(clock.running()).toBe(true)
    expect(vi.getTimerCount()).toBe(1)
    doc.set(true)
    expect(clock.running()).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
    const before = clock.now()
    vi.setSystemTime(Date.now() + 10 * 60_000) // ten minutes in the background: nothing ticks
    expect(clock.now()).toBe(before)
    doc.set(false)
    expect(clock.now()).toBe(before + 10 * 60_000)
    expect(clock.running()).toBe(true)
    release()
    expect(clock.running()).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
    expect(doc.listeners()).toBe(0)
  })

  it('starts paused in a hidden document, and the last release stops it', () => {
    const doc = new FakeDoc()
    doc.hidden = true
    const clock = createClock({ doc: doc as unknown as Document })
    const a = clock.use(), b = clock.use()
    expect(clock.running()).toBe(false)
    doc.set(false)
    expect(clock.running()).toBe(true)
    a()
    expect(clock.running()).toBe(true)
    b()
    expect(clock.running()).toBe(false)
  })
})
