// Touch on the phone's full-screen image viewer (prompt-attachments UI U14), with pointer events on the stage:
//  - pinch: 1×–5× around the pinch centre, panning with it;
//  - double-tap: fit ↔ 2.5× at the tap;
//  - one finger while zoomed: pan, clamped so the image never leaves an edge gap;
//  - one finger at fit: a sideways swipe steps (60 px, mostly horizontal), a downward drag dismisses (the image follows
//    and the backdrop fades; past 120 px or a fast flick it closes, else it springs back; under reduced motion nothing
//    follows: it closes or stays).
// The view state is `{k, x, y}`: the image's scale and its offset from the centred, fitted position, in CSS pixels.

export interface View { k: number; x: number; y: number }
export const FIT: View = { k: 1, x: 0, y: 0 }
export const ZOOM_MIN = 1
export const ZOOM_MAX = 5
export const DOUBLE_K = 2.5
const DOUBLE_MS = 300
const DOUBLE_PX = 30
const TAP_PX = 10
const STEP_PX = 60
const DISMISS_PX = 120
const FLICK = 0.6 // px/ms downwards
const AT_FIT = 1.01

export interface Size { w: number; h: number }

/** Keep a zoomed image covering what it can: its offset may not open a gap at an edge that the scaled image could fill. */
export function clampView(v: View, img: Size, stage: Size): View {
  const k = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, v.k))
  const mx = Math.max(0, (img.w * k - stage.w) / 2)
  const my = Math.max(0, (img.h * k - stage.h) / 2)
  return { k, x: Math.min(mx, Math.max(-mx, v.x)) || 0, y: Math.min(my, Math.max(-my, v.y)) || 0 } // (no -0)
}

/**
 * Scale to `k` keeping the image point under `p` (relative to the stage's centre) where it is. `from` is the view the point
 * was picked in, `to` where `p` is now (a pinch's moving centre; the same as `p` for a double-tap).
 */
export function zoomAround(from: View, k: number, p: { x: number; y: number }, to = p): View {
  const qx = (p.x - from.x) / from.k, qy = (p.y - from.y) / from.k
  return { k, x: to.x - k * qx, y: to.y - k * qy }
}

export interface GestureHost {
  /** the element that takes the pointers (the stage) */
  el: HTMLElement
  /** the image's laid-out size at fit (its transform aside), or null while none is shown */
  image(): Size | null
  /** the view changed (apply it as a transform) */
  view(v: View, o: { animate: boolean }): void
  /** a downward drag at fit: how far (0 when released or sprung back) */
  drag(dy: number, o: { animate: boolean }): void
  step(d: -1 | 1): void
  dismiss(): void
  /** a single tap (no movement, no second tap) */
  tap?(): void
  reducedMotion(): boolean
}

export interface Gestures { reset(): void; current(): View; dispose(): void }

