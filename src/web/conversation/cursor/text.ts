// The one function that decides what copied text is (D6): `y`, the browser's copy, labels and note quotes all read through it.
// Rows of code, diff and tables join with a newline, list items with one newline, blocks of prose with a blank line.
import type { Line, Pos, TextView } from './buffer'

function separator(a: Line, b: Line): string {
  if (a.kind !== b.kind) return '\n\n'
  if (a.kind === 'diff' || a.kind === 'call') return '\n'
  return a.kind !== 'prose' && a.block === b.block ? '\n' : '\n\n'
}

/** The text from `from` up to, not including, `to`. */
export function textOf(view: TextView, from: Pos, to: Pos): string {
  let out = ''
  for (let i = from.line; i <= to.line && i < view.count; i++) {
    const t = view.text(i)
    if (i > from.line) out += separator(view.line(i - 1), view.line(i))
    out += t.slice(i === from.line ? from.col : 0, i === to.line ? to.col : t.length)
  }
  return out
}

/** The text of a DOM range (a mouse selection), read the same way; '' when it holds none. */
export function rangeText(view: TextView, range: Range): string {
  const from = view.posOf(range.startContainer, range.startOffset, 'start')
  const to = view.posOf(range.endContainer, range.endOffset, 'end')
  if (!from || !to || from.line > to.line || (from.line === to.line && from.col >= to.col)) return ''
  return textOf(view, from, to)
}
