// The drawing's arithmetic, without a DOM (composer-nvim D2): a row's runs, a point's cell, the wheel's steps and where
// a float goes.
import type { NvimFloat, NvimRow, NvimSpan } from '../../../shared/nvim-protocol'

export interface Run {
  from: number
  to: number
  text: string
  span?: NvimSpan
  /** cells, when one character covers more than one: drawn at exactly that width, so columns line up */
  wide?: number
  /** box drawing that runs down: stretched to the row, so a float's border is unbroken */
  tall?: true
}

export const cellOf = (row: NvimRow, unit: number): number => row.cells?.[unit] ?? unit

const TALL = /^[\u2502\u2503\u2506\u2507\u250a-\u254b\u254e\u254f\u2551-\u2570\u258f\u2595]+$/

export function runsOf(row: NvimRow): Run[] {
  const out: Run[] = []
  const { text, spans } = row
  let s = 0
  for (let i = 0; i < text.length;) {
    let end = i + 1
    while (end < text.length && cellOf(row, end) === cellOf(row, i)) end++
    const width = row.cells ? cellOf(row, end) - cellOf(row, i) : end - i
    while (s < spans.length && spans[s]!.to <= i) s++
    const span = spans[s] && spans[s]!.from <= i ? spans[s] : undefined
    const piece = text.slice(i, end)
    const wide = row.cells && width > 1 ? width : undefined
    const tall = TALL.test(piece) || undefined
    const prev = out.at(-1)
    if (prev && !wide && !prev.wide && prev.span === span && prev.tall === tall) { prev.to = end; prev.text += piece }
    else out.push({ from: i, to: end, text: piece, ...(span && { span }), ...(wide && { wide }), ...(tall && { tall }) })
    i = end
  }
  return out
}

/** Where a character was drawn, and the cells it has in nvim. */
export interface Box { cell: number; width: number; left: number; right: number }

/** The cell at `x` px from the rows' left edge. Drawn places decide, as bidirectional text is not in cell order. */
export function pointToCell(x: number, boxes: readonly Box[], cellW: number): number {
  if (!boxes.length) return Math.max(0, Math.floor(x / cellW))
  let near = boxes[0]!, far = Infinity, right = -Infinity, end = 0
  for (const b of boxes) {
    if (x >= b.left && x < b.right) return b.cell + Math.min(b.width - 1, Math.floor((x - b.left) / ((b.right - b.left) / b.width)))
    const d = x < b.left ? b.left - x : x - b.right
    if (d < far) { far = d; near = b }
    right = Math.max(right, b.right)
    end = Math.max(end, b.cell + b.width)
  }
  if (x >= right) return end + Math.floor((x - right) / cellW)
  return x < 0 ? 0 : near.cell
}

/** nvim's `mousescroll`: one wheel event moves this many lines */
export const WHEEL_LINES = 3

/** The wheel's travel, collected until it makes whole nvim events. */
export function wheelSteps(rest: number, delta: number, line: number): { steps: number; rest: number } {
  // a change of direction starts again
  const sum = (Math.sign(rest) === -Math.sign(delta) ? 0 : rest) + delta
  const step = line * WHEEL_LINES
  const steps = Math.trunc(sum / step)
  return { steps, rest: sum - steps * step }
}

export interface Size { w: number; h: number }
export interface Place { x: number; y: number; maxW: number; maxH: number }
export interface Around {
  cell: number
  line: number
  /** top left of the prompt's first cell */
  origin: { x: number; y: number }
  /** the composer's top edge and the header's bottom edge */
  composerTop: number
  top: number
  view: Size
}

const EDGE = 6
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))

/** A float's place in the window (D2): `on` is the float it is anchored to, already placed. */
export function placeFloat(anchor: NvimFloat['anchor'], size: Size, a: Around, on?: { x: number; y: number }): Place {
  const north = anchor.corner[0] === 'N', west = anchor.corner[1] === 'W'
  const maxW = a.view.w - 2 * EDGE
  const w = Math.min(size.w, maxW)
  const fit = (x: number, y: number, maxH: number): Place => {
    const h = Math.min(size.h, maxH)
    return { x: Math.round(clamp(x, EDGE, a.view.w - EDGE - w)), y: Math.round(clamp(y, EDGE, a.view.h - EDGE - h)), maxW, maxH }
  }
  const full = a.view.h - 2 * EDGE

  if (anchor.to === 'float' && on) {
    const x = on.x + anchor.cell * a.cell, y = on.y + anchor.row * a.line
    return fit(west ? x : x - w, north ? y : y - size.h, full)
  }
  if (anchor.to === 'editor') {
    if (anchor.lower) {
      // on top of the composer, in the space under the header
      const maxH = Math.max(a.line, a.composerTop - a.top - 2 * EDGE)
      const x = a.origin.x + anchor.cell * a.cell
      return fit(west ? x : x - w, a.composerTop - EDGE - Math.min(size.h, maxH), maxH)
    }
    const row = Math.max(0, north ? anchor.row : anchor.row - size.h / a.line)
    const y = a.top + EDGE + row * a.line
    return fit(a.view.w - EDGE - w, y, Math.max(a.line, a.view.h - y - EDGE))
  }
  const x = a.origin.x + anchor.cell * a.cell
  const y = a.origin.y + anchor.row * a.line
  // the space below and above, leaving the anchor's own row free when flipped (a float at the cursor keeps it in sight)
  const belowY = north ? y : y + a.line
  const aboveY = north ? y - a.line : y
  const below = a.view.h - EDGE - belowY, above = aboveY - a.top - EDGE
  let down = north
  if (size.h > (down ? below : above) && (down ? above : below) > (down ? below : above)) down = !down
  const maxH = Math.max(a.line, down ? below : above)
  return fit(west ? x : x - w, down ? belowY : aboveY - Math.min(size.h, maxH), maxH)
}
