// nvim's rows as DOM text (composer-nvim D2), for the prompt and for floats. Only rows that changed are rebuilt: a key
// usually changes one. Places are measured from the drawn text, so bidirectional text and font fallback are the browser's.
import type { NvimAt, NvimRow, NvimStyle } from '../../../shared/nvim-protocol'
import { cellOf, runsOf, type Box } from './geometry'

/** a run's text node, and its element when it has a width of its own */
interface Piece { from: number; to: number; node: Text; wide?: HTMLElement }
interface Drawn { key: string; row: NvimRow; el: HTMLDivElement; pieces: Piece[] }
export interface Rect { x: number; y: number; w: number; rtl: boolean; text: string }

const FONT: (keyof NvimStyle)[] = ['bold', 'italic', 'underline', 'undercurl', 'strike']
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/

function build(row: NvimRow, el: HTMLDivElement): Piece[] {
  const pieces: Piece[] = []
  const kids: Node[] = []
  for (const run of runsOf(row)) {
    const node = document.createTextNode(run.text)
    const s = run.span
    if (!s && !run.wide && !run.tall) { kids.push(node); pieces.push({ from: run.from, to: run.to, node }); continue }
    const span = document.createElement('span')
    if (s) {
      let cls = s.role ? `nv-${s.role}` : ''
      for (const f of FONT) if (s[f]) cls += ` nv-${f}`
      span.className = cls.trim()
      if (s.fg) span.style.color = s.fg
      if (s.bg) span.style.backgroundColor = s.bg
    }
    if (run.wide) { span.classList.add('nv-wide'); span.style.width = `calc(var(--nv-cell) * ${run.wide})` }
    if (run.tall) span.classList.add('nv-tall')
    span.append(node)
    kids.push(span)
    pieces.push({ from: run.from, to: run.to, node, ...(run.wide && { wide: span }) })
  }
  el.replaceChildren(...kids)
  return pieces
}

export class Rows {
  private drawn: Drawn[] = []
  private range = document.createRange()
  constructor(readonly el: HTMLElement) {}

  get count(): number { return this.drawn.length }

  /** true when something changed */
  draw(rows: readonly NvimRow[]): boolean {
    let changed = rows.length !== this.drawn.length
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]!, key = JSON.stringify(row)
      let d = this.drawn[i]
      if (d?.key === key) continue
      if (!d) {
        const el = document.createElement('div')
        el.className = 'nv-row'
        this.el.append(el)
        d = this.drawn[i] = { key, row, el, pieces: [] }
      }
      d.key = key
      d.row = row
      d.pieces = build(row, d.el)
      changed = true
    }
    while (this.drawn.length > rows.length) this.drawn.pop()!.el.remove()
    return changed
  }

  private measure(p: Piece, from: number, to: number): DOMRect {
    if (p.wide) return p.wide.getBoundingClientRect()
    this.range.setStart(p.node, from - p.from)
    this.range.setEnd(p.node, to - p.from)
    return this.range.getBoundingClientRect()
  }

  /** the place of `at`, from this element's top left; `cell` is the width where there is no character */
  rect(at: NvimAt, cell: number): Rect | null {
    const d = this.drawn[at.row]
    if (!d) return null
    const base = this.el.getBoundingClientRect()
    const y = d.el.offsetTop
    const p = d.pieces.find(p => at.from >= p.from && at.from < p.to)
    if (!p || at.from === at.to) {
      // past the end of the text
      let right = base.left
      for (const q of d.pieces) right = Math.max(right, this.measure(q, q.from, q.to).right)
      return { x: right - base.left, y, w: cell, rtl: false, text: '' }
    }
    const r = this.measure(p, at.from, Math.min(at.to, p.to))
    const text = d.row.text.slice(at.from, at.to)
    // WebKit rounds a range out to whole pixels: its cells' width, unless the glyph really has another
    const exact = (cellOf(d.row, at.to) - cellOf(d.row, at.from)) * cell
    return { x: r.left - base.left, y, w: Math.abs(r.width - exact) < 1.5 ? exact : r.width || cell, rtl: RTL.test(text), text }
  }

  /** each character of a row as it was drawn, for a point to find its cell */
  boxes(index: number): Box[] {
    const d = this.drawn[index]
    if (!d) return []
    const left = this.el.getBoundingClientRect().left
    const out: Box[] = []
    for (const p of d.pieces) {
      for (let i = p.from; i < p.to;) {
        const cell = cellOf(d.row, i)
        let end = i + 1
        while (end < p.to && cellOf(d.row, end) === cell) end++
        const r = this.measure(p, i, end)
        out.push({ cell, width: Math.max(1, cellOf(d.row, end) - cell), left: r.left - left, right: r.right - left })
        i = end
      }
    }
    return out
  }
}

export type Shape = 'block' | 'bar' | 'under'

/** Puts a cursor element at `r`; a bar sits where the next character goes, on the right of right-to-left text. */
export function placeCursor(el: HTMLElement, r: Rect | null, shape: Shape): void {
  el.hidden = !r
  if (!r) return
  el.dataset.shape = shape
  // the block is opaque and writes its character again, so it reads the same on any colour below
  el.textContent = shape === 'block' ? r.text : ''
  el.style.transform = `translate(${shape === 'bar' && r.rtl ? r.x + r.w - 2 : r.x}px,${r.y}px)`
  el.style.width = shape === 'bar' ? '' : `${r.w}px`
}
