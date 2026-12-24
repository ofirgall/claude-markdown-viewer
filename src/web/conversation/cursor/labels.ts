// The letters on the things in view (cursor-copy-annotate D9). Pure: how many things there are goes in, their labels and
// what a key does to them come out; finding the things and drawing are elsewhere.

/** `page`: any letter. `cursor`: after `y` in cursor mode, where a label must not start with a key that can follow `y`. */
export type Alphabet = 'page' | 'cursor'

/** home row first */
const LETTERS = 'asdfghjklqwertyuiopzxcvbnm'
/** the letters that cannot follow `y` (no motion, object or `yy`), home row first */
const FIRST: Record<Alphabet, string> = { page: LETTERS, cursor: 'sdcmopqruvxz' }

/** How many things can have a label at once: 676 on the page, 312 in cursor mode. */
export const capacity = (a: Alphabet): number => FIRST[a].length * LETTERS.length

/**
 * A label for each of `count` things, given in reading order. No label is the start of another: all are one letter when
 * they fit, else all two. With more things than labels the least important get `null`: `rank` lists the indices most
 * important first (nearest the centre of the view), and without it the first ones in reading order keep theirs.
 */
export function assignLabels(count: number, alphabet: Alphabet, rank?: readonly number[]): (string | null)[] {
  const first = FIRST[alphabet]
  const room = Math.min(count, capacity(alphabet))
  let keep: Set<number> | undefined
  if (count > room && rank) keep = new Set(rank.slice(0, room))
  const two = room > first.length
  const out: (string | null)[] = []
  let n = 0
  for (let i = 0; i < count; i++) {
    if (keep ? !keep.has(i) : n >= room) { out.push(null); continue }
    out.push(two ? first[Math.floor(n / LETTERS.length)]! + LETTERS[n % LETTERS.length]! : first[n]!)
    n++
  }
  return out
}

export interface Narrowed {
  /** the labels that still show, each with the letters left to type */
  shown: { index: number; rest: string }[]
  /** the thing whose whole label has been typed */
  match?: number
}

export function narrow(labels: readonly (string | null)[], typed: string): Narrowed {
  const out: Narrowed = { shown: [] }
  labels.forEach((l, index) => {
    if (l === null || !l.startsWith(typed)) return
    out.shown.push({ index, rest: l.slice(typed.length) })
    if (l === typed) out.match = index
  })
  return out
}

/**
 * What has been typed after `key` (a `KeyboardEvent.key`): a letter some shown label goes on with is added, `Backspace`
 * takes one back. `null`: the key is no label, so the labels are to go.
 */
export function typeKey(labels: readonly (string | null)[], typed: string, key: string): string | null {
  if (key === 'Backspace') return typed.slice(0, -1)
  if (key.length !== 1) return null
  const next = typed + key.toLowerCase()
  return labels.some(l => l?.startsWith(next)) ? next : null
}
