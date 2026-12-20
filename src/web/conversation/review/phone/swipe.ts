// Swipes on the phone's one-file screen (change-review U11, spec "Phone gestures in the review"): left goes to the next
// file, right to the previous, with the conversation's thresholds. With wrapping on (the default) a diff never scrolls
// sideways, so the whole file surface takes swipes; a swipe that starts in something scrolled sideways (unwrapped code)
// scrolls it instead. The conversation's own swipe handler yields while the review is open, so no turn changes.
import { isSwipe, startsInScroller } from '../../phone/swipe'

/** What keeps its gestures inside the review: fields, menus, and the bars (their buttons are tapped, not swiped). */
const OWNERS = 'input, textarea, select, .rvp-menu, .rvp-bar, .rvp-pager, .diff-hunk-menu'

export interface ReviewSwipe {
  next(): void
  prev(): void
}

/** Install on the file screen's surface; returns the disposer. */
export function installReviewSwipe(el: HTMLElement, api: ReviewSwipe): () => void {
  let start: { x: number; y: number; t: number } | null = null
  const onStart = (e: TouchEvent) => {
    start = null
    if (e.touches.length !== 1) return
    const t = e.target as Element | null
    if (!t || startsInScroller(t, el, OWNERS)) return
    start = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY, t: e.timeStamp }
  }
  const onEnd = (e: TouchEvent) => {
    const s = start
    start = null
    if (!s || e.changedTouches.length !== 1 || e.touches.length) return
    const c = e.changedTouches[0]!
    const dx = c.clientX - s.x, dy = c.clientY - s.y
    if (!isSwipe(dx, dy, e.timeStamp - s.t)) return
    if (dx < 0) api.next()
    else api.prev()
  }
  const onCancel = () => { start = null }
  el.addEventListener('touchstart', onStart, { passive: true })
  el.addEventListener('touchend', onEnd, { passive: true })
  el.addEventListener('touchcancel', onCancel, { passive: true })
  return () => {
    el.removeEventListener('touchstart', onStart)
    el.removeEventListener('touchend', onEnd)
    el.removeEventListener('touchcancel', onCancel)
  }
}
