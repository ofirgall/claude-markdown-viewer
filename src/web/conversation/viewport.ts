// Geometry and waiting helpers shared by the keymap (keys.ts, steps.ts) and search (search/).
import { START_GAP } from './list/controller'

export { START_GAP }
/** one line of text: the line at the bottom of the viewport lands on the first line under the stuck bar */
export const LINE = 24

export const headerH = (): number => document.querySelector('header')?.getBoundingClientRect().height || 49
/** Viewport y of the stuck prompt bar's top edge (conversation.css: --bar-top): the header's bottom when it is pinned, else the top of the screen. */
export const barTop = (): number => (document.querySelector('header')?.classList.contains('pinned') ? headerH() : 0)
export const stickyH = (): number => 2.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
/** Viewport y of the bottom edge of the stuck prompt bar. */
export const barBottom = (): number => barTop() + stickyH()
export const sectionEl = (n: number): HTMLElement | null => document.querySelector<HTMLElement>(`section.turn[data-n="${n}"]`)

/** Resolves when `fn` returns a truthy value (polled once per frame), or null after `ms`. */
export function waitFor<T>(fn: () => T | null | undefined | false, ms = 5000, cancelled: () => boolean = () => false): Promise<T | null> {
  return new Promise(resolve => {
    const t0 = performance.now()
    const tick = () => {
      if (cancelled()) return resolve(null)
      const v = fn()
      if (v) return resolve(v)
      if (performance.now() - t0 > ms) return resolve(null)
      // rAF stops in background tabs: fall back to a timer so a waiting step still finishes
      let done = false
      const next = () => { if (!done) { done = true; tick() } }
      requestAnimationFrame(next)
      setTimeout(next, 100)
    }
    tick()
  })
}

/** Yield to the event loop (not a frame), so long work is cut into short tasks. */
export const yieldTask = (): Promise<void> => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) })

/** Resolves once `el` has not moved on the screen for a few frames (layout around it, and the list's corrections for it, have settled). */
export function stable(el: Element, cancelled: () => boolean = () => false, frames = 4, ms = 2000): Promise<void> {
  let same = 0
  let last = ''
  return waitFor(() => {
    const k = `${Math.round(el.getBoundingClientRect().top)}/${Math.round(window.scrollY)}/${Math.round(document.documentElement.scrollHeight)}`
    same = k === last ? same + 1 : 0
    last = k
    return same >= frames
  }, ms, cancelled).then(() => undefined)
}
