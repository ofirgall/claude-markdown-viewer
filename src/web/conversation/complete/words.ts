// The match behind word completion (composer-sources D2; prompt-composer "Word completion", "Word ranking"). Pure. The catalogue
// is prepared once, when it arrives (lowered forms, part starts, the order among equals), so a keystroke is one pass of string
// checks over it: the design's budget is 4 ms for 5,000 words.

export const WORD_ROWS = 10

export interface Prepared {
  word: string
  lower: string
  /** where a part starts, after the first: after a separator, or at an inner capital */
  parts: number[]
}

export interface WordMatch {
  word: string
  /** indices into `word` that the typed text matched */
  marks: number[]
}

const SEP = /[_$./-]/
const CAPITAL = /\p{Lu}/u

/** The catalogue in the order equals are offered in: shorter first, then alphabetical. */
export function prepare(words: readonly string[]): Prepared[] {
  const alphabet = new Intl.Collator()
  return words.map(word => {
    const parts: number[] = []
    for (let i = 1; i < word.length; i++) if (!SEP.test(word[i]!) && (SEP.test(word[i - 1]!) || CAPITAL.test(word[i]!))) parts.push(i)
    return { word, lower: word.toLowerCase(), parts }
  }).sort((a, b) => a.word.length - b.word.length || alphabet.compare(a.word, b.word))
}

const run = (at: number, n: number): number[] => Array.from({ length: n }, (_, i) => at + i)

/** Where `q`'s characters are in `s`, in order, the first of them at the start; null when they are not. */
function scattered(s: string, q: string): number[] | null {
  if (s[0] !== q[0]) return null
  const at = [0]
  for (let i = 1, from = 1; i < q.length; i++, from++) {
    from = s.indexOf(q[i]!, from)
    if (from < 0) return null
    at.push(from)
  }
  return at
}

/**
 * At most `max` words for `typed`, ignoring case, `typed` itself left out. Four tiers: the word starts with it; one of its parts
 * does; it contains it; it holds its characters in order from the same first character. Inside a tier, the catalogue's order.
 */
export function matchWords(list: readonly Prepared[], typed: string, max = WORD_ROWS): WordMatch[] {
  const q = typed.toLowerCase()
  if (!q) return []
  const tiers: WordMatch[][] = [[], [], [], []]
  const [starts, part, holds, spread] = tiers as [WordMatch[], WordMatch[], WordMatch[], WordMatch[]]
  for (const c of list) {
    if (c.word === typed || c.lower.length < q.length) continue
    if (c.lower.startsWith(q)) {
      starts.push({ word: c.word, marks: run(0, q.length) })
      if (starts.length === max) break // nothing later can come before these
      continue
    }
    if (part.length === max) continue // only an earlier tier can still change the answer
    const p = c.parts.find(i => c.lower.startsWith(q, i))
    if (p !== undefined) { part.push({ word: c.word, marks: run(p, q.length) }); continue }
    if (holds.length === max) continue
    const at = c.lower.indexOf(q)
    if (at >= 0) { holds.push({ word: c.word, marks: run(at, q.length) }); continue }
    if (spread.length === max) continue
    const marks = scattered(c.lower, q)
    if (marks) spread.push({ word: c.word, marks })
  }
  return tiers.flat().slice(0, max)
}
