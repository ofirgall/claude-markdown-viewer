// The composer's autocomplete (composer-controls U9–U12): which word is being completed, the rows, the highlight, the word the
// reader closed with Esc, and choosing a row. Module-level signals, as draft.ts and controls/state.ts; the composer feeds it the
// text and the caret, and resetComplete() (called by resetControls) aborts what is in flight.
import { batch, createMemo, createRoot, createSignal } from 'solid-js'
import type { CommandEntry, PathItem } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'
import { canControl, onResetControls } from '../controls/state'
import { commandName, createCatalog, matchCommands, type Catalog } from './commands'
import { insertCommand, insertPath, type Edit } from './insert'
import { createPathQuery, type PathQuery } from './paths'
import { sameWord, trigger, type Trigger } from './trigger'

export type Row = { kind: 'command'; c: CommandEntry } | { kind: 'file'; item: PathItem }

let transport: Transport | undefined
const catalog: Catalog = createCatalog(() => transport)
const paths: PathQuery = createPathQuery({ transport: () => transport })

const [word, setWord] = createSignal<Trigger | null>(null)
/** the word the reader closed the list on (Esc): it stays closed while the caret is in that word */
const [closed, setClosed] = createSignal<Trigger | null>(null)
export const [highlight, setHighlight] = createSignal(0)

export function initComplete(t: Transport): void { transport = t }

/** completion is offered only while the session's controls are available (spec: Controls are hidden when unavailable) */
const enabled = (): boolean => canControl()

const { rows, open, fileResult } = createRoot(() => {
  const fileResult = createMemo(() => (word()?.kind === 'file' ? paths.result() : null))
  const rows = createMemo((): Row[] => {
    const w = word()
    if (!w || !enabled()) return []
    if (w.kind === 'command') return matchCommands(catalog.list(), w.query).map(c => ({ kind: 'command' as const, c }))
    return (fileResult()?.items ?? []).map(item => ({ kind: 'file' as const, item }))
  })
  const open = createMemo((): boolean => {
    const w = word()
    if (!w || !enabled() || sameWord(w, closed())) return false
    if (w.kind === 'command') return rows().length > 0
    return !!fileResult() && !paths.unavailable() // "No files match" is a list too
  })
  return { rows, open, fileResult }
})
export { rows }
/** the list shows */
export const listOpen = open
export const listKind = (): 'command' | 'file' | null => word()?.kind ?? null
export const truncated = (): boolean => !!fileResult()?.truncated
export const fileQuery = (): string => (word()?.kind === 'file' ? word()!.query : '')

/** Called with the field's text and caret after every input, caret move and focus; `null` caret: the field lost focus. */
export function update(text: string, caret: number | null): void {
  const w = caret === null || !enabled() ? null : trigger(text, caret)
  const prev = word()
  if (!w) { batch(() => { setWord(null); setClosed(null) }); paths.cancel(); return }
  batch(() => {
    if (!sameWord(w, closed())) setClosed(null)
    if (!prev || prev.kind !== w.kind || prev.query !== w.query) setHighlight(0)
    setWord(w)
  })
  if (w.kind === 'command') void catalog.ensure(!prev || prev.kind !== 'command')
  else if (!sameWord(prev, w)) paths.clear()
  if (w.kind === 'command') return
  if (!sameWord(w, closed()) && (!prev || prev.kind !== 'file' || prev.query !== w.query || prev.from !== w.from)) paths.query(w.query)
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
  setHighlight(h => (h + d + n) % n)
}

/** Esc: close the list only; it stays closed for this word. */
export function closeList(): void { setClosed(word()); paths.cancel() }

/** The edit that choosing row `i` makes (the caller writes it into the field); undefined when there is no such row. */
export function choose(text: string, i = highlight()): Edit | undefined {
  const w = word()
  const r = rows()[i]
  if (!w || !r) return undefined
  if (r.kind === 'command') return insertCommand(text, w.to, r.c.name)
  return insertPath(text, w.from, w.to, r.item.path, r.item.dir)
}

/** What the live region says (U12). */
export function announcement(): string {
  if (!open()) return ''
  const n = rows().length
  if (listKind() === 'command') return `${n} command${n === 1 ? '' : 's'}`
  return n ? `${n} file${n === 1 ? '' : 's'}` : 'No files match'
}

/** Forget everything (the embed's unmount): abort the path request, drop the catalogue. */
export function resetComplete(): void {
  batch(() => { setWord(null); setClosed(null); setHighlight(0) })
  paths.reset()
  catalog.reset()
  transport = undefined
}
onResetControls(resetComplete)
