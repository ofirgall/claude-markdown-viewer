// Marks on the text (cursor-copy-annotate D5, D11): the passages of the view in front are tinted with a CSS custom highlight and
// get a numbered button at their end, in a layer of the view's scroller, so the two scroll with the text and nothing inside the
// rendered Markdown or diffs changes. Painted again after mutations, resizes and view changes, never for the view's own scrolling.
import { createEffect, onCleanup, untrack } from 'solid-js'
import { LAYER_CLASS } from '../cursor/buffer'
import { boxOf, frontId, type SurfaceId } from '../cursor/front'
import { viewAgent } from '../agents/state'
import { reviewOpen } from '../review/state'
import { hasHighlights } from '../search/matches'
import { openFile } from '../ui'
import { bufferOf, anchorOf, findRange, inView, partShown } from './anchor'
import { editExisting, numberOf, pending, setTextChanged } from './actions'
import { notes } from './state'

const buttons = new Map<string, HTMLButtonElement>()
export const markButton = (id: string): HTMLButtonElement | undefined => buttons.get(id)

/** Coalesces the reasons to paint into one paint per frame. */
let schedule = () => {}
export const repaintMarks = (): void => schedule()

let painted: { id: string; range: Range }[] = []
/** the character at `offset` (without one, any of the node) is in the passage */
const holds = (r: Range, node: Node, offset?: number): boolean => {
  if (offset === undefined || node.nodeType !== 3 || offset >= (node as Text).length) return r.intersectsNode(node)
  try { return r.comparePoint(node, offset) === 0 && r.comparePoint(node, offset + 1) === 0 } catch { return false }
}
/** `Enter` in cursor mode on a passage: its note opens, `done` runs when it closes. False when the place is in none. */
export function activateNoteAt(node: Node, offset: number | undefined, done: () => void): boolean {
  const hit = painted.find(p => holds(p.range, node, offset))
  const b = hit && buttons.get(hit.id)
  if (b) activate(hit.id, b, done)
  return !!b
}

const boxShift = (layer: HTMLElement) => layer.getBoundingClientRect()

function activate(id: string, btn: HTMLButtonElement, done?: () => void) {
  const note = notes().find(n => n.id === id)
  if (!note) return
  editExisting(note, btn.getBoundingClientRect() as DOMRect, result => {
    if (done) return done()
    if (result !== 'deleted') queueMicrotask(() => buttons.get(id)?.focus({ preventScroll: true }))
  })
}

function buttonFor(id: string): HTMLButtonElement {
  let b = buttons.get(id)
  if (!b) {
    b = document.createElement('button')
    b.type = 'button'
    b.className = 'note-mark'
    b.dataset.testid = 'note-mark'
    b.dataset.note = id
    const self = b
    b.onclick = e => { e.stopPropagation(); activate(id, self) }
    buttons.set(id, b)
  }
  return b
}

