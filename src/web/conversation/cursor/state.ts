// Cursor mode's state, and what the labels (D9) and notes (D11) take from it: the front surface and its text, the selection, the
// seams into the keys, a confirmation and a flash. Positions are kept as DOM points with a durable copy (D8).
import { batch, createSignal } from 'solid-js'
import { onResetUi } from '../ui'
import { createBuffer, type Buffer, type Pos, type Side, type TextView } from './buffer'
import { capture, locate, type Durable } from './durable'
import { setCursorOn } from './flags'
import type { SurfaceId } from './front'
import { prevCol, selectionSpan, type Span } from './motions'
import type { Mode } from './grammar'
import type { Band, Surface } from './surface'
import { textOf } from './text'

export { cursorOn } from './flags'
export type { Mode }

// ---- the mode
/** null: cursor mode is off */
export const [mode, setModeSignal] = createSignal<Mode | null>(null)
export const setMode = (m: Mode | null): void => {
  batch(() => { setModeSignal(m); setCursorOn(m !== null) })
  // nothing follows the text with the mode off
  if (m === null) releaseBuffers()
}
/** the keys typed of an unfinished command */
export const [pendingKeys, setPendingKeys] = createSignal('')

// ---- positions
export interface Mark { node: Node; offset: number; durable: Durable }
export const markAt = (v: TextView, p: Pos): Mark => ({ ...v.at(p), durable: capture(v, p) })
/** Where a mark is now. `exact` false: its text is gone, `pos` is the nearest. Null: its turn or file is not rendered. */
export function resolve(v: TextView, m: Mark): { pos: Pos; exact: boolean } | null {
  if (m.node.isConnected) {
    const p = v.posOf(m.node, m.offset)
    if (p) return { pos: { line: p.line, col: Math.min(p.col, Math.max(0, v.text(p.line).length ? prevCol(v.text(p.line), v.text(p.line).length) : 0)) }, exact: true }
  }
  return locate(v, m.durable)
}

export interface Place { surface: SurfaceId; side: Side; cursor: Mark; anchor: Mark | null }
/** the cursor and the selection's other end; kept after cursor mode ends, so `v` goes back there */
export const places: { now: Place | null } = { now: null }
/** bumped when the cursor or selection moved by something other than a key (restore): the page draws again */
export const [moved, setMoved] = createSignal(0)
export const bumpMoved = (): void => { setMoved(n => n + 1) }

// ---- the front surface
let front: (() => Surface) | undefined
let buffers = new Map<Element, Buffer>()
function releaseBuffers(): void { for (const b of buffers.values()) b.dispose(); buffers = new Map() }
let releasing = 0
/** With the mode off nothing keeps a text model up to date: one read for a copy, a label or a note goes with the task that made it. */
function releaseLater(): void {
  releasing ||= window.setTimeout(() => { releasing = 0; if (!mode()) releaseBuffers() })
}
export const registerSurfaces = (f: (() => Surface) | undefined): void => {
  front = f
  if (!f) releaseBuffers()
}

export interface Front {
  surface: Surface
  buffer: Buffer
  /** the mounted text on one side of a split diff (default: the cursor's) */
  view(side?: Side): TextView
  side: Side
  band(): Band
}
export function frontSurface(): Front | null {
  const surface = front?.()
  const root = surface?.root()
  if (!surface || !root) return null
  let buffer = buffers.get(root)
  if (!buffer) buffers.set(root, (buffer = createBuffer(root)))
  if (!mode()) releaseLater()
  const b = buffer
  const side: Side = places.now?.surface === surface.id ? places.now.side : 'r'
  return { surface, buffer: b, view: s => b.view(s ?? side), side, band: () => surface.band() }
}

export interface Selection extends Span {
  surface: SurfaceId
  view: TextView
  buffer: Buffer
  side: Side
  range: Range
  text: string
  source: 'cursor' | 'mouse'
}
const selection = (f: Front, v: TextView, s: Span, source: 'cursor' | 'mouse'): Selection =>
  ({ ...s, surface: f.surface.id, view: v, buffer: f.buffer, side: v.side, range: v.range(s.from, s.to), text: textOf(v, s.from, s.to), source })

