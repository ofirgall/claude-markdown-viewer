// The composer's autocomplete (composer-controls U9–U12): which word is being completed, the rows, the highlight, the word the
// reader closed with Esc, and choosing a row. What differs by kind is in the word's source (composer-sources D1: source.ts).
// Module-level signals, as draft.ts and controls/state.ts; the composer feeds it the text and the caret, and resetComplete()
// (called by resetControls) aborts what is in flight.
import { batch, createComputed, createMemo, createRoot, createSignal, untrack } from 'solid-js'
import type { CommandEntry } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'
import { canControl, onResetControls } from '../controls/state'
import { createCommandSource } from './command-source'
import { commandName, createCatalog, type Catalog } from './commands'
import { createFileSource } from './file-source'
import type { Edit } from './insert'
import { listKey, type ListKey } from './list-keys'
import { rowKey, type Row, type Source } from './source'
import { createSkillSource } from './skill-source'
import { createWordSource } from './word-source'
import { completionAt, sameWord, type Trigger } from './trigger'

export type { Row, Source }

let transport: Transport | undefined
const catalog: Catalog = createCatalog(() => transport)
const words = createWordSource(() => transport)
/** the source of each kind of word */
const sources: Record<Trigger['kind'], Source> = {
  command: createCommandSource(catalog),
  file: createFileSource(() => transport),
  skill: createSkillSource(catalog),
  word: words,
}
/** Put `s` in place of its kind's source (a test's fake; before the word it should serve). Returns what puts the old one back. */
export function registerSource(s: Source): () => void {
  const before = sources[s.kind]
  sources[s.kind] = s
  return () => { sources[s.kind] = before }
}
const sourceOf = (w: Trigger | null): Source | undefined => (w ? sources[w.kind] : undefined)
const cancelAll = (): void => { for (const s of Object.values(sources)) s.cancel() }

/** at most this many words as chips on the phone */
const CHIPS = 8

const [word, setWord] = createSignal<Trigger | null>(null)
/** the word the reader closed the list on (Esc): it stays closed while the caret is in that word */
const [closed, setClosed] = createSignal<Trigger | null>(null)
/** the highlighted row's index; -1: none, as a passive list opens (composer-sources D5) */
const [highlight, setHighlight] = createSignal(0)
export { highlight }
/** the reader put the highlight where it is (a key, the pointer); until then it marks the best match, whichever row that is */
let moved = false
/** The pointer is on row `i`. */
export function pointAt(i: number): void { moved = true; setHighlight(i) }

/** `phone`: the page's layout now */
let phone: () => boolean = () => false
export function initComplete(t: Transport, isPhone: () => boolean = () => false): void { transport = t; phone = isPhone }
/** The composer got focus: a source may load what it matches in the page (the words, D2). */
export function focusComplete(): void { if (enabled()) for (const s of Object.values(sources)) s.focus?.() }
/** A turn changed: the words may have. */
export const turnChanged = (): void => words.changed()

/** completion is offered only while the session's controls are available (spec: Controls are hidden when unavailable) */
const enabled = (): boolean => canControl()

