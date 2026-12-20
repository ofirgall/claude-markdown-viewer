// The page's clock for the status line (session-status U8): one shared `now` signal that ticks every 30 s, so countdowns and ages
// advance without a status event. It stops while the document is hidden and catches up when it shows again. The timer runs only
// while something uses the clock (`useNow` inside a component), so an unmounted embed leaves none behind.
import { createSignal, getOwner, onCleanup, type Accessor } from 'solid-js'

export const TICK_MS = 30_000

export interface ClockDeps {
  doc?: Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'>
  setInterval?: (fn: () => void, ms: number) => unknown
  clearInterval?: (id: unknown) => void
  now?: () => number
}

export interface Clock {
  now: Accessor<number>
  /** take a use of the clock; returns its release. The first use starts the clock, the last release stops it. */
  use(): () => void
  /** whether the tick's timer is running (tests) */
  running(): boolean
}

export function createClock(deps: ClockDeps = {}): Clock {
  const doc = deps.doc ?? (typeof document !== 'undefined' ? document : undefined)
  const si = deps.setInterval ?? ((fn: () => void, ms: number) => setInterval(fn, ms))
  const ci = deps.clearInterval ?? ((id: unknown) => clearInterval(id as ReturnType<typeof setInterval>))
  const time = deps.now ?? (() => Date.now())
  const [now, setNow] = createSignal(time())
  let timer: unknown
  let users = 0
  const tick = () => setNow(time())
  const start = () => { if (timer === undefined && !doc?.hidden) timer = si(tick, TICK_MS) }
  const stop = () => { if (timer !== undefined) { ci(timer); timer = undefined } }
  const onVisibility = () => { if (doc?.hidden) stop(); else { tick(); start() } }
  return {
    now,
    use() {
      if (users++ === 0) { tick(); doc?.addEventListener('visibilitychange', onVisibility); start() }
      let released = false
      return () => {
        if (released) return
        released = true
        if (--users === 0) { stop(); doc?.removeEventListener('visibilitychange', onVisibility) }
      }
    },
    running: () => timer !== undefined,
  }
}

let shared: Clock | undefined
/** The page's shared clock, used for as long as the calling component lives. */
export function useNow(): Accessor<number> {
  shared ??= createClock()
  if (getOwner()) onCleanup(shared.use())
  return shared.now
}
