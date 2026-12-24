// Vim's motions as pure functions of (Lines, Pos, count) (D4). Rows on screen (j k 0 ^ $ H M L) need geometry and live in
// rows.ts, which uses `span` here to turn a target into what `y` copies.
import type { Lines, Pos } from './buffer'

export type CharMotion = 'f' | 'F' | 't' | 'T'
export type Motion = 'h' | 'l' | 'w' | 'b' | 'e' | 'ge' | 'W' | 'B' | 'E' | CharMotion | '%' | '{' | '}' | 'gg' | 'G'
export interface MotionSpec {
  motion: Motion
  /** undefined: none typed (`gg` and `G` differ) */
  count?: number
  /** the target of f F t T */
  char?: string
  /** `;` or `,`: a repeated `t` must not stick to the char it is already before */
  repeat?: boolean
}
export type MotionKind = 'exclusive' | 'inclusive' | 'linewise'
/** `from` up to, not including, `to` */
export interface Span { from: Pos; to: Pos; linewise: boolean }

// ---- graphemes: `col` counts UTF-16 units and moves by character as seen
let segmenter: Intl.Segmenter | undefined
const starts = new Map<string, number[]>()
/** the columns where a grapheme starts */
export function graphemes(text: string): number[] {
  let s = starts.get(text)
  if (!s) {
    segmenter ??= new Intl.Segmenter()
    s = []
    for (const g of segmenter.segment(text)) s.push(g.index)
    starts.set(text, s)
    if (starts.size > 500) starts.delete(starts.keys().next().value!)
  }
  return s
}
export const nextCol = (text: string, col: number): number => graphemes(text).find(c => c > col) ?? text.length
export const prevCol = (text: string, col: number): number => graphemes(text).findLast(c => c < col) ?? 0
export const lastCol = (text: string): number => graphemes(text).at(-1) ?? 0
/** the start of the grapheme holding `col`, on the line */
export const snapCol = (text: string, col: number): number => graphemes(text).findLast(c => c <= col) ?? 0

export const firstNonBlank = (text: string): number => { const i = text.search(/\S/); return i < 0 ? lastCol(text) : i }

export const comparePos = (a: Pos, b: Pos): number => a.line - b.line || a.col - b.col

// ---- walking: every grapheme is a position, and so is an empty line
export function next(l: Lines, p: Pos): Pos | null {
  const t = l.text(p.line), c = nextCol(t, p.col)
  if (c < t.length) return { line: p.line, col: c }
  return p.line + 1 < l.count ? { line: p.line + 1, col: 0 } : null
}
export function prev(l: Lines, p: Pos): Pos | null {
  if (p.col > 0) return { line: p.line, col: prevCol(l.text(p.line), p.col) }
  return p.line > 0 ? { line: p.line - 1, col: lastCol(l.text(p.line - 1)) } : null
}

/** 0 blank, 1 punctuation, 2 word, 3 emoji; a WORD is anything not blank */
export function charClass(l: Lines, p: Pos, big = false): number {
  const t = l.text(p.line)
  const cp = t.codePointAt(p.col)
  if (cp === undefined) return 0
  const ch = String.fromCodePoint(cp)
  if (/\s/.test(ch)) return 0
  if (big) return 1
  if (/[\p{L}\p{N}\p{M}_]/u.test(ch)) return 2
  return /\p{Extended_Pictographic}/u.test(ch) ? 3 : 1
}

const isEmpty = (l: Lines, p: Pos) => l.text(p.line) === ''

/** the last position of the run of one class that `p` is in, going `step` */
function runEnd(l: Lines, p: Pos, big: boolean, step: typeof next): Pos {
  const cls = charClass(l, p, big)
  let q = p
  for (let n = step(l, q); n && n.line === p.line && charClass(l, n, big) === cls; n = step(l, q)) q = n
  return q
}