/** The text selected in the front surface: cursor mode's, or else the mouse's. */
export function currentSelection(): Selection | null {
  const f = frontSurface()
  if (!f) return null
  const m = mode(), at = places.now
  if ((m === 'visual' || m === 'line') && at?.anchor && at.surface === f.surface.id) {
    const v = f.view(at.side)
    const a = v.count ? resolve(v, at.anchor) : null, c = v.count ? resolve(v, at.cursor) : null
    return a && c ? selection(f, v, selectionSpan(v, a.pos, c.pos, m === 'line' ? 'line' : 'char'), 'cursor') : null
  }
  const sel = document.getSelection()
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null
  const r = sel.getRangeAt(0)
  const root = f.surface.root()!
  if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return null
  const v = f.view(f.buffer.sideOf(r.startContainer) ?? 'r')
  if (!v.count) return null
  const from = v.posOf(r.startContainer, r.startOffset, 'start'), to = v.posOf(r.endContainer, r.endOffset, 'end')
  if (!from || !to || from.line > to.line || (from.line === to.line && from.col >= to.col)) return null
  return selection(f, v, { from, to, linewise: false }, 'mouse')
}

/**
 * Call before a field takes the focus. The function returned gives the keys back: the field is left, and cursor mode is as it
 * was, on the same text (without the selection unless `keepSelection`).
 */
export function keepPlace(): (o?: { keepSelection?: boolean }) => void {
  const was = mode(), at = places.now && { ...places.now }
  return (o = {}) => {
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    if (!was || !at) return
    batch(() => {
      places.now = o.keepSelection ? at : { ...at, anchor: null }
      setMode(o.keepSelection ? was : 'cursor')
      if (!o.keepSelection) document.getSelection()?.removeAllRanges()
      bumpMoved()
    })
  }
}

// ---- a short message to the reader, announced
export const [notice, setNotice] = createSignal<{ text: string; failed: boolean } | null>(null)
let noticeTimer: ReturnType<typeof setTimeout> | undefined
export function say(text: string, failed = false): void {
  clearTimeout(noticeTimer)
  setNotice({ text, failed })
  noticeTimer = setTimeout(() => setNotice(null), failed ? 6000 : 2500)
}

let flashTimer: ReturnType<typeof setTimeout> | undefined
const canHighlight = () => typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined'
/** Briefly highlight what was taken (without the API, the "Copied" message says it). */
export function flash(range: Range): void {
  if (!canHighlight()) return
  clearTimeout(flashTimer)
  CSS.highlights.set('cursor-yank', new Highlight(range))
  flashTimer = setTimeout(() => CSS.highlights.delete('cursor-yank'), 700)
}

// ---- seams into the keys: each does nothing while unset
export interface Hooks {
  /** `y` or `a` wants labels; `inCursor`: beside a pending `y`, or cursor mode's `a` */
  labels?: (kind: 'copy' | 'annotate', inCursor: boolean) => void
  /** asked first about every key without Ctrl, Cmd or Alt that the page or cursor mode would see; true takes it */
  intercept?: (e: KeyboardEvent) => boolean
  /** `aa` or `Enter` on a selection, or `a` on a mouse selection */
  annotate?: (selection: Selection) => void
  /** `Enter` on the text at `node`; true when it was a note's passage */
  activateNote?: (node: Node) => boolean
}
export const hooks: Hooks = {}
/** Connect a hook; returns its disposer. */
export function setHook<K extends keyof Hooks>(name: K, fn: NonNullable<Hooks[K]>): () => void {
  hooks[name] = fn
  return () => { if (hooks[name] === fn) delete hooks[name] }
}

export function resetCursor(): void {
  clearTimeout(noticeTimer)
  clearTimeout(flashTimer)
  if (canHighlight()) CSS.highlights.delete('cursor-yank')
  places.now = null
  batch(() => { setMode(null); setPendingKeys(''); setNotice(null) })
}
onResetUi(resetCursor)
