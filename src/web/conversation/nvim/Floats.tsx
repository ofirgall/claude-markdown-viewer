// The windows nvim or a plugin floats (composer-nvim D2): a grid of their own, in their own colours, placed by their anchor.
import { createEffect, onCleanup, onMount } from 'solid-js'
import type { NvimFloat, NvimState } from '../../../shared/nvim-protocol'
import { headerH } from '../viewport'
import { placeFloat, type Around } from './geometry'
import type { NvimMetrics } from './NvimView'
import { placeCursor, Rows, type Shape } from './paint'

interface Win { el: HTMLDivElement; rows: Rows; cursor: HTMLDivElement }

export function Floats(p: { state: () => NvimState | null; input: HTMLTextAreaElement; metrics: () => NvimMetrics | null }) {
  let root!: HTMLDivElement
  const wins = new Map<number, Win>()
  let shown: { floats: NvimFloat[]; shape: Shape; m: NvimMetrics } | undefined

  const make = (id: number): Win => {
    const el = document.createElement('div')
    el.className = 'nv-float'
    el.dataset.id = String(id)
    el.dataset.testid = 'nvim-float'
    const body = document.createElement('div')
    body.className = 'nv-float-body'
    const text = document.createElement('div')
    text.className = 'nv-text'
    const cursor = document.createElement('div')
    cursor.className = 'nv-cursor'
    body.append(text, cursor)
    el.append(body)
    root.append(el)
    const win = { el, rows: new Rows(text), cursor }
    wins.set(id, win)
    return win
  }

  const around = (m: NvimMetrics): Around => {
    const box = p.input.getBoundingClientRect()
    const cs = getComputedStyle(p.input)
    return {
      cell: m.cell,
      line: m.line,
      origin: { x: box.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft), y: box.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) },
      composerTop: (p.input.closest('.composer') ?? p.input).getBoundingClientRect().top,
      top: headerH(),
      view: { w: document.documentElement.clientWidth, h: window.innerHeight },
    }
  }

  const draw = () => {
    if (!shown) return
    const { floats, shape, m } = shown
    const a = floats.length ? around(m) : undefined
    const placed = new Map<number, { x: number; y: number }>()
    // one anchored to another goes after it, whatever their z
    const todo = [...floats].sort((x, y) => Number(x.anchor.to === 'float') - Number(y.anchor.to === 'float'))
    for (const f of todo) {
      const w = wins.get(f.id) ?? make(f.id)
      w.rows.draw(f.rows)
      w.el.style.color = f.fg ?? ''
      w.el.style.backgroundColor = f.bg ?? ''
      w.el.style.zIndex = String(f.z)
      w.el.style.width = `${f.cols * m.cell}px`
      const pos = placeFloat(f.anchor, { w: f.cols * m.cell, h: f.rows.length * m.line }, a!, f.anchor.id === undefined ? undefined : placed.get(f.anchor.id))
      placed.set(f.id, pos)
      w.el.style.left = `${pos.x}px`
      w.el.style.top = `${pos.y}px`
      w.el.style.maxWidth = `${pos.maxW}px`
      w.el.style.maxHeight = `${pos.maxH}px`
      placeCursor(w.cursor, f.at ? w.rows.rect(f.at, m.cell) : null, shape)
      if (f.at) w.cursor.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    for (const [id, w] of wins) if (!placed.has(id)) { w.el.remove(); wins.delete(id) }
  }

  createEffect(() => {
    const s = p.state(), m = p.metrics()
    shown = s && m ? { floats: s.floats, shape: s.mode === 'insert' ? 'bar' : s.mode === 'replace' ? 'under' : 'block', m } : undefined
    if (shown) {
      root.style.setProperty('--nv-cell', `${shown.m.cell}px`)
      root.style.setProperty('--nv-line', `${shown.m.line}px`)
    }
    if (!shown) { wins.clear(); root.replaceChildren() }
    // after the prompt's new height is in place
    else if (shown.floats.length || wins.size) queueMicrotask(draw)
  })

  onMount(() => {
    const again = () => { if (wins.size) draw() }
    const ro = new ResizeObserver(again)
    ro.observe(p.input.closest('.composer') ?? p.input)
    window.addEventListener('resize', again)
    onCleanup(() => { ro.disconnect(); window.removeEventListener('resize', again) })
  })

  // a click must not take the focus from the textarea
  return <div ref={root} class="nv-floats" aria-hidden="true" data-testid="nvim-floats" onMouseDown={e => e.preventDefault()} />
}