/** the start of the next word (an empty line is one); null when there is none */
function wordForward(l: Lines, p: Pos, big: boolean): Pos | null {
  let q = next(l, charClass(l, p, big) ? runEnd(l, p, big, next) : p)
  while (q && !isEmpty(l, q) && !charClass(l, q, big)) q = next(l, q)
  return q
}
function wordEnd(l: Lines, p: Pos, big: boolean): Pos | null {
  let q = next(l, p)
  while (q && !charClass(l, q, big)) q = next(l, q)
  return q && runEnd(l, q, big, next)
}
function wordBack(l: Lines, p: Pos, big: boolean): Pos | null {
  let q = prev(l, p)
  while (q && !isEmpty(l, q) && !charClass(l, q, big)) q = prev(l, q)
  if (!q) return comparePos(p, { line: 0, col: 0 }) > 0 ? { line: 0, col: 0 } : null
  return charClass(l, q, big) ? runEnd(l, q, big, prev) : q
}
function wordEndBack(l: Lines, p: Pos, big: boolean): Pos | null {
  let q = prev(l, charClass(l, p, big) ? runEnd(l, p, big, prev) : p)
  while (q && !isEmpty(l, q) && !charClass(l, q, big)) q = prev(l, q)
  return q
}

function find(l: Lines, p: Pos, m: CharMotion, char: string, count: number, repeat: boolean): Pos | null {
  const t = l.text(p.line)
  const forward = m === 'f' || m === 't', till = m === 't' || m === 'T'
  const cols = forward ? graphemes(t).filter(c => c > p.col) : graphemes(t).filter(c => c < p.col).reverse()
  if (till && repeat) cols.shift()
  let n = count
  for (const c of cols) {
    if (!t.startsWith(char, c) || --n) continue
    const col = !till ? c : forward ? prevCol(t, c) : nextCol(t, c)
    return { line: p.line, col }
  }
  return null
}

const OPEN = '([{', CLOSE = ')]}'

/** the lines of the container line `i` is in */
export function groupBounds(l: Lines, i: number): [number, number] {
  const g = l.group(i)
  let a = i, b = i
  while (a > 0 && l.group(a - 1) === g) a--
  while (b + 1 < l.count && l.group(b + 1) === g) b++
  return [a, b]
}

/** the partner of the bracket at `from`, searched in direction `dir` within its container */
export function matchBracket(l: Lines, from: Pos, open: string, close: string, dir: 1 | -1): Pos | null {
  const [a, b] = groupBounds(l, from.line)
  const mine = dir === 1 ? open : close, other = dir === 1 ? close : open
  let depth = 0
  for (let q: Pos | null = from; q && q.line >= a && q.line <= b; q = dir === 1 ? next(l, q) : prev(l, q)) {
    const ch = l.text(q.line)[q.col]
    if (ch === mine) depth++
    else if (ch === other && --depth === 0) return q
  }
  return null
}

function percent(l: Lines, p: Pos): Pos | null {
  const t = l.text(p.line)
  for (let col = p.col; col < t.length; col++) {
    const o = OPEN.indexOf(t[col]!), c = CLOSE.indexOf(t[col]!)
    if (o >= 0) return matchBracket(l, { line: p.line, col }, OPEN[o]!, CLOSE[o]!, 1)
    if (c >= 0) return matchBracket(l, { line: p.line, col }, OPEN[c]!, CLOSE[c]!, -1)
  }
  return null
}

const fileEnd = (l: Lines): Pos => ({ line: l.count - 1, col: lastCol(l.text(l.count - 1)) })

/** `}`: the next empty line or the start of the next block */
function paragraphForward(l: Lines, p: Pos): Pos {
  let i = p.line
  while (i < l.count - 1 && l.text(i) === '') i++
  while (++i < l.count) if (l.text(i) === '' || l.blankBetween(i)) return { line: i, col: 0 }
  return fileEnd(l)
}
/** `{`: the empty line above, or the start of this block (of the one before when already there) */
function paragraphBack(l: Lines, p: Pos): Pos {
  let i = p.line
  while (i > 0 && l.text(i) === '') i--
  for (; i > 0; i--) {
    if (i < p.line && l.text(i) === '') break
    if (l.blankBetween(i) && (i < p.line || p.col > 0)) break
  }
  return { line: Math.max(0, i), col: 0 }
}

