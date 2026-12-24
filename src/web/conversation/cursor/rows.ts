// Rows as they show on screen, for j k 0 ^ $ H M L (D4). The text is proportional, so the wanted column is a pixel. A line's rows
// are found by bisection over its characters' boxes (tables, whose cells wrap side by side, are read whole).
import type { Pos, TextView } from './buffer'
import { graphemes, lastCol, nextCol } from './motions'

const elementOf = (n: Node): Element => (n.nodeType === 1 ? (n as Element) : n.parentElement!)
export const elementAt = (v: TextView, p: Pos): Element => elementOf(v.at(p).node)

/** The box of the character at `p` (of the empty line's place); null when it has no layout. */
export function charRect(v: TextView, p: Pos): DOMRect | null {
  const t = v.text(p.line)
  let r: Range
  if (t) r = v.range(p, { line: p.line, col: nextCol(t, p.col) })
  else {
    const pt = v.at(p)
    r = document.createRange()
    r.setStart(pt.node, pt.offset)
    // an empty source line: the box of its line break
    r.setEnd(pt.node, pt.node.nodeType === 3 ? Math.min((pt.node as Text).length, pt.offset + 1) : pt.offset)
  }
  const rects = r.getClientRects()
  for (const x of rects) if (x.width > 0 && x.height > 0) return x
  if (rects[0]?.height) return rects[0]
  if (!t) {
    // an empty diff line's span has no size of its own: its cell stands for it, past the padding that holds the sign
    let el = elementAt(v, p)
    let box = el.getBoundingClientRect()
    if (!box.height && (el = el.closest('td, li, p') ?? el)) box = el.getBoundingClientRect()
    return box.height ? new DOMRect(box.left + parseFloat(getComputedStyle(el).paddingLeft), box.top, 0, Math.min(box.height, 20)) : null
  }
  return null
}

const mid = (r: DOMRect) => r.top + r.height / 2

/** the first index of `cols` whose character satisfies `past` (cols.length when none) */
function bisect(v: TextView, line: number, cols: number[], past: (r: DOMRect) => boolean, lo = 0): number {
  let hi = cols.length
  while (lo < hi) {
    const m = (lo + hi) >> 1
    const r = charRect(v, { line, col: cols[m]! })
    if (r && past(r)) hi = m
    else lo = m + 1
  }
  return lo
}

const colsOf = (v: TextView, line: number): number[] => (v.text(line) ? graphemes(v.text(line)) : [0])

/** The columns of the screen row holding `p`. */
export function rowOf(v: TextView, p: Pos): number[] {
  const cols = colsOf(v, p.line)
  const r = charRect(v, p)
  if (!r || cols.length === 1) return cols
  if (v.line(p.line).kind === 'row') return cols.filter(col => { const x = charRect(v, { line: p.line, col }); return !!x && mid(x) > r.top && mid(x) < r.bottom })
  const a = bisect(v, p.line, cols, x => mid(x) > r.top)
  const b = bisect(v, p.line, cols, x => mid(x) > r.bottom, a)
  return b > a ? cols.slice(a, b) : [p.col]
}

/** the column of a row under the pixel `x`, or its nearest end */
export function colAt(v: TextView, line: number, row: number[], x: number): number {
  if (x === Infinity) return row.at(-1)!
  if (v.line(line).kind === 'row') {
    let best = row[0]!, d = Infinity
    for (const col of row) { const r = charRect(v, { line, col }); const e = r ? Math.abs(r.left - x) : Infinity; if (e < d) { best = col; d = e } }
    return best
  }
  const i = bisect(v, line, row, r => r.left + r.width > x + 0.5)
  return row[Math.min(i, row.length - 1)]!
}

export function rowDown(v: TextView, p: Pos, x: number): Pos | null {
  const row = rowOf(v, p)
  const t = v.text(p.line)
  const after = t ? nextCol(t, row.at(-1)!) : 0
  if (after < t.length) return { line: p.line, col: colAt(v, p.line, rowOf(v, { line: p.line, col: after }), x) }
  if (p.line + 1 >= v.count) return null
  return { line: p.line + 1, col: colAt(v, p.line + 1, rowOf(v, { line: p.line + 1, col: 0 }), x) }
}
export function rowUp(v: TextView, p: Pos, x: number): Pos | null {
  const cols = colsOf(v, p.line)
  const i = cols.indexOf(rowOf(v, p)[0]!)
  if (i > 0) return { line: p.line, col: colAt(v, p.line, rowOf(v, { line: p.line, col: cols[i - 1]! }), x) }
  if (p.line === 0) return null
  const line = p.line - 1
  return { line, col: colAt(v, line, rowOf(v, { line, col: lastCol(v.text(line)) }), x) }
}

/** A line's box. A part of a turn that is off screen is not laid out (content-visibility): its own box stands in. */
function lineBox(v: TextView, line: number): { top: number; bottom: number } {
  const el = elementAt(v, { line, col: 0 })
  const host = el.closest('.turn-items > .assistant-msg, .turn-items > details.tool-group')
  const h = host?.getBoundingClientRect()
  if (h && (h.bottom < 0 || h.top > window.innerHeight)) return h
  if (v.line(line).kind === 'row') return (el.closest('tr') ?? el).getBoundingClientRect()
  const a = charRect(v, { line, col: 0 }), b = charRect(v, { line, col: lastCol(v.text(line)) })
  return a && b ? { top: a.top, bottom: b.bottom } : el.getBoundingClientRect()
}

/** the first line that ends below `y` */
function lineBelow(v: TextView, y: number): number {
  let lo = 0, hi = v.count
  while (lo < hi) { const m = (lo + hi) >> 1; if (lineBox(v, m).bottom > y) hi = m; else lo = m + 1 }
  return Math.min(lo, v.count - 1)
}

/** The position at the screen point (`x`, `y`): the row there, or the first one below it. */
export function atPoint(v: TextView, x: number, y: number): Pos {
  const line = lineBelow(v, y)
  const cols = colsOf(v, line)
  const i = cols.length > 1 ? bisect(v, line, cols, r => r.bottom > y) : 0
  return { line, col: colAt(v, line, rowOf(v, { line, col: cols[Math.min(i, cols.length - 1)]! }), x) }
}

/** The first row wholly in the band. */
export function firstRow(v: TextView, band: { top: number; bottom: number }): Pos | null {
  for (let line = lineBelow(v, band.top + 1); line < v.count; line++) {
    const cols = colsOf(v, line)
    const i = bisect(v, line, cols, r => r.top >= band.top - 1)
    if (i === cols.length) continue
    const r = charRect(v, { line, col: cols[i]! })
    return r && r.top < band.bottom ? { line, col: cols[i]! } : null
  }
  return null
}
/** The start of the last row wholly in the band. */
export function lastRow(v: TextView, band: { top: number; bottom: number }): Pos | null {
  for (let line = lineBelow(v, band.bottom - 1); line >= 0; line--) {
    const cols = colsOf(v, line)
    const i = bisect(v, line, cols, r => r.bottom > band.bottom + 1)
    if (i === 0) continue
    const p = { line, col: cols[i - 1]! }
    const r = charRect(v, p)
    return r && r.bottom > band.top ? { line, col: rowOf(v, p)[0]! } : null
  }
  return null
}
