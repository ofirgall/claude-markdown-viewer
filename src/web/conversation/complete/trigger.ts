// When the composer's autocomplete opens, and on what (composer-controls U10, U11). Pure: (text, caret) → the word being completed.
//
// - command: the text starts with `/` and the caret is inside that first word (`^/[^\s]*$` up to the caret). This is the only
//   place where a sent text runs as a command (D6), so a `/` later in the text never opens the list.
// - file: the caret is in a word that starts with `@`, at the start of the text or after whitespace (so `me@example` is not a
//   mention), or inside an open `@"…` (a quoted path, which may hold spaces).

export interface Trigger {
  kind: 'command' | 'file'
  /** what is typed after the `/` or `@` (or `@"`), up to the caret */
  query: string
  /** the word to replace: [from, to) — from the `/` or `@` to the end of the word (or past a closing quote) */
  from: number
  to: number
  /** the mention is in the `@"…"` form */
  quoted?: boolean
}

const WS = /\s/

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

/** Two triggers are the same word (the list closed with Esc stays closed while the reader types in it). */
export const sameWord = (a: Trigger | null, b: Trigger | null): boolean => !!a && !!b && a.kind === b.kind && a.from === b.from