/** Where the motion takes `p`, or null when it goes nowhere (the cursor stays). */
export function motion(l: Lines, p: Pos, spec: MotionSpec): Pos | null {
  if (!l.count) return null
  const count = spec.count ?? 1
  const m = spec.motion
  if (m === 'gg' || m === 'G') {
    const line = spec.count !== undefined ? Math.min(spec.count, l.count) - 1 : m === 'gg' ? 0 : l.count - 1
    return { line, col: firstNonBlank(l.text(line)) }
  }
  if (m === 'f' || m === 'F' || m === 't' || m === 'T') return find(l, p, m, spec.char ?? '', count, !!spec.repeat)
  if (m === '%') return percent(l, p)
  const step = (q: Pos): Pos | null => {
    const t = l.text(q.line)
    switch (m) {
      case 'h': return q.col > 0 ? { line: q.line, col: prevCol(t, q.col) } : null
      case 'l': return nextCol(t, q.col) < t.length ? { line: q.line, col: nextCol(t, q.col) } : null
      // past the last word, `w` still goes to the last character
      case 'w': case 'W': { const r = wordForward(l, q, m === 'W') ?? fileEnd(l); return comparePos(r, q) > 0 ? r : null }
      case 'b': case 'B': return wordBack(l, q, m === 'B')
      case 'e': case 'E': return wordEnd(l, q, m === 'E')
      case 'ge': return wordEndBack(l, q, false)
      case '{': { const r = paragraphBack(l, q); return comparePos(r, q) < 0 ? r : null }
      case '}': { const r = paragraphForward(l, q); return comparePos(r, q) > 0 ? r : null }
    }
  }
  let q = p
  for (let i = 0; i < count; i++) {
    const r = step(q)
    if (!r) break
    q = r
  }
  return q === p ? null : q
}

export function motionKind(spec: MotionSpec): MotionKind {
  if (spec.motion === 'gg' || spec.motion === 'G') return 'linewise'
  return ['e', 'E', 'ge', 'f', 't', '%'].includes(spec.motion) ? 'inclusive' : 'exclusive'
}

export function wholeLines(l: Lines, a: number, b: number): Span {
  const [from, to] = a <= b ? [a, b] : [b, a]
  return { from: { line: from, col: 0 }, to: { line: to, col: l.text(to).length }, linewise: true }
}

/** What an operator takes when its motion goes from `a` to `b`. */
export function span(l: Lines, a: Pos, b: Pos, kind: MotionKind): Span {
  if (kind === 'linewise') return wholeLines(l, a.line, b.line)
  const [from, to] = comparePos(a, b) <= 0 ? [a, b] : [b, a]
  if (kind === 'inclusive') return { from, to: { line: to.line, col: nextCol(l.text(to.line), to.col) }, linewise: false }
  // vim: an exclusive motion that ends at the start of a later line stops at the end of the line before, and takes whole lines when
  // it also started in the indent
  if (to.col === 0 && to.line > from.line) {
    const line = to.line - 1
    if (from.col <= firstNonBlank(l.text(from.line))) return wholeLines(l, from.line, line)
    return { from, to: { line, col: l.text(line).length }, linewise: false }
  }
  return { from, to, linewise: false }
}

/** `y{motion}`: what it copies, or null when the motion goes nowhere. */
export function motionSpan(l: Lines, p: Pos, spec: MotionSpec): Span | null {
  if (!l.count) return null
  const m = spec.motion, count = spec.count ?? 1
  if (m === 'w' || m === 'W') {
    // the last word moved over, at the end of its line, does not take the line break
    let q = p
    for (let i = 1; i < count; i++) q = wordForward(l, q, m === 'W') ?? q
    const r = wordForward(l, q, m === 'W')
    if (r && r.line === q.line) return { from: p, to: r, linewise: false }
    return { from: p, to: { line: q.line, col: l.text(q.line).length }, linewise: false }
  }
  if (m === 'l') {
    let col = p.col
    for (let i = 0; i < count; i++) col = nextCol(l.text(p.line), col)
    return col > p.col ? { from: p, to: { line: p.line, col }, linewise: false } : null
  }
  const target = motion(l, p, spec)
  if (!target) return null
  // `}` with nothing after it takes the last character too
  if (m === '}' && !(target.col === 0 && (l.text(target.line) === '' || l.blankBetween(target.line)))) return span(l, p, target, 'inclusive')
  return span(l, p, target, motionKind(spec))
}

/** The span of a visual selection: both ends included, whole lines for `V`. */
export function selectionSpan(l: Lines, anchor: Pos, cursor: Pos, kind: 'char' | 'line'): Span {
  return span(l, anchor, cursor, kind === 'line' ? 'linewise' : 'inclusive')
}
