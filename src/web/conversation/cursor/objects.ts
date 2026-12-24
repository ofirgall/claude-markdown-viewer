// Vim's text objects as pure functions (D4): words, sentences and quotes within a line, paragraphs over lines, brackets within a
// container. `i` leaves the delimiters out, `a` takes them in.
import type { Lines, Pos } from './buffer'
import { charClass, comparePos, groupBounds, matchBracket, next, nextCol, prev, prevCol, wholeLines, type Span } from './motions'

export type ObjectName = 'w' | 'W' | 's' | 'p' | '"' | "'" | '`' | '(' | '[' | '{' | '<'
export interface ObjectSpec { object: ObjectName; around: boolean; count?: number }

interface Run { a: number; b: number; blank: boolean }
/** a line cut into words, punctuation runs and blanks */
function runs(l: Lines, line: number, big: boolean): Run[] {
  const t = l.text(line), out: Run[] = []
  let last = -1
  for (let col = 0; col < t.length; col = nextCol(t, col)) {
    const c = charClass(l, { line, col }, big)
    if (c === last) out[out.length - 1]!.b = nextCol(t, col)
    else out.push({ a: col, b: nextCol(t, col), blank: c === 0 })
    last = c
  }
  return out
}

const inLine = (line: number, a: number, b: number): Span => ({ from: { line, col: a }, to: { line, col: b }, linewise: false })

/** words and sentences are both a line cut into pieces and blanks */
function piece(rs: Run[], p: Pos, around: boolean, count: number, sel: Span | null): Span | null {
  let i = rs.findIndex(r => p.col < r.b)
  if (i < 0) return null
  let start = i
  if (sel) {
    // a repeated object in visual mode takes the next piece
    i = rs.findIndex(r => sel.to.col < r.b)
    if (i < 0) return null
    start = i
  }
  let end = start
  if (!around) end = Math.min(rs.length - 1, start + count - 1)
  else if (rs[start]!.blank) {
    // blanks and the word after them
    for (let n = 0; n < count && end < rs.length - 1; n++) end = Math.min(rs.length - 1, end + (n ? 2 : 1))
  } else {
    for (let n = 0; n < count; n++) {
      if (n && end < rs.length - 1) end++
      if (rs[end + 1]?.blank) end++
      else if (!n && count === 1 && rs[start - 1]?.blank && !sel) start--
    }
  }
  return inLine(p.line, sel ? sel.from.col : rs[start]!.a, rs[end]!.b)
}

function sentences(t: string): Run[] {
  const out: Run[] = []
  const re = /[.!?]+[)\]"']*(?=\s|$)/g
  let a = 0
  const push = (b: number) => {
    const lead = a + (/^\s*/.exec(t.slice(a, b))![0].length)
    if (lead > a) out.push({ a, b: lead, blank: true })
    if (b > lead) out.push({ a: lead, b, blank: false })
    a = b
  }
  for (let m = re.exec(t); m; m = re.exec(t)) push(m.index + m[0].length)
  if (a < t.length) push(t.length)
  return out
}

/** the lines of the paragraph (or the run of empty lines) holding line i */
function para(l: Lines, i: number): [number, number] {
  const empty = l.text(i) === ''
  const same = (j: number, edge: number) => (l.text(j) === '') === empty && !l.blankBetween(edge)
  let a = i, b = i
  while (a > 0 && same(a - 1, a)) a--
  while (b + 1 < l.count && same(b + 1, b + 1)) b++
  return [a, b]
}

function paragraph(l: Lines, p: Pos, around: boolean, count: number, sel: Span | null): Span | null {
  let [a, b] = para(l, p.line)
  if (sel) {
    if (sel.to.line + 1 >= l.count) return null
    a = sel.from.line
    b = para(l, sel.to.line + 1)[1]
  }
  // one `ap` is a paragraph and the empty lines after it (on empty lines: those and the paragraph after)
  const unit = () => { if (around && b + 1 < l.count && (l.text(b) === '' || l.text(b + 1) === '')) b = para(l, b + 1)[1] }
  unit()
  for (let n = 1; n < count && b + 1 < l.count; n++) { b = para(l, b + 1)[1]; unit() }
  // with no empty line after, `ap` takes the ones before
  if (around && !sel && l.text(p.line) !== '' && l.text(b) !== '' && a > 0 && l.text(a - 1) === '') a = para(l, a - 1)[0]
  return wholeLines(l, a, b)
}

