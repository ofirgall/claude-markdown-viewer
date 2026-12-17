// Diagrams on the page: placeholders (`.mermaid-block[data-source]`, made by the Markdown worker) are
// rendered by the lazy Mermaid chunk once they are within about two screens of the viewport, and the SVG is
// cached by theme + source for the life of the page, so a remounted turn (or a repeated diagram) shows
// its SVG without rendering again. A theme toggle re-renders what is near; the rest on approach.
import { createEffect, createRoot, on } from 'solid-js'
import { theme } from '../conversation/prefs'
import { fixContrast } from './contrast'
import { closeDiagram, disposeView, showError, showSvg } from './view'

export { closeDiagram, openDiagram, stepDiagram } from './view'
export { overlayOpen } from '../conversation/ui'

type Entry = { svg: string; error?: undefined } | { svg?: undefined; error: string }
interface State {
  source: string
  /** the theme+source key of what the block currently shows */
  shown: string | null
  title: string | undefined
  near: boolean
  pending: Promise<boolean> | null
}

const cache = new Map<string, Entry>()
const states = new WeakMap<HTMLElement, State>()
const key = (dark: boolean, source: string) => `${dark ? 'd' : 'l'}\n${source}`
const isDark = () => theme() === 'dark'

type Engine = typeof import('./mermaid-engine')
let engine: Promise<Engine> | undefined
const loadEngine = () => (engine ??= import('./mermaid-engine'))

// ---- one render at a time, a frame apart, so a page full of diagrams never holds the main thread
let tail: Promise<unknown> = Promise.resolve()
const nextFrame = () => new Promise<void>(r => requestAnimationFrame(() => r()))
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = tail.then(task)
  tail = run.then(nextFrame, nextFrame)
  return run
}

let stage: HTMLElement | undefined
/** Mermaid's SVG with the contrast fix applied; the fix reads computed styles, so it runs in an attached, hidden box. */
function fixed(svg: string, dark: boolean): string {
  if (!stage) {
    stage = document.createElement('div')
    stage.setAttribute('aria-hidden', 'true')
    stage.style.cssText = 'position:absolute;left:-99999px;top:0;width:1200px;visibility:hidden;pointer-events:none'
  }
  document.body.append(stage)
  stage.innerHTML = svg
  const el = stage.querySelector('svg')
  if (el) fixContrast(el, dark)
  const out = stage.innerHTML
  stage.replaceChildren()
  stage.remove()
  return out
}

const inflight = new Map<string, Promise<Entry>>()
function compute(source: string, dark: boolean): Promise<Entry> {
  const k = key(dark, source)
  const hit = cache.get(k)
  if (hit) return Promise.resolve(hit)
  let p = inflight.get(k)
  if (!p) {
    p = enqueue(async (): Promise<Entry> => {
      const cached = cache.get(k)
      if (cached) return cached
      let e: Entry
      try {
        const { renderSvg } = await loadEngine()
        e = { svg: fixed(await renderSvg(source, dark), dark) }
      } catch (err) {
        e = { error: String((err as Error)?.message ?? err) }
      }
      cache.set(k, e)
      return e
    }).finally(() => inflight.delete(k))
    inflight.set(k, p)
  }
  return p
}

function show(block: HTMLElement, st: State, e: Entry, dark: boolean): boolean {
  st.shown = key(dark, st.source)
  disposeView(block)
  if (e.error !== undefined) showError(block, st.source, e.error)
  else showSvg(block, st.source, e.svg)
  return e.error === undefined
}

/** Render `block` for the current theme (or take it from the cache). Resolves true when it shows a diagram, false for an error view. */
export function ensureRendered(block: HTMLElement): Promise<boolean> {
  const st = states.get(block)
  if (!st) return Promise.resolve(false)
  const dark = isDark()
  const k = key(dark, st.source)
  const hit = cache.get(k)
  if (hit) {
    if (st.shown !== k) show(block, st, hit, dark)
    return Promise.resolve(hit.error === undefined)
  }
  if (st.pending) return st.pending
  const p: Promise<boolean> = compute(st.source, dark).then(e => {
    st.pending = null
    if (!block.isConnected || isDark() !== dark) return e.error === undefined // gone or the theme moved on
    return show(block, st, e, dark)
  })
  st.pending = p
  return p
}

/** The SVG for a block's source in the current theme, if rendered. */
export const svgFor = (source: string): string | undefined => cache.get(key(isDark(), source))?.svg

let io: IntersectionObserver | undefined
function observer(): IntersectionObserver | undefined {
  if (io || typeof IntersectionObserver === 'undefined') return io
  io = new IntersectionObserver(es => {
    for (const e of es) {
      const block = e.target as HTMLElement
      const st = states.get(block)
      if (!st || !block.isConnected) { io!.unobserve(block); continue }
      st.near = e.isIntersecting
      if (st.near && st.shown !== key(isDark(), st.source)) void ensureRendered(block)
    }
  }, { rootMargin: '200% 0px' })
  return io
}

/** Called for each diagram placeholder after a render pass inserted or kept it. Idempotent; picks up a changed title. */
export function attachDiagram(block: HTMLElement): void {
  const source = block.dataset.source ?? ''
  let st = states.get(block)
  if (!st) {
    st = { source, shown: null, title: block.dataset.title, near: false, pending: null }
    states.set(block, st)
    const hit = cache.get(key(isDark(), source))
    if (hit) show(block, st, hit, isDark()) // a remounted diagram: no render
    observer()?.observe(block) // also when shown: a theme toggle re-renders it once it is near
    return
  }
  if (st.title !== block.dataset.title) {
    st.title = block.dataset.title
    const hit = st.shown !== null ? cache.get(st.shown) : undefined
    if (hit) show(block, st, hit, st.shown!.startsWith('d'))
  }
}

createRoot(() => {
  createEffect(on(theme, () => {
    closeDiagram()
    document.querySelectorAll<HTMLElement>('.mermaid-block').forEach(b => {
      const st = states.get(b)
      if (st?.near && st.shown !== key(isDark(), st.source)) void ensureRendered(b)
    })
  }, { defer: true }))
})

/** Unmount: stop observing, close the full-screen view. Cached SVGs stay (they are keyed by source). */
export function disposeDiagrams(): void {
  io?.disconnect()
  io = undefined
  closeDiagram()
}
