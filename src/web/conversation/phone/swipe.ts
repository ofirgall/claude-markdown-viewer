// Swipe navigation (phone): a quick, mostly horizontal swipe on the conversation goes to the previous or next turn.
// A swipe that starts inside something that scrolls sideways (code, tables, diagrams, the composer's attachment tray)
// belongs to that thing; one in the attachment viewer belongs to the viewer.
import { nextTurn, prevTurn } from '../keys'
import { agentViewOpen, overlayOpen, openFile, turnsOpen } from '../ui'
import { formOpen } from '../asks/state'
import { controlsOpen } from '../controls/state'
import { listOpen } from '../complete/state'
import { reviewOpen } from '../review/state'

/** A swipe: at least this far sideways, this quick, and mostly horizontal (also the review's, review/phone/swipe.ts). */
export const MIN_DX = 60
export const MAX_MS = 700
export const isSwipe = (dx: number, dy: number, ms: number): boolean => ms <= MAX_MS && Math.abs(dx) >= MIN_DX && Math.abs(dx) >= 1.6 * Math.abs(dy)

const OWNERS = '.mermaid-block, .code-wrap, pre, table, input, textarea, select, .ctl-pop, .cl-list, .composer, .composer-tray, .att-viewer'

/** True when a horizontal gesture starting at `el` belongs to a diagram, a code block (and its copy button), a table, a field, or anything else that scrolls sideways. `owners`: the elements that always keep their gestures. */
export function startsInScroller(el: Element | null, stop: Element | null = null, owners = OWNERS): boolean {
  for (let e = el; e && e !== stop && e !== document.body; e = e.parentElement) {
    if (e.matches(owners)) return true
    if (e.scrollWidth > e.clientWidth + 1) {
      const ox = getComputedStyle(e).overflowX
      if (ox === 'auto' || ox === 'scroll') return true
    }
  }
  return false
}

/** Installs the swipe handler on the page; returns its disposer. */
export function installSwipe(): () => void {
  let start: { x: number; y: number; t: number } | null = null
  const onStart = (e: TouchEvent) => {
    start = null
    if (e.touches.length !== 1) return
    const t = e.target as Element | null
    const content = document.getElementById('content')
    if (reviewOpen() || agentViewOpen() || !t || !content || !content.contains(t) || startsInScroller(t, content)) return
    start = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY, t: e.timeStamp }
  }
  const onEnd = (e: TouchEvent) => {
    const s = start
    start = null
    if (!s || e.changedTouches.length !== 1 || e.touches.length) return
    // a sheet (picker, confirmation) or the autocomplete list owns its gestures (composer-controls U13)
    // the review owns its own swipes (between files, review/phone/swipe.ts): none changes the conversation's turn
    // the agent sheet stands it down too (subagent-view U6): its content is full of sideways scrollers, and it has no swipe of its own
    if (overlayOpen() || openFile() || reviewOpen() || agentViewOpen() || formOpen() || turnsOpen() || controlsOpen() || listOpen()) return
    const c = e.changedTouches[0]!
    const dx = c.clientX - s.x, dy = c.clientY - s.y
    if (!isSwipe(dx, dy, e.timeStamp - s.t)) return
    if (dx > 0) prevTurn()
    else nextTurn()
  }
  const onCancel = () => { start = null }
  document.addEventListener('touchstart', onStart, { passive: true })
  document.addEventListener('touchend', onEnd, { passive: true })
  document.addEventListener('touchcancel', onCancel, { passive: true })
  return () => {
    document.removeEventListener('touchstart', onStart)
    document.removeEventListener('touchend', onEnd)
    document.removeEventListener('touchcancel', onCancel)
  }
}
