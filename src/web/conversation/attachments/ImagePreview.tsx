// The hover preview of a prompt's images (terminal-prompt-images D10). One per mounted conversation (<ImagePreview/>, in
// App, inside appRoot()); chips and image tiles call `showPreview` and `hidePreview`. It takes no pointer events and no
// focus, and is aria-hidden: the chip's label and the tile's name already say what it is.
import { createEffect, createSignal, on, onCleanup } from 'solid-js'
import type { Attachment } from '../../../shared/model'
import { useTransport } from '../data/transport'
import { isPhone } from '../layout'
import { appRoot } from '../ui'
import { getMedia } from './media'
import { placeAt, previewBox, type Box, type Size } from './place'
import './view.css'

const REST = 150
const SWITCH = 300

type How = 'pointer' | 'focus'
interface Shot { el: HTMLElement; a: Attachment }

const [shown, setShown] = createSignal<Shot | null>(null)
/** what the pointer is on, and what has the keyboard's focus */
const held: Record<How, Shot | null> = { pointer: null, focus: null }
let timer: ReturnType<typeof setTimeout> | undefined
let frame = 0
let closedAt = -Infinity
/** where the element was when its preview opened: a scroll that moves it closes it */
let at: { left: number; top: number } | null = null
let quiet = false

const stopWaiting = () => { clearTimeout(timer); timer = undefined; cancelAnimationFrame(frame) }
function open(s: Shot): void {
  stopWaiting()
  if (!s.el.isConnected || isPhone()) return
  const r = s.el.getBoundingClientRect()
  at = { left: r.left, top: r.top }
  setShown(s)
}
/** Open as soon as the element has not moved for two frames (at most half a second on). */
function whenStill(s: Shot, last?: DOMRect, left = 30): void {
  frame = requestAnimationFrame(() => {
    const r = s.el.getBoundingClientRect()
    if (left && (!last || r.left !== last.left || r.top !== last.top)) whenStill(s, r, left - 1)
    else open(s)
  })
}
function close(): void {
  if (shown()) closedAt = performance.now()
  setShown(null)
}

export function showPreview(el: HTMLElement, a: Attachment, how: How): void {
  if (isPhone() || (how === 'focus' && (quiet || !el.matches(':focus-visible')))) return
  const s = { el, a }
  held[how] = s
  stopWaiting()
  if (shown()?.el === el) return
  // once it stands still: the browser scrolls a focused element into view, and the list then settles around it
  if (how === 'focus') whenStill(s)
  else if (shown() || performance.now() - closedAt < SWITCH) open(s)
  else timer = setTimeout(() => open(s), REST)
}
/** The pointer moved inside an element it has not yet rested on: wait again. */
export function restPreview(el: HTMLElement): void {
  const s = held.pointer
  if (timer === undefined || s?.el !== el) return
  clearTimeout(timer)
  timer = setTimeout(() => open(s), REST)
}
export function hidePreview(el: HTMLElement, how: How): void {
  if (held[how]?.el !== el) return
  held[how] = null
  stopWaiting()
  const other = held[how === 'pointer' ? 'focus' : 'pointer']
  if (other?.el === el) return
  if (other) open(other)
  else close()
}
/** Esc, a scroll, the viewer, unmounting: closed until the pointer or the focus comes to an image again. */
export function closePreview(): void {
  held.pointer = held.focus = null
  stopWaiting()
  close()
  closedAt = -Infinity
}
/** After the text or the turns changed: a preview whose element left the page goes with it. */
export function prunePreview(): void {
  const el = shown()?.el ?? held.pointer?.el ?? held.focus?.el
  if (el && !el.isConnected) closePreview()
}
/** Give the focus back (the viewer closed) without opening a preview the reader did not ask for. */
export function focusQuietly(el: HTMLElement): void {
  quiet = true
  try { el.focus({ preventScroll: true }) } finally { quiet = false }
}

export function ImagePreview() {
  const transport = useTransport()
  const box = document.createElement('div')
  box.className = 'img-preview'
  box.dataset.testid = 'img-preview'
  box.setAttribute('aria-hidden', 'true')
  let run = 0

  const move = (b: Box) => {
    Object.assign(box.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.w}px`, height: `${b.h}px` })
    // a transformed or contained ancestor (a host's, around the embed) moves a fixed box: put it where it belongs
    const r = box.getBoundingClientRect()
    if (Math.abs(r.left - b.left) > 0.5 || Math.abs(r.top - b.top) > 0.5) {
      box.style.left = `${b.left * 2 - r.left}px`
      box.style.top = `${b.top * 2 - r.top}px`
    }
  }
  const win = (): [number, number] => [document.documentElement.clientWidth, window.innerHeight]
  const place = (el: HTMLElement, natural: Size | null) => move(previewBox(el.getBoundingClientRect(), natural, ...win()))
  const note = (el: HTMLElement, name: string, text: string) => {
    const line = (cls: string, t: string) => { const s = document.createElement('span'); s.className = cls; s.textContent = t; return s }
    box.className = 'img-preview note'
    box.replaceChildren(line('img-preview-name', name), line('img-preview-note', text))
    box.style.width = box.style.height = ''
    move(placeAt(el.getBoundingClientRect(), { w: box.offsetWidth, h: box.offsetHeight }, ...win()))
  }

  createEffect(on(shown, s => {
    const my = ++run
    if (!s) return box.remove()
    box.className = 'img-preview loading'
    box.replaceChildren()
    appRoot().append(box)
    place(s.el, null)
    const failed = () => { if (my === run) note(s.el, s.a.name, 'Could not load') }
    getMedia(transport, s.a.id).then(m => {
      if (my !== run) return
      if (m.state === 'missing') return note(s.el, s.a.name, 'No longer available')
      const img = document.createElement('img')
      img.alt = ''
      img.onload = () => {
        if (my !== run) return
        box.className = 'img-preview'
        box.replaceChildren(img)
        place(s.el, { w: img.naturalWidth || 1, h: img.naturalHeight || 1 })
      }
      img.onerror = failed
      img.src = m.url
    }, failed)
  }))

  // registered as the component is created, ahead of every other window capture listener of the page: Esc closes the preview first
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || e.isComposing) return
    if (!shown()) return stopWaiting()
    e.preventDefault()
    e.stopImmediatePropagation()
    closePreview()
  }
  const onScroll = () => {
    const s = shown()
    if (!s) return
    const r = s.el.getBoundingClientRect()
    if (!at || !s.el.isConnected || Math.abs(r.left - at.left) > 1 || Math.abs(r.top - at.top) > 1) closePreview()
  }
  addEventListener('keydown', onKey, true)
  addEventListener('scroll', onScroll, { capture: true, passive: true })
  addEventListener('resize', closePreview)
  onCleanup(() => {
    removeEventListener('keydown', onKey, true)
    removeEventListener('scroll', onScroll, true)
    removeEventListener('resize', closePreview)
    run++
    closePreview()
    box.remove()
  })
  return null
}