const { rows, open } = createRoot(() => {
  const rows = createMemo((): Row[] => {
    const w = word()
    const list = w && enabled() ? sourceOf(w)?.rows(w) ?? [] : []
    // the phone's chips hold fewer words than the list (composer-sources D6): Tab and the announcement count what is shown
    return w?.kind === 'word' && phone() ? list.slice(0, CHIPS) : list
  })
  const open = createMemo((): boolean => {
    const w = word()
    if (!w || !enabled() || sameWord(w, closed())) return false
    return !!sourceOf(w)?.open(w)
  })
  // newer rows for the same word (a late answer, a fresh catalogue): a row the reader moved to keeps the highlight if it is still
  // listed (D8), so Enter chooses what they marked. Typing starts over in update()
  createComputed((was: { w: Trigger | null; rows: Row[] }) => {
    const list = rows()
    const w = word()
    untrack(() => {
      const i = highlight()
      const marked = i >= 0 ? was.rows[i] : undefined
      if (!moved || !marked || !w || !was.w || !sameWord(w, was.w) || w.query !== was.w.query) return
      const at = list.findIndex(r => rowKey(r) === rowKey(marked))
      if (at < 0) moved = false
      if (at !== i) setHighlight(at >= 0 ? at : listPassive() ? -1 : 0)
    })
    return { w, rows: list }
  }, { w: null, rows: [] })
  return { rows, open }
})
export { rows }
/** the list shows */
export const listOpen = open
export const listKind = (): Trigger['kind'] | null => word()?.kind ?? null
export function listPassive(): boolean { return !!sourceOf(word())?.passive }
export const listLabel = (): string | undefined => sourceOf(word())?.label
/** what an open list with no rows says */
export const emptyText = (): string | undefined => sourceOf(word())?.empty
export const footNote = (): string | undefined => { const w = word(); return w ? sourceOf(w)?.foot?.(w) : undefined }
export const fileQuery = (): string => (word()?.kind === 'file' ? word()!.query : '')
/** a row is highlighted: always so in a list that is not passive, once it has rows */
const highlighted = (): boolean => highlight() >= 0 && highlight() < rows().length
/** The row the field names as its active descendant; undefined with no list, or a passive one with nothing highlighted. */
export const activeRow = (): number | undefined => (open() && (!listPassive() || highlighted()) ? highlight() : undefined)
/** A passive list that was not entered leaves ↑/↓ to the caret, so the caret's new place has to be read (Composer's key up). */
export const arrowsMoveCaret = (): boolean => listPassive() && !highlighted()

/** Called with the field's text and caret after every input, caret move and focus; `null` caret: the field lost focus. */
export function update(text: string, caret: number | null): void {
  const at = caret === null || !enabled() ? null : completionAt(text, caret)
  const source = sourceOf(at)
  const w = source ? at : null
  const prev = word()
  if (!w || !source) { batch(() => { setWord(null); setClosed(null) }); cancelAll(); return }
  batch(() => {
    if (!sameWord(w, closed())) setClosed(null)
    // a passive list also starts over in another word with the same letters: Enter must not choose there unasked
    if (!prev || prev.kind !== w.kind || prev.query !== w.query || (source.passive && prev.from !== w.from)) { moved = false; setHighlight(source.passive ? -1 : 0) }
    setWord(w)
  })
  if (!sameWord(w, closed())) source.query(w, !prev || prev.kind !== w.kind)
}

/** The command hint (U10): the command a `/name …` text names, and whether this session has it (null: not a command text, or no catalogue yet). */
export function commandHint(text: string): { name: string; entry?: CommandEntry } | null {
  if (!enabled()) return null
  const name = commandName(text)
  if (!name) {
    if (text.startsWith('/') && !/^\/\s/.test(text) && text.length > 1) { void catalog.ensure(); return catalog.loaded() ? { name: text.slice(1).split(/\s/)[0]! } : null }
    return null
  }
  void catalog.ensure()
  const entry = catalog.find(name)
  if (entry) return { name, entry }
  return catalog.loaded() ? { name } : null
}

export function move(d: 1 | -1): void {
  const n = rows().length
  if (!n) return
  moved = true
  setHighlight(h => (h < 0 ? (d > 0 ? 0 : n - 1) : (h + d + n) % n))
}

/** Esc: close the list only; it stays closed for this word. */
export function closeList(): void { setClosed(word()); cancelAll() }

/** A key pressed while the list is open: moves or closes here, and says what it did; `choose` is the caller's to carry out.
 *  null: not the list's key. */
export function handleKey(key: string, shift: boolean): ListKey {
  if (!open()) return null
  const k = listKey(key, shift, listPassive(), highlighted())
  if (k === 'next' || k === 'prev') move(k === 'next' ? 1 : -1)
  else if (k === 'close') closeList()
  return k
}

/** The edit that choosing row `i` makes (the caller writes it into the field); undefined when there is no such row. */
export function choose(text: string, i = highlight()): Edit | undefined {
  const w = word()
  const r = rows()[i]
  if (!w || !r) return undefined
  return sourceOf(w)?.insert(text, w, r)
}

/** What the live region says (U12). */
export function announcement(): string {
  return open() ? sourceOf(word())?.announce(rows().length) ?? '' : ''
}

/** Forget everything (the embed's unmount): abort the path request, drop the catalogue. */
export function resetComplete(): void {
  batch(() => { setWord(null); setClosed(null); setHighlight(0) })
  moved = false
  for (const x of Object.values(sources)) x.reset()
  catalog.reset()
  transport = undefined
}
onResetControls(resetComplete)
