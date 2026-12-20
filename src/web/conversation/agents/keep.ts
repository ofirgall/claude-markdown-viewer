// Keep an element where it is on the screen while content above it grows (subagent-view U4: "Show earlier steps" prepends steps, whose
// Markdown then renders a moment later). Corrects at once and again on each resize for a short while, unless the reader scrolls.
export function keepInPlace(el: Element, scroller: HTMLElement | Window, watch: Element, ms = 1500): () => void {
  const top0 = el.getBoundingClientRect().top
  const by = (dy: number) => (scroller instanceof Window ? scroller.scrollBy({ top: dy, behavior: 'instant' }) : scroller.scrollBy({ top: dy, behavior: 'instant' }))
  const fix = () => {
    if (!el.isConnected) return
    const d = el.getBoundingClientRect().top - top0
    if (Math.abs(d) >= 0.5) by(d)
  }
  let done = false
  const ro = new ResizeObserver(fix)
  ro.observe(watch)
  const stop = () => {
    if (done) return
    done = true
    ro.disconnect()
    clearTimeout(timer)
    for (const ev of ['wheel', 'touchmove', 'keydown'] as const) removeEventListener(ev, stop)
  }
  const timer = setTimeout(stop, ms)
  for (const ev of ['wheel', 'touchmove', 'keydown'] as const) addEventListener(ev, stop, { passive: true, once: true })
  return () => { fix(); }
}
