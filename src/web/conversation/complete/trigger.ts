// When the composer's autocomplete opens, and on what (composer-controls U10, U11). Pure: (text, caret) → the word being completed.
//
// - command: the text starts with `/` and the caret is inside that first word (`^/[^\s]*$` up to the caret). This is the only
//   place where a sent text runs as a command (D6), so a `/` later in the text never opens the list.
// - file: the caret is in a word that starts with `@`, at the start of the text or after whitespace (so `me@example` is not a
//   mention), or inside an open `@"…` (a quoted path, which may hold spaces).
// - skill (composer-sources D1): the caret is in a word that starts with `/` after whitespace, is not the text's first word and
//   holds no second `/` (so `/usr/lo` is a path, not a skill).
// - word (composer-sources D1): none of the above, and the caret ends a run of identifier characters of at least three, with
//   the word not going on after it.

export interface Trigger {
  kind: 'command' | 'file' | 'skill' | 'word'
  /** what is typed after the `/` or `@` (or `@"`), up to the caret */
  query: string
  /** the word to replace: [from, to) — from the `/` or `@` to the end of the word (or past a closing quote) */
  from: number
  to: number
  /** the mention is in the `@"…"` form */
  quoted?: boolean
}

const WS = /\s/
/** a word is `[\p{L}\p{N}_$][\p{L}\p{N}_$./-]*` (D1): the characters it starts with, and those it only goes on with */
const HEAD = /[\p{L}\p{N}_$]/u
const JOIN = /[./-]/
export const WORD_TRIGGER_MIN = 3

export function trigger(text: string, caret: number): Trigger | null {
  if (caret < 0 || caret > text.length) return null
  // a command: the first word, while the caret is in it
  if (text.startsWith('/')) {
    const head = text.slice(0, caret)
    if (/^\/\S*$/.test(head)) {
      let to = caret
      while (to < text.length && !WS.test(text[to]!)) to++
      return { kind: 'command', query: head.slice(1), from: 0, to }
    }
  }
  // an open quoted mention: the last `@"` before the caret that starts a word, with no closing quote and no line break before the caret
  const line = text.lastIndexOf('\n', caret - 1) + 1
  for (let i = text.lastIndexOf('@"', caret - 2); i >= line; i = text.lastIndexOf('@"', i - 1)) {
    if (i > 0 && !WS.test(text[i - 1]!)) continue
    const inner = text.slice(i + 2, caret)
    if (inner.includes('"')) break
    const close = text.indexOf('"', caret)
    const nl = text.indexOf('\n', caret)
    const to = close >= 0 && (nl < 0 || close < nl) ? close + 1 : caret
    return { kind: 'file', query: inner, from: i, to, quoted: true }
  }
  // a plain mention: the word around the caret starts with `@`
  let from = caret
  while (from > 0 && !WS.test(text[from - 1]!)) from--
  if (text[from] !== '@' || from === caret) return null
  const query = text.slice(from + 1, caret)
  if (query.startsWith('"')) return null // `@"` handled above; a closed `@"…"` before the caret is not open
  let to = caret
  while (to < text.length && !WS.test(text[to]!)) to++
  return { kind: 'file', query, from, to }
}

/**
 * Every kind, in D1's order: what trigger() finds (leading command, open quoted mention, mention), then skill, then word. The
 * composer asks this; trigger() alone says whether the caret is in a command or a mention.
 */
export function completionAt(text: string, caret: number): Trigger | null {
  const named = trigger(text, caret)
  if (named || caret < 0 || caret > text.length) return named
  let from = caret
  while (from > 0 && !WS.test(text[from - 1]!)) from--
  if (from < caret && text[from] === '@') return null // a mention's word is never a plain one
  if (from < caret && text[from] === '/') {
    let to = caret
    while (to < text.length && !WS.test(text[to]!)) to++
    // not the text's first word (the command's place, also behind blank lines), and no second `/`: a path is not a skill
    if (/\S/.test(text.slice(0, from)) && !text.slice(from + 1, to).includes('/')) return { kind: 'skill', query: text.slice(from + 1, caret), from, to }
  }
  return word(text, caret)
}

/** The character that ends at `i` (a whole code point), or ''. */
function before(text: string, i: number): string {
  if (i <= 0) return ''
  const low = text.charCodeAt(i - 1)
  if (low >= 0xdc00 && low <= 0xdfff && i >= 2) return String.fromCodePoint(text.codePointAt(i - 2)!)
  return text[i - 1]!
}
const charAt = (text: string, i: number): string => (i < text.length ? String.fromCodePoint(text.codePointAt(i)!) : '')

/** The word that ends at the caret (D1). Walked back from the caret, one character at a time: linear in the word, not the text. */
function word(text: string, caret: number): Trigger | null {
  // the word goes on after the caret: a word character, or separators that lead to one (`src|/web`; but `que|.` ends a sentence)
  let next = caret
  while (next < text.length && JOIN.test(text[next]!)) next++
  if (HEAD.test(charAt(text, next))) return null
  let from = caret
  let first = caret // the first character a word may start with, so `./src` gives `src`
  for (let c = before(text, from); c && (HEAD.test(c) || JOIN.test(c)); c = before(text, from)) {
    from -= c.length
    if (HEAD.test(c)) first = from
  }
  const query = text.slice(first, caret)
  return [...query].length < WORD_TRIGGER_MIN ? null : { kind: 'word', query, from: first, to: caret }
}

/** Two triggers are the same word (the list closed with Esc stays closed while the reader types in it). */
export const sameWord = (a: Trigger | null, b: Trigger | null): boolean => !!a && !!b && a.kind === b.kind && a.from === b.from
