// nvim's prompt, drawn over the textarea (composer-nvim D2, D3). The textarea stays underneath as the focused input, with
// transparent text; this layer draws what nvim has, turns the mouse into nvim's cells and tells how many cells fit.
import { createEffect, createMemo, createSignal, onCleanup, onMount, untrack } from 'solid-js'
import type { NvimItem, NvimMode, NvimState } from '../../../shared/nvim-protocol'
import { Floats } from './Floats'
import { pointToCell, wheelSteps } from './geometry'
import { modeName } from './ModeRow'
import { placeCursor, Rows, type Shape } from './paint'
import './nvim.css'

export interface NvimMetrics { cols: number; cell: number; line: number }
export type NvimMouse = Extract<NvimItem, { t: 'mouse' }>

export const shapeOf = (mode: NvimMode): Shape => (mode === 'insert' ? 'bar' : mode === 'replace' || mode === 'operator' ? 'under' : 'block')

const BUTTONS = ['left', 'middle'] as const
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)
const mods = (e: MouseEvent) => (e.ctrlKey ? 'C' : '') + (e.shiftKey ? 'S' : '') + (e.altKey ? 'A' : '') + (e.metaKey ? 'D' : '')

export function NvimView(p: {
  state: () => NvimState | null
  input: HTMLTextAreaElement
  maxRows: () => number
  onMouse: (item: NvimMouse) => void
  onMetrics: (m: NvimMetrics) => void
  /** false: the caller announces mode changes and errors itself */
  announce?: boolean
}) {
  let layer!: HTMLDivElement
  let clip!: HTMLDivElement
  let text!: HTMLDivElement
  let cursor!: HTMLDivElement
  let thumb!: HTMLDivElement
  let probe!: HTMLSpanElement
  let ime!: HTMLSpanElement
  let rows!: Rows
  const input = p.input
  const [metrics, setMetrics] = createSignal<NvimMetrics | null>(null)
  const [mounted, setMounted] = createSignal(false)
  /** the textarea's padding and border */
  let inset = { left: 0, top: 0, x: 0, y: 0 }
  let cursorKey = ''
  let cell = 0

  // the layer lies on the textarea, both inside the field's row
  const place = () => {
    layer.style.left = `${input.offsetLeft}px`
    layer.style.top = `${input.offsetTop}px`
    layer.style.width = `${input.offsetWidth}px`
    layer.style.height = `${input.offsetHeight}px`
  }
  const measure = () => {
    if (!p.state() || !input.clientWidth) return
    const cs = getComputedStyle(input)
    const n = (k: string) => parseFloat(cs.getPropertyValue(k)) || 0
    const pl = n('padding-left'), pr = n('padding-right'), pt = n('padding-top'), pb = n('padding-bottom')
    const bl = n('border-left-width'), bt = n('border-top-width')
    inset = { left: bl + pl, top: bt + pt, x: bl + pl + pr + n('border-right-width'), y: bt + pt + pb + n('border-bottom-width') }
    clip.style.left = `${inset.left}px`
    clip.style.top = `${inset.top}px`
    clip.style.right = `${inset.x - inset.left}px`
    clip.style.bottom = `${inset.y - inset.top}px`
    const box = probe.getBoundingClientRect()
    cell = box.width / probe.textContent!.length
    if (!cell) return
    const line = Math.round(n('font-size') * 1.4)
    const cols = Math.max(1, Math.floor((input.clientWidth - pl - pr) / cell))
    layer.style.setProperty('--nv-cell', `${cell}px`)
    layer.style.setProperty('--nv-line', `${line}px`)
    // a background of an inline run covers the font's box only: padded to the row, so a selection has no stripes
    layer.style.setProperty('--nv-pad', `${Math.max(0, (line - box.height) / 2)}px`)
    const was = untrack(metrics)
    if (was && was.cols === cols && was.cell === cell && was.line === line) return
    const now = { cols, cell, line }
    setMetrics(now)
    p.onMetrics(now)
  }

  const size = (s: NvimState, m: NvimMetrics) => {
    const n = Math.max(1, Math.min(s.rows.length, p.maxRows()))
    const h = `${n * m.line + inset.y}px`
    if (h === input.style.getPropertyValue('--nv-h')) return
    // a property of its own, which whoever sizes a plain textarea (style.height) leaves alone
    input.style.setProperty('--nv-h', h)
    place()
  }

  const drawCursor = (s: NvimState, m: NvimMetrics, changed: boolean) => {
    const shape = shapeOf(s.mode)
    const key = s.at ? `${s.at.row} ${s.at.from} ${s.at.to} ${shape} ${m.cell}` : ''
    if (!changed && key === cursorKey) return
    cursorKey = key
    placeCursor(cursor, s.at && rows.rect(s.at, m.cell), shape)
  }

  const drawScroll = (s: NvimState, m: NvimMetrics) => {
    const shown = s.rows.length
    thumb.hidden = s.scroll.total <= shown
    if (thumb.hidden) return
    const full = shown * m.line
    const h = Math.max(8, (full * shown) / s.scroll.total)
    thumb.style.height = `${h}px`
    thumb.style.transform = `translateY(${inset.top + Math.min(full - h, (full * s.scroll.top) / s.scroll.total)}px)`
  }

  const reset = () => {
    input.classList.remove('nv-input')
    input.style.removeProperty('--nv-h')
  }

  onMount(() => {
    rows = new Rows(text)
    const ro = new ResizeObserver(() => {
      place()
      measure()
    })
    // the probe's size changes with the font; the row around the textarea moves it
    ro.observe(input)
    ro.observe(probe)
    if (input.parentElement) ro.observe(input.parentElement)
    const fonts = () => measure()
    void document.fonts.ready.then(fonts)
    document.fonts.addEventListener('loadingdone', fonts)

    const focus = () => layer.classList.toggle('nv-focused', document.activeElement === input)
    input.addEventListener('focus', focus)
    input.addEventListener('blur', focus)
    focus()

    // an input method's unfinished text shows at the cursor, as the textarea's own text cannot be seen
    const compose = (e: CompositionEvent) => {
      ime.textContent = e.type === 'compositionend' ? '' : e.data
      ime.hidden = !ime.textContent
      ime.style.transform = cursor.style.transform
    }
    const COMPOSE = ['compositionstart', 'compositionupdate', 'compositionend'] as const
    for (const t of COMPOSE) input.addEventListener(t, compose)

    onCleanup(() => {
      ro.disconnect()
      document.fonts.removeEventListener('loadingdone', fonts)
      input.removeEventListener('focus', focus)
      input.removeEventListener('blur', focus)
      for (const t of COMPOSE) input.removeEventListener(t, compose)
      reset()
    })
    setMounted(true)
  })

  createEffect(() => {
    if (!mounted()) return
    const s = p.state()
    layer.hidden = !s
    if (!s) { reset(); setMetrics(null); return }
    if (!input.classList.contains('nv-input')) { input.classList.add('nv-input'); untrack(place) }
    let m = metrics()
    if (!m) { untrack(measure); m = untrack(metrics) }
    if (!m) return
    const changed = rows.draw(s.rows)
    untrack(() => size(s, m))
    drawCursor(s, m, changed)
    drawScroll(s, m)
  })

  // mouse --------------------------------------------------------------------------------------------------------------
  const at = (e: MouseEvent, held: boolean): { row: number; cell: number } => {
    const m = metrics()!
    const r = text.getBoundingClientRect()
    const y = Math.floor((e.clientY - r.top) / m.line)
    // a drag may go one row past the box, which makes nvim scroll
    const row = Math.max(held ? -1 : 0, Math.min(y, rows.count - (held ? 0 : 1)))
    const inside = Math.max(0, Math.min(row, rows.count - 1))
    return { row, cell: Math.min(pointToCell(e.clientX - r.left, rows.boxes(inside), m.cell), m.cols - 1) }
  }
  let drop: (() => void) | undefined
  let back: (() => void) | undefined
  // the browser's menu, with its Paste, is the textarea's: the layer lets the pointer through until the menu has its target
  const aside = () => {
    back?.()
    layer.style.pointerEvents = 'none'
    const later = () => setTimeout(() => back?.())
    const EVENTS = ['contextmenu', 'mouseup', 'keydown'] as const
    back = () => {
      for (const t of EVENTS) window.removeEventListener(t, later, true)
      layer.style.pointerEvents = ''
      back = undefined
    }
    for (const t of EVENTS) window.addEventListener(t, later, true)
  }
  const down = (e: MouseEvent) => {
    // the textarea keeps the focus, and gets it as a click on it would
    e.preventDefault()
    if (document.activeElement !== input) input.focus({ preventScroll: true })
    // neither nvim's cursor nor a drag
    if (e.button === 2 || (isMac && e.button === 0 && e.ctrlKey)) return aside()
    const button = BUTTONS[e.button]
    if (!button || !metrics()) return
    drop?.()
    let last = at(e, false)
    p.onMouse({ t: 'mouse', button, action: 'press', mods: mods(e), ...last })
    const move = (ev: MouseEvent) => {
      // released where no event reached us
      if (!(ev.buttons & (button === 'left' ? 1 : 4))) return up(ev)
      const next = at(ev, true)
      if (next.row === last.row && next.cell === last.cell) return
      last = next
      p.onMouse({ t: 'mouse', button, action: 'drag', mods: mods(ev), ...next })
    }
    const up = (ev: MouseEvent) => {
      drop?.()
      p.onMouse({ t: 'mouse', button, action: 'release', mods: mods(ev), ...at(ev, true) })
    }
    drop = () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      drop = undefined
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }
  onCleanup(() => {
    drop?.()
    back?.()
  })

  let travel = 0
  const wheel = (e: WheelEvent) => {
    const s = p.state(), m = metrics()
    if (!s || !m || !e.deltaY || e.ctrlKey) return
    const up = e.deltaY < 0
    // at an end, or with nothing to scroll, the page has the wheel
    if (up ? s.scroll.top <= 0 : s.scroll.top + s.rows.length >= s.scroll.total) { travel = 0; return }
    e.preventDefault()
    const px = e.deltaY * (e.deltaMode === 1 ? m.line : e.deltaMode === 2 ? m.line * s.rows.length : 1)
    const got = wheelSteps(travel, px, m.line)
    travel = got.rest
    if (!got.steps) return
    const where = at(e, false)
    for (let i = 0; i < Math.abs(got.steps); i++) p.onMouse({ t: 'mouse', button: 'wheel', action: up ? 'up' : 'down', mods: mods(e), ...where })
  }

  // operator-pending is the middle of a command, not a mode to hear: a `dw` says nothing
  const said = createMemo((was: string) => {
    const s = p.state()
    return !s ? '' : s.mode === 'operator' ? was : modeName(s.mode)
  }, '')
  const error = () => p.state()?.messages.findLast(m => m.kind === 'error')?.text ?? ''

  return (
    <>
      <div ref={layer} class="nv-view" aria-hidden="true" data-testid="nvim-view" onMouseDown={down} on:wheel={{ handleEvent: wheel, passive: false }}>
        <div ref={clip} class="nv-clip">
          <div ref={text} class="nv-text" />
          <div ref={cursor} class="nv-cursor" data-testid="nvim-cursor" hidden />
          <span ref={ime} class="nv-ime" hidden />
        </div>
        <div ref={thumb} class="nv-scroll" data-testid="nvim-scroll" hidden />
        <span ref={probe} class="nv-probe">{'0'.repeat(50)}</span>
      </div>
      <Floats state={p.state} input={input} metrics={metrics} />
      {p.announce !== false && (
        <>
          <div class="sr-only nv-live" aria-live="polite" data-testid="nvim-live-mode">{said()}</div>
          <div class="sr-only nv-live" aria-live="polite" data-testid="nvim-live-error">{error()}</div>
        </>
      )}
    </>
  )
}
