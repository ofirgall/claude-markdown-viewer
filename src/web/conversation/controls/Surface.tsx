// One surface for the pickers (composer-controls U5–U8, U13, U16): a popover that opens upward from its chip on the desktop, a sheet
// from the bottom on the phone (phone.css restyles it). It takes the focus, moves it with the arrows, and closes on Esc, Tab, an
// outside press or a pick, giving the focus back to its chip. Rendered inside `.composer`, so it lives in the app root (the embed's mount).
import { Show, onCleanup, onMount, type JSX } from 'solid-js'
import { focusComposer } from '../draft'
import { isPhone } from '../layout'
import { appRoot } from '../ui'
import { closeControl, openSurface } from './state'

/**
 * Phone (U13): a sheet opened while the prompt field had the focus blurs it (the draft is written, as any blur does, and the keyboard
 * closes); closing the sheet, or the confirmation that follows it, gives the focus back to the field, inside the tap's handler,
 * which is the one way iOS reopens the keyboard.
 */
let backToField = false
const composerField = (): HTMLTextAreaElement | null => appRoot().querySelector<HTMLTextAreaElement>('.composer textarea')

/** Where the focus goes when a picker or the confirmation closes: the field (phone, it had it), else the chip. */
export function giveFocusBack(kind: 'mode' | 'model', anchor?: HTMLElement): void {
  if (backToField) { backToField = false; focusComposer(); return }
  chipOf(kind, anchor)?.focus()
}

const items = (root: HTMLElement): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('[data-item]')]

/** The element to give the focus back to: the anchor when it is still in the page, else the chip of that kind. */
export function chipOf(kind: 'mode' | 'model', anchor?: HTMLElement): HTMLElement | null {
  if (anchor?.isConnected) return anchor
  return appRoot().querySelector<HTMLElement>(kind === 'mode' ? '[data-testid=mode-chip],[data-testid=mode-badge]' : '[data-testid=model-chip]')
}

export function Surface(p: { kind: 'mode' | 'model'; label: string; composer: HTMLElement; children: JSX.Element }) {
  let el!: HTMLDivElement
  const anchor = openSurface()?.anchor
  const close = (refocus: boolean) => {
    closeControl()
    if (refocus || backToField) giveFocusBack(p.kind, anchor)
  }
  // upward from the chip: its bottom edge 6 px above the chip's top, its left edge at the chip's, kept inside the window
  const place = () => {
    if (isPhone() || !anchor?.isConnected) return
    const c = p.composer.getBoundingClientRect()
    const r = anchor.getBoundingClientRect()
    const a = r.width ? r : c // a chip the folded island hides (the `M` key): from the island itself
    const w = el.offsetWidth
    el.style.bottom = `${Math.round(c.bottom - a.top + 6)}px`
    el.style.left = `${Math.round(Math.max(8 - c.left, Math.min(a.left - c.left, window.innerWidth - 8 - w - c.left)))}px`
  }
  if (isPhone()) {
    const f = composerField()
    backToField = !!f && document.activeElement === f
    if (backToField) f!.blur()
  } else backToField = false
  onMount(() => {
    place()
    const l = items(el)
    ;(l.find(i => i.getAttribute('aria-checked') === 'true') ?? l[0] ?? el).focus()
    const outside = (e: Event) => {
      const t = e.target as Node
      if (el.contains(t) || anchor?.contains(t)) return
      if ((t as Element).classList?.contains('ctl-backdrop')) return // its click closes the sheet, so the focus goes back inside a tap
      close(false)
    }
    document.addEventListener('pointerdown', outside, true)
    window.addEventListener('resize', place)
    onCleanup(() => { document.removeEventListener('pointerdown', outside, true); window.removeEventListener('resize', place) })
  })
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation() // the page's keymap stands down too (controlsOpen), and the composer's keys are not ours
    const l = items(el)
    const i = l.indexOf(document.activeElement as HTMLElement)
    const go = (k: number) => { e.preventDefault(); l[(k + l.length) % l.length]?.focus() }
    switch (e.key) {
      case 'ArrowDown': return go(i + 1)
      case 'ArrowUp': return go(i < 0 ? l.length - 1 : i - 1)
      case 'Home': return go(0)
      case 'End': return go(l.length - 1)
      case 'Escape': e.preventDefault(); return close(true)
      case 'Tab': return close(false)
    }
  }
  return (
    <>
      <Show when={isPhone()}><div class="ctl-backdrop" data-testid="ctl-backdrop" onClick={() => close(false)} /></Show>
      <div ref={el} class={`ctl-pop ctl-pop-${p.kind}`} role="menu" aria-label={p.label} tabindex="-1" data-testid={`${p.kind}-picker`} onKeyDown={onKey}>
        {p.children}
      </div>
    </>
  )
}
