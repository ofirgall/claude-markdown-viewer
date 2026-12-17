// A rendered diagram's chrome: pan and zoom (Ctrl/Cmd + scroll or a pinch zooms at the pointer, a drag pans,
// corner buttons zoom and reset, a double-click opens it full screen), the full-screen overlay that steps
// through the turn's diagrams, and the error view. The view (pan/zoom) is kept per diagram source, so a
// remount or a live re-render doesn't lose it.
import { isPhone } from '../conversation/layout'
import { appRoot, setOverlayOpen } from '../conversation/ui'
import { CHECK_ICON, COPY_ICON } from '../render/enhance'
import { ensureRendered, svgFor } from './index'

const ZOOM_MIN = 0.2, ZOOM_MAX = 8, ZOOM_STEP = 1.25
interface View { x: number; y: number; k: number }
const views = new Map<string, View>()
const disposers = new WeakMap<HTMLElement, () => void>()

/** Tear down what showSvg/showError attached to `block` (listeners, classes), before it shows something else. */
export function disposeView(block: HTMLElement): void {
  disposers.get(block)?.()
  disposers.delete(block)
  block.classList.remove('mmd-pz', 'mmd-failed', 'mmd-moved', 'mmd-dragging', 'has-title')
  block.removeAttribute('title')
}

