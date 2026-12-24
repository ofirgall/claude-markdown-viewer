// A position that survives the DOM being replaced (D8), for the cursor, the selection's anchor and the notes (D11): the container's
// key, the text line in it, the column, and the text around it. Pure over a list of lines.
import type { Pos } from './buffer'

export interface Durable {
  /** turn number, file path or document */
  container: string
  /** the text line, counted from the container's first */
  line: number
  col: number
  /** up to 32 characters before and after the position, lines joined with '\n' */
  before: string
  after: string
}

export interface Anchored {
  count: number
  text(i: number): string
  container(i: number): string
}

export interface Found {
  pos: Pos
  /** false: the text is gone, `pos` is the nearest line (a selection then ends) */
  exact: boolean
}

export const CONTEXT = 32
/** one side of the context alone is trusted only when it says enough */
const ENOUGH = 8

/** the container's lines as one string, and where each starts */
function join(view: Anchored, key: string) {
  const starts: number[] = []
  let first = -1, text = ''
  for (let i = 0; i < view.count; i++) {
    if (view.container(i) !== key) { if (first >= 0) break; continue }
    if (first < 0) first = i
    else text += '\n'
    starts.push(text.length)
    text += view.text(i)
  }
  return { first, starts, text }
}

export function capture(view: Anchored, p: Pos): Durable {
  const container = view.container(p.line)
  const { first, starts, text } = join(view, container)
  const at = starts[p.line - first]! + p.col
  return { container, line: p.line - first, col: p.col, before: text.slice(Math.max(0, at - CONTEXT), at), after: text.slice(at, at + CONTEXT) }
}

/** Where `d` is now, or null when its container is not there (not mounted, or gone). */
export function locate(view: Anchored, d: Durable): Found | null {
  const { first, starts, text } = join(view, d.container)
  if (first < 0) return null
  const place = (at: number): Pos => {
    let i = starts.length - 1
    while (i > 0 && starts[i]! > at) i--
    return { line: first + i, col: at - starts[i]! }
  }
  /** the nearest to where it was of the places where `needle` puts the position `shift` chars into it */
  const nearest = (needle: string, shift: number): Pos | null => {
    let best: Pos | null = null, score = Infinity
    for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i + 1)) {
      const p = place(i + shift)
      const s = Math.abs(p.line - first - d.line) * 1e6 + Math.abs(p.col - d.col)
      if (s < score) { best = p; score = s }
    }
    return best
  }
  const both = d.before + d.after
  const found = (both ? nearest(both, d.before.length) : null)
    // the text on one side changed: hold on to the other, the following first (it starts at the character itself)
    ?? (d.after.length >= ENOUGH ? nearest(d.after, 0) : null)
    ?? (d.before.length >= ENOUGH ? nearest(d.before, d.before.length) : null)
  if (found) return { pos: found, exact: true }
  const line = first + Math.min(d.line, starts.length - 1)
  return { pos: { line, col: Math.max(0, Math.min(d.col, view.text(line).length - 1)) }, exact: false }
}
