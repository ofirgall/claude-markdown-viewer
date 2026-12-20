// The status details' shell (session-status 7.3, 8.2): a popover above the strip on the desktop, a sheet from the bottom with the
// shared backdrop on the phone. It is portalled to the app's root (the embed's mount element), so it sits above the composer, the
// asking banner and the strip. Escape, a click outside, the sheet's backdrop, its close button or a downward swipe on its handle
// close it; the focus goes back to where it was, without scrolling.
import { Show, onCleanup, onMount, type Accessor } from 'solid-js'
import { Portal } from 'solid-js/web'
import { useLayout } from '../layout'
import { appRoot, setStatusOpen } from '../ui'
import { StatusDetails } from './StatusDetails'
import type { StatusView } from './view'

export const DETAILS_ID = 'status-details'
const SWIPE_CLOSE_PX = 48

export function StatusPanel(p: { view: Accessor<StatusView>; anchor: () => HTMLElement | undefined; toggle: () => HTMLElement | undefined }) {
  const isPhoneNow = useLayout()() === 'phone'
  let el!: HTMLDivElement
  const back = document.activeElement as HTMLElement | null
  const close = () => setStatusOpen(false)
  const place = () => {
    if (isPhoneNow) return
    const a = p.anchor()?.getBoundingClientRect()
    if (!a) return
    const w = el.offsetWidth
    el.style.left = `${Math.round(Math.max(8, Math.min(a.left, window.innerWidth - 8 - w)))}px`
  }
  onMount(() => {
    place()
    el.focus({ preventScroll: true })
    const outside = (e: Event) => {
      const t = e.target as Node
      if (el.contains(t) || p.toggle()?.contains(t)) return
      if ((t as Element).classList?.contains('st-backdrop')) return // its click closes the sheet
      close()
    }
    if (!isPhoneNow) document.addEventListener('pointerdown', outside, true)
    window.addEventListener('resize', place)
    onCleanup(() => { document.removeEventListener('pointerdown', outside, true); window.removeEventListener('resize', place) })
  })
  onCleanup(() => {
    // give the focus back when it was in the panel (or nowhere): a click outside on another control keeps that control's
    const a = document.activeElement
    if ((!a || a === document.body || el.contains(a)) && back && back !== document.body && back.isConnected) back.focus({ preventScroll: true })
  })
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
  }
  // the sheet's handle: a downward swipe closes it
  let y0: number | undefined
  const onStart = (e: TouchEvent) => { y0 = e.touches[0]?.clientY }
  const onMove = (e: TouchEvent) => {
    if (y0 === undefined) return
    const dy = (e.touches[0]?.clientY ?? y0) - y0
    if (dy > 0) el.style.transform = `translateY(${dy}px)`
  }
  const onEnd = (e: TouchEvent) => {
    if (y0 === undefined) return
    const dy = (e.changedTouches[0]?.clientY ?? y0) - y0
    y0 = undefined
    el.style.transform = ''
    if (dy > SWIPE_CLOSE_PX) close()
  }
  return (
    <Portal mount={appRoot()}>
      <Show when={isPhoneNow}>
        <div class="sheet-backdrop st-backdrop" data-testid="status-backdrop" onClick={close} />
      </Show>
      <div ref={el} id={DETAILS_ID} class={isPhoneNow ? 'status-sheet' : 'status-pop'} role="dialog" aria-label="Session status details" tabindex="-1"
        data-testid="status-details" onKeyDown={onKey}>
        <Show when={isPhoneNow}>
          <div class="st-handle" data-testid="status-handle" onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd} onTouchCancel={onEnd}><span /></div>
        </Show>
        <div class="st-head">
          <h2>Session status</h2>
          <button type="button" class="btn st-close" data-testid="status-close" aria-label="Close the status details" onClick={close}>×</button>
        </div>
        <StatusDetails view={p.view} />
      </div>
    </Portal>
  )
}