export function showSvg(block: HTMLElement, source: string, svg: string, opts: { full?: boolean } = {}): void {
  const full = !!opts.full
  const stage = document.createElement('div')
  stage.className = 'mmd-stage'
  stage.innerHTML = svg
  const svgEl = stage.querySelector('svg')
  if (!svgEl) { showError(block, source, 'Mermaid produced no SVG'); return }
  if (full) {
    svgEl.removeAttribute('height')
    svgEl.setAttribute('width', '100%')
    svgEl.style.maxWidth = 'none'
  }
  const key = full ? `full:${source}` : source
  const tools = document.createElement('div')
  tools.className = 'mmd-tools'
  const btn = (label: string, title: string, fn: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.title = title
    b.onclick = e => { e.stopPropagation(); fn() }
    tools.append(b)
    return b
  }
  let v: View = views.get(key) ?? { x: 0, y: 0, k: 1 }
  const apply = () => {
    stage.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.k})`
    pct.textContent = `${Math.round(v.k * 100)}%`
    block.classList.toggle('mmd-moved', v.x !== 0 || v.y !== 0 || v.k !== 1)
    if (v.x === 0 && v.y === 0 && v.k === 1) views.delete(key)
    else views.set(key, v)
  }
  // zoom by `f` keeping the point (px, py), relative to the stage's resting place, still
  const zoomAt = (f: number, px: number, py: number) => {
    const k = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, v.k * f))
    const r = k / v.k
    v = { k, x: px - (px - v.x) * r, y: py - (py - v.y) * r }
    apply()
  }
  const center = () => ({ px: stage.offsetWidth / 2, py: stage.offsetHeight / 2 })
  const reset = () => { v = { x: 0, y: 0, k: 1 }; apply() }
  const scrollHint = full ? 'scroll' : 'Ctrl + scroll'
  const phone = isPhone()
  btn('−', `Zoom out (${scrollHint})`, () => { const c = center(); zoomAt(1 / ZOOM_STEP, c.px, c.py) })
  const pct = btn('100%', 'Reset', reset)
  pct.classList.add('mmd-pct')
  btn('+', `Zoom in (${scrollHint})`, () => { const c = center(); zoomAt(ZOOM_STEP, c.px, c.py) })
  btn('⟲', 'Reset', reset)
  if (full) btn('✕', 'Close (Esc or double-click)', closeDiagram)
  else btn('⛶', 'Full screen (or double-click)', () => openDiagram(block))
  const title = !full && block.dataset.title
  if (title) {
    const cap = document.createElement('div')
    cap.className = 'mmd-title'
    cap.textContent = cap.title = title
    block.replaceChildren(cap, stage, tools)
    block.classList.add('has-title')
  } else block.replaceChildren(stage, tools)
  block.classList.add('mmd-pz')
  if (!phone) block.title = `Drag to pan · ${scrollHint} to zoom · double-click to ${full ? 'close' : 'open full screen'}`
  apply()

  const ac = new AbortController()
  const on = { signal: ac.signal }
  const local = (e: MouseEvent) => {
    const r = block.getBoundingClientRect()
    return { px: e.clientX - r.left - stage.offsetLeft, py: e.clientY - r.top - stage.offsetTop }
  }
  block.addEventListener('wheel', e => {
    // inline, plain scrolling scrolls the page; full screen, it zooms
    if (!full && !e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    const { px, py } = local(e)
    // a mouse wheel moves in big steps (~100px a notch), a pinch in many small ones
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    zoomAt(Math.exp(-dy * (Math.abs(dy) < 40 ? 0.01 : 0.002)), px, py)
  }, { passive: false, signal: ac.signal })
  // Pointers: one drags (pans), two pinch (zoom at their midpoint and pan with it). On the phone, inline diagrams don't
  // capture the finger (the page must scroll under it): a tap opens the diagram, and the gestures belong to the full-screen view.
  const touchInline = !full && isPhone()
  const pts = new Map<number, { x: number; y: number }>()
  let pan: { sx: number; sy: number; x: number; y: number; t: number; k: number } | null = null
  let pinch: { d: number; k: number; ax: number; ay: number } | null = null
  let travelled = 0 // how far the finger went in this gesture: a tap is a small one
  let multi = false
  const rel = (p: { x: number; y: number }) => {
    const r = block.getBoundingClientRect()
    return { px: p.x - r.left - stage.offsetLeft, py: p.y - r.top - stage.offsetTop }
  }
  const two = () => { const [a, b] = [...pts.values()]; return { a: a!, b: b! } }
  block.addEventListener('pointerdown', e => {
    if (e.button !== 0 || (e.target as Element).closest('.mmd-tools, .mmd-nav, a')) return
    if (touchInline) { travelled = 0; pan = { sx: e.clientX, sy: e.clientY, x: v.x, y: v.y, t: e.timeStamp, k: v.k }; return }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    block.setPointerCapture(e.pointerId)
    block.classList.add('mmd-dragging')
    if (pts.size === 1) { travelled = 0; multi = false; pan = { sx: e.clientX, sy: e.clientY, x: v.x, y: v.y, t: e.timeStamp, k: v.k } }
    else if (pts.size === 2) {
      multi = true
      const { a, b } = two()
      const mid = rel({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: v.k, ax: (mid.px - v.x) / v.k, ay: (mid.py - v.y) / v.k }
    }
  }, on)
  block.addEventListener('pointermove', e => {
    if (touchInline) { if (pan) travelled = Math.max(travelled, Math.hypot(e.clientX - pan.sx, e.clientY - pan.sy)); return }
    if (!pts.has(e.pointerId)) return
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pts.size >= 2 && pinch) {
      const { a, b } = two()
      const k = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, pinch.k * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)))
      const mid = rel({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
      v = { k, x: mid.px - pinch.ax * k, y: mid.py - pinch.ay * k }
      apply()
    } else if (pan && pts.size === 1) {
      travelled = Math.max(travelled, Math.hypot(e.clientX - pan.sx, e.clientY - pan.sy))
      v = { ...v, x: pan.x + e.clientX - pan.sx, y: pan.y + e.clientY - pan.sy }
      apply()
    }
  }, on)
  const end = (e: PointerEvent) => {
    if (touchInline) { pan = null; return }
    if (!pts.has(e.pointerId)) return
    const was = pts.size
    pts.delete(e.pointerId)
    if (was >= 2) {
      pinch = null
      // the finger left over carries on as a pan from where it is
      const rest = [...pts.values()][0]
      pan = rest ? { sx: rest.x, sy: rest.y, x: v.x, y: v.y, t: e.timeStamp, k: v.k } : null
      return
    }
    block.classList.remove('mmd-dragging')
    const g = pan
    pan = null
    // a quick, mostly horizontal swipe on an unzoomed diagram steps to the turn's next or previous one
    if (full && g && e.type === 'pointerup' && !multi && g.k <= 1.05 && v.k <= 1.05) {
      const dx = e.clientX - g.sx, dy = e.clientY - g.sy
      if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) { v = { x: g.x, y: g.y, k: g.k }; apply(); void stepDiagram(dx < 0 ? 1 : -1) }
    }
  }
  block.addEventListener('pointerup', end, on)
  block.addEventListener('pointercancel', end, on)
  // on the phone a tap on an inline diagram opens it full screen
  if (touchInline) {
    block.addEventListener('click', e => {
      if (travelled > 8 || (e.target as Element).closest('.mmd-tools, a')) return
      openDiagram(block)
    }, on)
  }
  // a double-click opens the diagram full screen, or closes it there
  block.addEventListener('dblclick', e => {
    if ((e.target as Element).closest('.mmd-tools, .mmd-nav')) return
    if (full) closeDiagram()
    else openDiagram(block)
  }, on)
  disposers.set(block, () => ac.abort())
}

/** A diagram that fails to parse shows the full error and its source, the offending line marked, with a button that copies both (to paste into a prompt). */
export function showError(block: HTMLElement, src: string, msg: string): void {
  const bad = Number(/\bline (\d+)/i.exec(msg)?.[1]) || 0
  block.classList.add('mmd-failed')
  const box = document.createElement('div')
  box.className = 'mermaid-error'
  box.dataset.testid = 'mermaid-error'
  const head = document.createElement('div')
  head.className = 'mmd-err-head'
  const title = document.createElement('span')
  title.textContent = 'Mermaid error'
  const btn = document.createElement('button')
  btn.className = 'mmd-err-copy'
  btn.title = 'Copy error and diagram source'
  btn.innerHTML = COPY_ICON
  btn.onclick = async () => {
    try { await navigator.clipboard.writeText(`Mermaid error:\n${msg}\n\n\`\`\`mermaid\n${src}\n\`\`\`\n`) } catch { return }
    btn.innerHTML = CHECK_ICON
    btn.classList.add('copied')
    setTimeout(() => { btn.innerHTML = COPY_ICON; btn.classList.remove('copied') }, 1500)
  }
  head.append(title, btn)
  const pre = document.createElement('pre')
  pre.className = 'mmd-err-msg'
  pre.textContent = msg
  const code = document.createElement('pre')
  code.className = 'mmd-err-src'
  src.replace(/\n$/, '').split('\n').forEach((text, i) => {
    const row = document.createElement('div')
    if (i + 1 === bad) row.className = 'bad'
    const n = document.createElement('span')
    n.className = 'ln'
    n.textContent = String(i + 1)
    row.append(n, text)
    code.appendChild(row)
  })
  box.append(head, pre, code)
  block.replaceChildren(box)
}

