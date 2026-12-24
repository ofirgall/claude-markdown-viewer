// One showing of the labels (D9, spec quick-copy): draws them, follows their things, narrows them by the keys and takes them
// down. The key listener stays with the caller: it hands keys to `labelKey`.
import { createComponent, createSignal } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import { render } from 'solid-js/web'
import { confirmOpen } from '../agents/state'
import { formOpen } from '../asks/state'
import { controlsOpen } from '../controls/state'
import { appRoot, overlayOpen } from '../ui'
import { frontId } from './front'
import { byCentre, layoutLabels } from './label-layout'
import { LabelLayer, type LayerState } from './LabelLayer'
import { assignLabels, narrow, typeKey, type Alphabet } from './labels'
import type { Spot, Target } from './targets'

export type LabelPurpose = 'copy' | 'annotate'
export type CloseReason = 'pick' | 'key' | 'pointer' | 'scroll' | 'resize' | 'view' | 'gone' | 'closed'

export interface LabelOptions {
  purpose: LabelPurpose
  alphabet: Alphabet
  targets: Target[]
  /** indices of `targets`, the most important first, for when there are more things than labels (default: nearest the middle) */
  order?: readonly number[]
  onPick(target: Target): void
  onClose?(reason: CloseReason): void
}

/** a label's width: its letters in 12px monospace and the edge */
const width = (letters: number) => letters * 8 + 6
const HEIGHT = 16

let layer: { set(s: Partial<LayerState>): void; el: HTMLElement; dispose(): void } | undefined

/** the layer stays once made, so its live region is there before it has something to say */
function ensureLayer() {
  if (layer?.el.isConnected) return layer
  layer?.dispose()
  const el = document.createElement('div')
  appRoot().appendChild(el)
  const [state, setState] = createStore<LayerState>({ labels: [], hint: '', purpose: 'copy', say: '' })
  const dispose = render(() => createComponent(LabelLayer, { state }), el)
  layer = {
    el,
    set: s => {
      if (s.labels) setState('labels', reconcile(s.labels, { key: 'key' }))
      const { labels: _, ...rest } = s
      setState(rest)
    },
    dispose: () => { dispose(); el.remove() },
  }
  return layer
}

let sayTimer: ReturnType<typeof setTimeout> | undefined
/** Tell screen readers (the count, "Nothing to copy", what the caller copied). A repeat of the same words is said again. */
export function sayLabels(message: string): void {
  const l = ensureLayer()
  l.set({ say: '' })
  clearTimeout(sayTimer)
  sayTimer = setTimeout(() => l.set({ say: message }), 50)
}

interface Open {
  options: LabelOptions
  letters: (string | null)[]
  typed: string
  stop(): void
}
let open: Open | undefined
const [isOpen, setOpen] = createSignal(false)

/** Reactive. */
export const labelsOpen = isOpen

/** Show the labels. False when there is nothing to label: the page's keys stay the page's (screen readers are told). */
export function openLabels(options: LabelOptions): boolean {
  closeLabels()
  // the caller says there is nothing: it shows as well as speaks
  if (!options.targets.length) return false
  const order = options.order ?? byCentre(options.targets.map(t => t.rect), innerWidth / 2, innerHeight / 2)
  const letters = assignLabels(options.targets.length, options.alphabet, order)
  const count = letters.filter(l => l !== null).length
  const l = ensureLayer()
  l.set({ purpose: options.purpose, hint: options.purpose === 'copy' ? 'Copy: type a label · Esc' : 'Note: type a label · Esc' })
  sayLabels(`${count} label${count === 1 ? '' : 's'} to ${options.purpose}`)
  open = { options, letters, typed: '', stop: () => {} }
  setOpen(true)
  draw()
  open.stop = watch()
  return true
}

let drawn = ''
/** Read where the things are now, then write the labels. */
function draw(spots?: (Spot | null)[]): void {
  if (!open || !layer) return
  const { options, letters, typed } = open
  spots ??= options.targets.map((t, i) => (letters[i] === null ? null : t.start()))
  const shown = narrow(letters, typed).shown.filter(s => spots[s.index])
  const origin = layer.el.firstElementChild!.getBoundingClientRect()
  // placed by their full letters, so narrowing moves none of those that stay
  const placed = layoutLabels(letters.flatMap((l, i) => (l !== null && spots[i] ? [{ left: spots[i].left - 4, top: spots[i].top + (spots[i].height - HEIGHT) / 2, width: width(l.length), height: HEIGHT, i }] : [])), innerWidth)
  const at = new Map(placed.map(b => [(b as typeof b & { i: number }).i, b]))
  layer.set({
    labels: shown.map(s => {
      const b = at.get(s.index)!
      return { key: s.index, rest: s.rest, left: Math.round(b.left - origin.left), top: Math.round(b.top - origin.top), width: width(s.rest.length) }
    }),
  })
}