export function installGestures(h: GestureHost): Gestures {
  let v: View = { ...FIT }
  const pts = new Map<number, { x: number; y: number }>()
  let one: { id: number; sx: number; sy: number; t: number; v: View; axis: '' | 'x' | 'y' | 'pan'; moved: number } | null = null
  let pinch: { d: number; v: View; c: { x: number; y: number } } | null = null
  let multi = false
  let lastTap: { t: number; x: number; y: number } | null = null
  let tapTimer: ReturnType<typeof setTimeout> | undefined
  let dragY = 0

  const stage = (): Size => ({ w: h.el.clientWidth, h: h.el.clientHeight })
  /** a point relative to the stage's centre */
  const rel = (x: number, y: number) => { const r = h.el.getBoundingClientRect(); return { x: x - r.left - r.width / 2, y: y - r.top - r.height / 2 } }
  const set = (n: View, animate = false) => {
    const img = h.image()
    v = img ? clampView(n, img, stage()) : { ...FIT }
    h.view(v, { animate })
  }
  const two = () => { const [a, b] = [...pts.values()]; return { a: a!, b: b! } }
  const zoomed = () => v.k > AT_FIT

  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('button, a')) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    try { h.el.setPointerCapture(e.pointerId) } catch { /* a synthetic pointer */ }
    if (pts.size === 1) {
      multi = false
      one = { id: e.pointerId, sx: e.clientX, sy: e.clientY, t: e.timeStamp, v: { ...v }, axis: zoomed() ? 'pan' : '', moved: 0 }
    } else if (pts.size === 2) {
      multi = true
      if (dragY) { dragY = 0; h.drag(0, { animate: false }) }
      const { a, b } = two()
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, v: { ...v }, c: rel((a.x + b.x) / 2, (a.y + b.y) / 2) }
      one = null
    }
  }
  const move = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pts.size >= 2 && pinch) {
      const { a, b } = two()
      const k = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, pinch.v.k * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)))
      set(zoomAround(pinch.v, k, pinch.c, rel((a.x + b.x) / 2, (a.y + b.y) / 2)))
      return
    }
    if (!one || one.id !== e.pointerId) return
    const dx = e.clientX - one.sx, dy = e.clientY - one.sy
    one.moved = Math.max(one.moved, Math.hypot(dx, dy))
    if (one.axis === 'pan') { set({ k: v.k, x: one.v.x + dx, y: one.v.y + dy }); return }
    if (!one.axis && one.moved > TAP_PX) one.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    if (one.axis === 'y' && !h.reducedMotion()) { dragY = Math.max(0, dy); h.drag(dragY, { animate: false }) }
  }
  const up = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return
    const was = pts.size
    pts.delete(e.pointerId)
    if (was >= 2) {
      pinch = null
      // the finger left over carries on as a pan from where it is
      const rest = [...pts.entries()][0]
      one = rest ? { id: rest[0], sx: rest[1].x, sy: rest[1].y, t: e.timeStamp, v: { ...v }, axis: 'pan', moved: TAP_PX + 1 } : null
      if (!zoomed()) set(FIT, true)
      return
    }
    const g = one
    one = null
    if (!g || g.id !== e.pointerId || e.type === 'pointercancel') { if (dragY) { dragY = 0; h.drag(0, { animate: true }) } return }
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy
    if (g.moved <= TAP_PX && !multi) { tapped(e); return }
    if (g.axis === 'x' && Math.abs(dx) > STEP_PX && Math.abs(dx) > 1.5 * Math.abs(dy)) { h.step(dx < 0 ? 1 : -1); return }
    if (g.axis === 'y') {
      const fast = dy / Math.max(1, e.timeStamp - g.t) > FLICK
      dragY = 0
      if (dy > DISMISS_PX || (fast && dy > 30)) { h.dismiss(); return }
      h.drag(0, { animate: !h.reducedMotion() })
    }
  }
  const tapped = (e: PointerEvent) => {
    const now = e.timeStamp
    if (lastTap && now - lastTap.t < DOUBLE_MS && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < DOUBLE_PX) {
      clearTimeout(tapTimer)
      lastTap = null
      if (zoomed()) set(FIT, true)
      else set(zoomAround(v, DOUBLE_K, rel(e.clientX, e.clientY)), true)
      return
    }
    lastTap = { t: now, x: e.clientX, y: e.clientY }
    clearTimeout(tapTimer)
    tapTimer = setTimeout(() => { lastTap = null; h.tap?.() }, DOUBLE_MS)
  }
  const ac = new AbortController()
  const on = { signal: ac.signal }
  h.el.addEventListener('pointerdown', down, on)
  h.el.addEventListener('pointermove', move, on)
  h.el.addEventListener('pointerup', up, on)
  h.el.addEventListener('pointercancel', up, on)
  // a double-tap must not also zoom the page (touch-action:none covers it; dblclick from a mouse in a test does nothing here)
  return {
    reset() { pts.clear(); one = null; pinch = null; dragY = 0; set(FIT) },
    current: () => ({ ...v }),
    dispose() { ac.abort(); clearTimeout(tapTimer) },
  }
}
