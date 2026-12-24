// A right click on selected text (cursor-copy-annotate D13): the page's own small menu with "Add note" and "Copy", since a
// page cannot add to the browser's. Without a selection, or with Shift held, the browser's menu opens as before.
import { For, Show, createSignal, onCleanup, onMount } from 'solid-js'
import { Portal } from 'solid-js/web'
import { confirmOpen } from '../agents/state'
import { formOpen } from '../asks/state'
import { controlsOpen } from '../controls/state'
import { noteFieldOpen } from '../notes/NoteField'
import { overlayOpen } from '../ui'
import { labelsOpen } from './label-session'
import { currentSelection, frontSurface, hooks, type Selection } from './state'

const isTextField = (t: Element | null): boolean =>
  !!t && ((t as HTMLElement).isContentEditable || /^(TEXTAREA|SELECT|INPUT)$/.test(t.tagName))

interface Open { x: number; y: number; sel: Selection }

export function SelectionMenu(p: { copy: (text: string, range: Range) => Promise<boolean> }) {
  const [open, setOpen] = createSignal<Open | null>(null)
  let menu: HTMLDivElement | undefined
  /** where the focus was, to give it back */
  let back: HTMLElement | null = null

  const close = (focusBack: boolean) => {
    if (!open()) return
    setOpen(null)
    if (focusBack && back?.isConnected) back.focus({ preventScroll: true })
    back = null
  }

  const items = [
    {
      label: 'Add note', key: 'a', testid: 'selmenu-note',
      // the field takes the focus and gives it back itself (wire.ts)
      act: (s: Selection) => { close(false); hooks.annotate?.(s) },
    },
    {
      label: 'Copy', key: 'y', testid: 'selmenu-copy',
      act: (s: Selection) => { close(true); void p.copy(s.text, s.range) },
    },
  ]

  onMount(() => {
    const onContext = (e: MouseEvent) => {
      if (e.shiftKey) return close(false)
      if (overlayOpen() || formOpen() || controlsOpen() || confirmOpen() || noteFieldOpen() || labelsOpen()) return
      const t = e.target instanceof Element ? e.target : null
      if (!t || isTextField(t) || t.closest('.sel-menu')) return
      const root = frontSurface()?.surface.root()
      if (!root?.contains(t)) return
      const sel = currentSelection()
      if (!sel?.text) return
      e.preventDefault()
      back = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null
      setOpen({ x: e.clientX, y: e.clientY, sel })
      // placed inside the window, then the first item has the focus
      queueMicrotask(() => {
        if (!menu) return
        const r = menu.getBoundingClientRect()
        menu.style.left = `${Math.max(4, Math.min(e.clientX, innerWidth - r.width - 4))}px`
        menu.style.top = `${Math.max(4, Math.min(e.clientY, innerHeight - r.height - 4))}px`
        menu.querySelector<HTMLElement>('[role=menuitem]')?.focus({ preventScroll: true })
      })
    }
    const outside = (e: Event) => { if (open() && !(e.target instanceof Node && menu?.contains(e.target))) close(false) }
    const away = () => close(false)
    window.addEventListener('contextmenu', onContext, true)
    window.addEventListener('pointerdown', outside, true)
    window.addEventListener('scroll', away, true)
    window.addEventListener('resize', away)
    window.addEventListener('blur', away)
    onCleanup(() => {
      window.removeEventListener('contextmenu', onContext, true)
      window.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('scroll', away, true)
      window.removeEventListener('resize', away)
      window.removeEventListener('blur', away)
      setOpen(null)
    })
  })

  const onKey = (e: KeyboardEvent) => {
    const o = open()
    if (!o) return
    // the menu has the keys: none of them reaches the page's keymaps
    e.stopPropagation()
    const all = [...(menu?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
    const i = all.indexOf(document.activeElement as HTMLElement)
    const move = (to: number) => { e.preventDefault(); all[(to + all.length) % all.length]?.focus() }
    if (e.key === 'Escape') { e.preventDefault(); close(true) }
    else if (e.key === 'ArrowDown') move(i + 1)
    else if (e.key === 'ArrowUp') move(i - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(-1)
    else if (e.key === 'Tab') { e.preventDefault(); move(i + (e.shiftKey ? -1 : 1)) }
    else {
      const item = items.find(it => it.key === e.key)
      if (item && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); item.act(o.sel) }
    }
  }

  return (
    <Show when={open()}>
      {o => (
        <Portal>
          <div ref={menu} class="sel-menu" role="menu" aria-label="Selected text" data-testid="selmenu" tabindex="-1"
            style={{ left: `${o().x}px`, top: `${o().y}px` }} onKeyDown={onKey} onContextMenu={e => e.preventDefault()}>
            <For each={items}>
              {it => (
                <button type="button" role="menuitem" class="sel-menu-item" data-testid={it.testid}
                  onMouseDown={e => e.preventDefault()} onClick={() => it.act(o().sel)}>
                  <span>{it.label}</span><kbd>{it.key}</kbd>
                </button>
              )}
            </For>
            <div class="sel-menu-hint" aria-hidden="true">Shift+right-click: browser menu</div>
          </div>
        </Portal>
      )}
    </Show>
  )
}
