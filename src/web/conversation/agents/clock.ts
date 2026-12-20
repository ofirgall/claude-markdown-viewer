// One shared 1 s clock for the elapsed times (subagent-view U12): it ticks only while a ticking status is rendered and the document is
// visible, and carries the daemon host's clock offset (from the `Date` header, data/agents.ts) so a skewed phone clock is corrected.
import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'

const [tick, setTick] = createSignal(Date.now())
const [offset, setOffsetSig] = createSignal(0)
let users = 0
let timer: ReturnType<typeof setInterval> | undefined
let hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden'

const run = () => {
  const want = users > 0 && !hidden
  if (want && !timer) { setTick(Date.now()); timer = setInterval(() => setTick(Date.now()), 1000) }
  else if (!want && timer) { clearInterval(timer); timer = undefined }
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { hidden = document.visibilityState === 'hidden'; run() })
}

/** Is the clock running now (tests). */
export const clockRunning = (): boolean => !!timer

/** The host's offset to apply (ms); data/agents.ts keeps it from the last response. */
export const setClockOffset = (ms: number): void => { setOffsetSig(ms) }

/** The page's `now` with the offset: reactive, moving once a second while some caller of `useNow` is ticking. */
export const now = (): number => tick() + offset()

/** Ticks `now()` while `ticking()` is true for this caller (call inside a component or a root). */
export function useNow(ticking: Accessor<boolean>): Accessor<number> {
  createEffect(() => {
    if (!ticking()) return
    users++
    run()
    onCleanup(() => { users--; run() })
  })
  return now
}
