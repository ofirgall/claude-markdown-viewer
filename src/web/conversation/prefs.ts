// Remembered reader preferences (localStorage, same keys as the old page) and the theme/width state.
import { createSignal } from 'solid-js'

const store = {
  get: (k: string): string | null => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } },
}

export type Mode = 'dark' | 'light'

/** The element that carries data-theme and --w: the document element, or the embed's mount element. */
let root: HTMLElement = document.documentElement
export const setPrefsRoot = (el: HTMLElement | undefined): void => { root = el ?? document.documentElement }
const [theme, setThemeSignal] = createSignal<Mode>((root.dataset.theme as Mode) || 'dark')
export { theme }

let themeKey = 'cp-theme:default'

/** theme.css names the configured palette and mode; a toggle is remembered per palette. */
export function readConfigured(): { name: string; mode: Mode | '' } {
  const cs = getComputedStyle(root)
  const mode = cs.getPropertyValue('--configured-mode').trim()
  return { name: cs.getPropertyValue('--configured-theme').trim() || 'default', mode: mode === 'light' || mode === 'dark' ? mode : '' }
}

function applyTheme(m: Mode): void {
  root.dataset.theme = m
  setThemeSignal(m)
}

/** Pick the starting mode once theme.css is loaded (and again after it is swapped). */
export function initTheme(): void {
  const c = readConfigured()
  themeKey = `cp-theme:${c.name}`
  const saved = store.get(themeKey)
  applyTheme(
    saved === 'light' || saved === 'dark' ? saved : c.mode || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'),
  )
}

export function toggleTheme(): void {
  const next: Mode = theme() === 'dark' ? 'light' : 'dark'
  store.set(themeKey, next)
  applyTheme(next)
}

// ---- content width: 50 / 70 / 95% presets on click, 50-100% on the hover slider
export const WIDTH_PRESETS = [50, 70, 95]
const [width, setWidthSignal] = createSignal(70)
export { width }

export function setWidth(pct: number): void {
  const w = Math.min(100, Math.max(50, Math.round(pct)))
  root.style.setProperty('--w', String(w / 100))
  setWidthSignal(w)
  store.set('cp-width', String(w))
}
export const cycleWidth = (): void => setWidth(WIDTH_PRESETS.find(p => p > width()) ?? WIDTH_PRESETS[0]!)
export const initWidth = (): void => setWidth(Number(store.get('cp-width')) || 70)

// ---- header: collapsed to a strip that opens on hover, or pinned open (remembered)
const [headerPinned, setHeaderPinnedSignal] = createSignal(store.get('cp-header') === 'pinned')
export { headerPinned }
export function toggleHeaderPinned(): void {
  const next = !headerPinned()
  store.set('cp-header', next ? 'pinned' : 'collapsed')
  setHeaderPinnedSignal(next)
}

export const prefs = store

/** Set the mode from outside (the embed's `theme` option); not remembered. */
export const setTheme = (m: Mode): void => applyTheme(m)

// ---- the review's diff view (change-review U7): unified or split, remembered; a narrow column shows unified without changing it
export type DiffView = 'unified' | 'split'
const [diffView, setDiffViewSignal] = createSignal<DiffView>(store.get('cp-diff-view') === 'split' ? 'split' : 'unified')
export { diffView }
export function setDiffView(v: DiffView): void {
  store.set('cp-diff-view', v)
  setDiffViewSignal(v)
}
export const toggleDiffView = (): void => setDiffView(diffView() === 'split' ? 'unified' : 'split')