/** Follow the things frame by frame, and close on the reader's click or scroll, a resize or another view in front. */
function watch(): () => void {
  const front = frontId()
  const { targets } = open!.options
  const doc = document.documentElement
  /** a scroll with new heights is the page following its content; without, it is the reader's */
  const boxes = () => [doc, ...document.querySelectorAll<HTMLElement>('.review-view, .file-view, .agent-view')].map(e => e.scrollHeight).join()
  let heights = boxes()
  let raf = 0
  const frame = () => {
    raf = requestAnimationFrame(frame)
    // another view, or an overlay that takes the keys, ends them
    if (frontId() !== front || overlayOpen() || formOpen() || controlsOpen() || confirmOpen()) return closeLabels('view')
    if (targets.every(t => !t.el.isConnected)) return closeLabels('gone')
    const spots = targets.map((t, i) => (open!.letters[i] === null ? null : t.start()))
    const now = JSON.stringify(spots)
    if (now !== drawn) { drawn = now; draw(spots) }
  }
  raf = requestAnimationFrame(frame)
  drawn = ''

  const onScroll = (e: Event) => {
    const t = e.target
    // a box inside the text scrolling by itself only moves its labels
    const view = t === document || (t instanceof Element && t.matches('.review-view, .file-view, .agent-view'))
    if (!view) return
    const now = boxes()
    if (now === heights) closeLabels('scroll')
    heights = now
  }
  const onWheel = () => closeLabels('scroll')
  const onResize = () => closeLabels('resize')
  // a click only takes the labels down: it follows no link and presses nothing
  const onDown = (e: Event) => {
    e.preventDefault()
    e.stopImmediatePropagation()
    const eat = (c: Event) => { c.preventDefault(); c.stopImmediatePropagation() }
    addEventListener('click', eat, { capture: true, once: true })
    addEventListener('pointerup', () => setTimeout(() => removeEventListener('click', eat, true)), { capture: true, once: true })
    closeLabels('pointer')
  }
  // the heights are read each frame too, so growth between two scrolls is not taken for the reader
  const track = setInterval(() => { requestAnimationFrame(() => setTimeout(() => { heights = boxes() })) }, 100)
  addEventListener('scroll', onScroll, true)
  addEventListener('wheel', onWheel, { capture: true, passive: true })
  addEventListener('touchmove', onWheel, { capture: true, passive: true })
  addEventListener('resize', onResize)
  addEventListener('pointerdown', onDown, true)
  return () => {
    cancelAnimationFrame(raf)
    clearInterval(track)
    removeEventListener('scroll', onScroll, true)
    removeEventListener('wheel', onWheel, true)
    removeEventListener('touchmove', onWheel, true)
    removeEventListener('resize', onResize)
    removeEventListener('pointerdown', onDown, true)
  }
}

export function closeLabels(reason: CloseReason = 'closed'): void {
  if (!open) return
  const { options, stop } = open
  open = undefined
  setOpen(false)
  stop()
  layer?.set({ labels: [], hint: '' })
  if (reason !== 'pick') options.onClose?.(reason)
}

/** Is this key a letter of a shown label? In cursor mode a capital is a motion, never a label (`yM`). */
export function isLabelKey(key: string): boolean {
  if (!open || key === 'Backspace') return false
  if (open.options.alphabet === 'cursor' && key !== key.toLowerCase()) return false
  return typeKey(open.letters, open.typed, key) !== null
}

/**
 * A key while labels show. `taken`: the labels stay; `closed`: they are gone (picked, or cancelled); in both the key is
 * spent and the caller stops it. `passed`: a modifier or a shortcut, which stays the browser's.
 */
export function labelKey(e: KeyboardEvent): 'taken' | 'closed' | 'passed' {
  if (!open) return 'passed'
  if (e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key)) return 'passed'
  if (e.key === 'Backspace') {
    open.typed = open.typed.slice(0, -1)
    draw()
    return 'taken'
  }
  if (!isLabelKey(e.key)) { closeLabels('key'); return 'closed' }
  open.typed += e.key.toLowerCase()
  const match = narrow(open.letters, open.typed).match
  if (match === undefined) { draw(); return 'taken' }
  const { options } = open
  const target = options.targets[match]!
  closeLabels('pick')
  // its thing was replaced since the last frame: nothing is picked
  if (target.el.isConnected) options.onPick(target)
  options.onClose?.('pick')
  return 'closed'
}

/** Take the labels and their layer out of the document (the embed's unmount). */
export function disposeLabels(): void {
  closeLabels()
  clearTimeout(sayTimer)
  layer?.dispose()
  layer = undefined
}