function quoted(t: string, p: Pos, q: string, around: boolean, count: number, sel: Span | null): Span | null {
  const at: number[] = []
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\\') i++
    else if (t[i] === q) at.push(i)
  }
  let open: number | undefined, close: number | undefined
  const on = at.indexOf(p.col)
  if (on >= 0) {
    // on a quote: pairs count from the start of the line
    const first = on - (on % 2)
    open = at[first]; close = at[first + 1]
  } else {
    // vim: the quote before the cursor, else the first one after it
    open = at.findLast(i => i < p.col) ?? at.find(i => i > p.col)
    close = at.find(i => open !== undefined && i > open)
  }
  if (open === undefined || close === undefined) return null
  let a = open + 1, b = close
  const again = !!sel && sel.from.col <= a && sel.to.col >= b
  if (around || count > 1 || again) {
    a = open; b = close + 1
    if (around) {
      const trail = /^\s*/.exec(t.slice(b))![0].length
      if (trail) b += trail
      else a -= /\s*$/.exec(t.slice(0, a))![0].length
    }
  }
  return b > a ? inLine(p.line, a, b) : null
}

const PAIRS: Record<string, [string, string]> = { '(': ['(', ')'], '[': ['[', ']'], '{': ['{', '}'], '<': ['<', '>'] }

/** the `level`-th unclosed `open` at or before `p` */
function enclosing(l: Lines, p: Pos, open: string, close: string, level: number): Pos | null {
  const [first] = groupBounds(l, p.line)
  let depth = 0, left = level
  for (let q: Pos | null = p; q && q.line >= first; q = prev(l, q)) {
    const ch = l.text(q.line)[q.col]
    if (ch === close && comparePos(q, p) !== 0) depth++
    else if (ch === open) {
      if (depth) depth--
      else if (!--left) return q
    }
  }
  return null
}

function bracket(l: Lines, p: Pos, name: ObjectName, around: boolean, count: number, sel: Span | null): Span | null {
  const [open, close] = PAIRS[name]!
  for (let level = count; ; level++) {
    const a = enclosing(l, sel ? sel.from : p, open, close, level)
    if (!a) return null
    const b = matchBracket(l, a, open, close, 1)
    if (!b) return null
    let out: Span
    if (around) out = { from: a, to: { line: b.line, col: b.col + 1 }, linewise: false }
    else {
      let from = next(l, a)!, to = b, atStart = false, atEnd = false
      // brackets alone at the end and start of their lines: the lines between them
      if (nextCol(l.text(a.line), a.col) >= l.text(a.line).length && b.line > a.line) { from = { line: a.line + 1, col: 0 }; atStart = true }
      if (b.line > a.line && !l.text(b.line).slice(0, b.col).trim()) { to = { line: b.line - 1, col: l.text(b.line - 1).length }; atEnd = true }
      out = { from, to, linewise: atStart && atEnd && from.line <= to.line }
    }
    // a repeated object grows to the next pair out
    if (sel && !(comparePos(out.from, sel.from) <= 0 && comparePos(out.to, sel.to) >= 0 && (comparePos(out.from, sel.from) || comparePos(out.to, sel.to)))) continue
    return comparePos(out.from, out.to) < 0 ? out : null
  }
}

/**
 * The span of a text object at `p`, or null when there is none. `selection` is the visual selection when it is more than the
 * cursor's one character: the same object again then grows it.
 */
export function textObject(l: Lines, p: Pos, spec: ObjectSpec, selection?: Span): Span | null {
  if (!l.count) return null
  const { object, around } = spec
  const count = spec.count ?? 1
  let sel = selection ?? null
  if (sel && sel.from.line === sel.to.line && sel.to.col <= nextCol(l.text(sel.from.line), sel.from.col)) sel = null
  switch (object) {
    case 'w': case 'W': {
      // an empty line is a word
      if (l.text(p.line) === '') return inLine(p.line, 0, 0)
      return piece(runs(l, p.line, object === 'W'), sel ? sel.from : p, around, count, sel && sel.to.line === p.line ? sel : null)
    }
    case 's': return piece(sentences(l.text(p.line)), sel ? sel.from : p, around, count, sel && sel.to.line === p.line ? sel : null)
    case 'p': return paragraph(l, p, around, count, sel)
    case '"': case "'": case '`': return quoted(l.text(p.line), p, object, around, count, sel)
    default: return bracket(l, p, object, around, count, sel)
  }
}
