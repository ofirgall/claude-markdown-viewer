// What makes, opens and drops notes from the views: the calls cursor mode, labels and the mouse selection use (D10), and the
// ones the marks and the list share. The session is bound by NotesLayer.
import { createSignal } from 'solid-js'
import type { Pos, TextView } from '../cursor/buffer'
import { boxOf, frontId, type SurfaceId } from '../cursor/front'
import type { Session } from '../data/session'
import { bufferOf, describe, describeThing, type Anchor, type Span, type Thing } from './anchor'
import { openNoteField } from './NoteField'
import { addNote, editNote, notes, removeNote, type Note, type Place } from './state'

let session: Session | undefined
export const bindNotes = (s: Session | undefined): void => { session = s }
export const boundSession = (): Session | undefined => session

/** ids of the notes last seen with their text changed (kept while their view is not there to say) */
export const [changed, setChanged] = createSignal<ReadonlySet<string>>(new Set<string>())
export function setTextChanged(id: string, value: boolean): void {
  if (changed().has(id) === value) return
  const next = new Set(changed())
  if (value) next.add(id); else next.delete(id)
  setChanged(next)
}

/** The passage a new note is being written on, tinted meanwhile. */
export const [pending, setPending] = createSignal<Range | null>(null)

export interface AnnotateOpts {
  /** default: the view in front */
  surface?: SurfaceId
  /** what is sent instead of the shown text (a tool call's full command) */
  quote?: string
  /** after the field closed: put keys and mode back */
  onDone?(saved: boolean): void
}

const rectOf = (r: Range) => {
  const rects = r.getClientRects()
  return rects.length ? rects[rects.length - 1]! : r.getBoundingClientRect()
}

const placeCtx = () => ({
  workspace: session?.state.index?.meta?.workspace,
  agentDescription: (id: string) => session?.agents.summary(id)?.description,
})

function openFor(range: Range, made: { place: Place; quote: string; anchor: Anchor }, o: AnnotateOpts): boolean {
  const quote = o.quote ?? made.quote
  const anchor = quote !== made.quote ? { ...made.anchor, seen: made.quote } : made.anchor
  const opened = openNoteField({
    rect: rectOf(range), quote,
    save: text => {
      const r = addNote({ place: made.place, quote, text, anchor })
      return r.ok ? undefined : r.reason
    },
    onDone: saved => { setPending(null); o.onDone?.(saved !== null) },
  })
  if (opened) setPending(range)
  return opened
}

/** Open the note field for a span of a view's text. False when it holds no text (or a field is open already). */
export function annotateSpan(view: TextView, from: Pos, to: Pos, o: AnnotateOpts = {}): boolean {
  const made = describe({ view, from, to }, o.surface ?? frontId(), placeCtx())
  return !!made && openFor(view.range(from, to), made, o)
}

/** For a thing with no text of its own (a diagram, a file's path): `quote` is what the note says it was. */
export function annotateThing(kind: Thing, el: Element, o: AnnotateOpts & { quote: string }): boolean {
  const made = describeThing(kind, el, o.surface ?? frontId(), placeCtx(), o.quote)
  if (!made) return false
  const range = document.createRange()
  range.selectNodeContents(el)
  return openFor(range, made, o)
}

/** The same for a DOM range: a mouse selection, or a labelled thing. */
export function annotateRange(range: Range, o: AnnotateOpts = {}): boolean {
  const root = boxOf(o.surface ?? frontId())
  if (!root || range.collapsed || !range.intersectsNode(root)) return false
  const buffer = bufferOf(root)
  const view = buffer.view(buffer.sideOf(range.startContainer) ?? 'r')
  const from = view.posOf(range.startContainer, range.startOffset, 'start')
  const to = view.posOf(range.endContainer, range.endOffset, 'end')
  if (!from || !to || from.line > to.line || (from.line === to.line && from.col >= to.col)) return false
  return annotateSpan(view, from, to, o)
}

/** The field on an existing note: edit its text, or delete it. */
export function editExisting(note: Note, rect: DOMRect, onDone: (result: 'saved' | 'closed' | 'deleted') => void): void {
  let deleted = false
  openNoteField({
    rect, quote: note.quote, initial: note.text,
    save: text => {
      const r = editNote(note.id, text)
      return r.ok ? undefined : r.reason
    },
    remove: () => { deleted = true; dropNote(note.id) },
    onDone: saved => onDone(deleted ? 'deleted' : saved === null ? 'closed' : 'saved'),
  })
}

export function dropNote(id: string): void {
  setTextChanged(id, false)
  removeNote(id)
}

export const numberOf = (id: string): number => notes().findIndex(n => n.id === id) + 1

export type { Span }
