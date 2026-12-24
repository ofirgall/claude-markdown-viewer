// One shape for a completion source (composer-sources D1, D5): state.ts keeps the current word, the highlight and the Esc rule,
// and asks the source of the word's kind for everything else, so a new source is a file of its own and not a branch in the state.
import type { CommandEntry, PathItem } from '../../../shared/controls-protocol'
import type { Edit } from './insert'
import type { Trigger } from './trigger'

export type Row = { kind: 'command'; c: CommandEntry } | { kind: 'file'; item: PathItem } | { kind: 'word'; word: string; marks: number[] }

/** what names a row across answers: the highlight follows it (D8) */
export const rowKey = (r: Row): string => (r.kind === 'command' ? r.c.name : r.kind === 'file' ? r.item.path : r.word)

export interface Source {
  kind: Trigger['kind']
  /** a passive list (D5) opens while the reader writes: nothing is highlighted at open, and only Tab enters it */
  passive: boolean
  /** the listbox's accessible name */
  label: string
  /** the composer got focus */
  focus?(): void
  /** the caret is in `w`: load or ask; may do nothing. `opening`: the word before was none, or another kind's. Not called while
   *  the reader has closed the list on `w` */
  query(w: Trigger, opening: boolean): void
  /** the rows for `w`; reactive: state.ts reads it in a memo */
  rows(w: Trigger): Row[]
  /** the list shows (files also with no row, to say so; the others need one) */
  open(w: Trigger): boolean
  /** the edit that choosing `row`, one of rows(w), makes */
  insert(text: string, w: Trigger, row: Row): Edit
  /** what the live region says of an open list with `n` rows */
  announce(n: number): string
  /** the text of an open list with no rows */
  empty?: string
  /** a note under the rows, if any; reactive */
  foot?(w: Trigger): string | undefined
  /** abort what is in flight (the list closed, or the caret left every word) */
  cancel(): void
  /** forget everything (the embed's unmount) */
  reset(): void
}