export function Marks() {
  let layer: HTMLDivElement | undefined
  let watched: HTMLElement | null = null
  let frame = 0

  const paint = () => {
    frame = 0
    const front: SurfaceId = frontId()
    const root = boxOf(front)
    watch(root)
    const list = notes()
    const found: { id: string; range: Range }[] = []
    if (root && list.length) {
      const buffer = bufferOf(root)
      for (const n of list) {
        const a = anchorOf(n)
        const where = a ? inView(a, front) : null
        if (!a || !where) continue
        const range = findRange(root, buffer, a, n.quote, where)
        if (range) found.push({ id: n.id, range })
        if (where === 'own') {
          if (range) setTextChanged(n.id, false)
          else if (partShown(root, a)) setTextChanged(n.id, true)
        }
      }
    }
    const ranges = found.map(f => f.range)
    painted = found
    const writing = pending()
    if (hasHighlights()) {
      const all = writing ? [...ranges, writing] : ranges
      if (all.length) CSS.highlights.set('note', new Highlight(...all)); else CSS.highlights.delete('note')
    }
    const shown = new Set<string>()
    if (root && found.length) {
      if (!layer) { layer = document.createElement('div'); layer.className = `${LAYER_CLASS} note-layer` }
      if (layer.parentElement !== root) root.appendChild(layer)
      const origin = boxShift(layer)
      // read every rectangle first, then write
      const at = found.map((f, i) => {
        const rects = ranges[i]!.getClientRects()
        return { id: f.id, r: rects.length ? rects[rects.length - 1]! : null }
      })
      const width = root.clientWidth
      for (const { id, r } of at) {
        if (!r) continue
        const b = buttonFor(id)
        const note = list.find(n => n.id === id)!
        const num = String(numberOf(id))
        if (b.textContent !== num) b.textContent = num
        const label = `Note ${num}: ${note.text.slice(0, 80)}. Edit or delete`
        if (b.getAttribute('aria-label') !== label) { b.setAttribute('aria-label', label); b.title = note.text }
        b.style.left = `${Math.round(Math.max(0, Math.min(r.right - origin.left, width - 20)))}px`
        b.style.top = `${Math.round(r.top - origin.top - 7)}px`
        if (b.parentElement !== layer) layer.appendChild(b)
        shown.add(id)
      }
    }
    for (const [id, b] of buttons) {
      if (shown.has(id)) continue
      b.remove()
      if (!list.some(n => n.id === id)) buttons.delete(id)
    }
    if (layer && !shown.size) layer.remove()
  }

  const later = () => { if (!frame) frame = requestAnimationFrame(() => untrack(paint)) }
  schedule = later

  // what changes the text or where it is
  const mine = (n: Node) => n.nodeType === 1 && (n as Element).classList.contains(LAYER_CLASS)
  const mo = new MutationObserver(records => {
    for (const r of records) {
      const el = r.target.nodeType === 1 ? (r.target as Element) : r.target.parentElement
      if (el?.closest(`.${LAYER_CLASS}`)) continue
      if (r.type === 'childList' && [...r.addedNodes, ...r.removedNodes].every(mine)) continue
      resizeChildren()
      return later()
    }
  })
  const ro = new ResizeObserver(later)
  const resizeChildren = () => { if (watched) for (const c of watched.children) if (!mine(c)) ro.observe(c) }
  /** a scroll inside the view (a long code line, a wide diff) moves a passage; the view's own scrolling moves the layer with it */
  const onScroll = (e: Event) => { if (e.target !== watched && notes().length) later() }
  const events: [string, (e: Event) => void][] = [['scroll', onScroll], ['toggle', later], ['contentvisibilityautostatechange', later]]
  function watch(root: HTMLElement | null) {
    // nothing to follow without notes
    const next = notes().length ? root : null
    if (next === watched) return
    mo.disconnect()
    ro.disconnect()
    for (const [k, f] of events) watched?.removeEventListener(k, f, true)
    watched = next
    if (!next) return
    mo.observe(next, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open', 'hidden', 'class', 'style', 'data-ready', 'data-hl'] })
    ro.observe(next)
    resizeChildren()
    for (const [k, f] of events) next.addEventListener(k, f, true)
  }
  addEventListener('resize', later)

  createEffect(() => {
    // view changes, and the notes themselves
    frontId(); openFile(); viewAgent(); reviewOpen(); pending()
    for (const n of notes()) n.text
    later()
  })
  onCleanup(() => {
    schedule = () => {}
    cancelAnimationFrame(frame)
    removeEventListener('resize', later)
    notesGone()
    layer?.remove()
  })
  function notesGone() {
    mo.disconnect()
    ro.disconnect()
    for (const [k, f] of events) watched?.removeEventListener(k, f, true)
    watched = null
    buttons.clear()
    painted = []
    if (hasHighlights()) CSS.highlights.delete('note')
  }
  return null
}