// ---- a diagram full screen: a floating panel over the page, 95% of the window, with its own pan and zoom.
// ‹ › (or ←/→) step to the turn's other diagrams; Esc, ✕ or a click outside closes it.
let backdrop: HTMLElement | null = null
let fullFrom: HTMLElement | null = null
let fullSource = ''
let stepping = 0
let scrollAt = 0

/** The diagrams `block` is stepped through with: those of its turn (or of the whole document page). */
function siblings(block: HTMLElement): HTMLElement[] {
  const scope = block.closest('section.turn, .doc-body') ?? document
  return [...scope.querySelectorAll<HTMLElement>('.mermaid-block:not(.mmd-full)')]
}

export function openDiagram(inline: HTMLElement): void {
  const source = inline.dataset.source ?? ''
  const svg = svgFor(source)
  if (!svg) return
  const first = !backdrop
  close(true)
  fullFrom = inline
  fullSource = source
  const bd = document.createElement('div')
  bd.className = 'mmd-overlay'
  bd.dataset.testid = 'mmd-overlay'
  const block = document.createElement('div')
  block.className = 'mermaid-block mmd-full'
  block.dataset.source = source
  views.delete(`full:${source}`) // open fitted to the screen
  showSvg(block, source, svg, { full: true })
  bd.append(block)
  bd.addEventListener('click', e => { if (e.target === bd) closeDiagram() })
  if (first) { scrollAt = window.scrollY; addEventListener('keydown', onKey, true) }
  appRoot().append(bd)
  appRoot().classList.add('mmd-locked')
  backdrop = bd
  setOverlayOpen(true)

  const list = siblings(inline)
  const at = list.indexOf(inline)
  if (list.length > 1 || inline.dataset.title) {
    const count = document.createElement('div')
    count.className = 'mmd-count'
    count.dataset.testid = 'mmd-count'
    if (inline.dataset.title) {
      const t = document.createElement('b')
      t.textContent = inline.dataset.title
      count.append(t)
    }
    if (list.length > 1) count.append(`Diagram ${at + 1} / ${list.length}`)
    block.append(count)
  }
  if (list.length > 1) {
    const nav = (cls: string, label: string, title: string, d: -1 | 1) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = `mmd-nav ${cls}`
      b.textContent = label
      b.title = title
      b.disabled = !list[at + d]
      b.onclick = e => { e.stopPropagation(); void stepDiagram(d) }
      b.addEventListener('pointerdown', e => e.stopPropagation())
      b.addEventListener('dblclick', e => e.stopPropagation())
      block.append(b)
    }
    nav('prev', '‹', 'Previous diagram (←)', -1)
    nav('next', '›', 'Next diagram (→)', 1)
  }
}

export const closeDiagram = (): void => close(false)
function close(keep: boolean): void {
  if (!backdrop) return
  backdrop.remove()
  backdrop = null
  fullFrom = null
  if (keep) return // another diagram opens right away: the lock, the keys and the scroll position stay
  removeEventListener('keydown', onKey, true)
  appRoot().classList.remove('mmd-locked')
  setOverlayOpen(false)
  // closing returns to the same place in the conversation
  if (Math.abs(window.scrollY - scrollAt) > 1) window.scrollTo({ top: scrollAt, behavior: 'instant' })
}

/** Open the previous (-1) or next (1) diagram of the turn, rendering it first if it has not been (diagrams that fail are skipped). */
export async function stepDiagram(d: -1 | 1): Promise<void> {
  if (!backdrop || !fullFrom) return
  const me = ++stepping
  // the diagrams are found again on each step: a live re-render replaces them
  const list = siblings(fullFrom.isConnected ? fullFrom : document.body)
  let i = list.indexOf(fullFrom)
  if (i < 0) i = list.findIndex(b => b.dataset.source === fullSource)
  for (i += d; list[i]; i += d) {
    const ok = await ensureRendered(list[i]!)
    if (me !== stepping || !backdrop) return
    if (ok) { openDiagram(list[i]!); return }
  }
}

// Owns ←/→/Esc while a diagram is full screen (the page keymap also yields: ui.overlayOpen()); installed on open, removed on close.
function onKey(e: KeyboardEvent): void {
  if (!backdrop || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'Escape') closeDiagram()
  else if (e.key === 'ArrowLeft') void stepDiagram(-1)
  else if (e.key === 'ArrowRight') void stepDiagram(1)
  else return
  e.preventDefault()
  e.stopImmediatePropagation()
}
