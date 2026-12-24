// A chip tapped while the keyboard is still composing the word (composer-sources D7). The edit is written at once from the value
// at that moment; if the browser then delivers a late composition update that puts the old letters back, the same edit is written
// once more on compositionend. All of that rule is here, apart from the page, so it can be tested alone and replaced.
//
// NOT VERIFIED on real keyboards: what Gboard and iOS actually send after such a tap is task 5.1's to find out. The shapes
// corrupted() recognizes are assumptions; change them, or this file's approach, when the devices have been tried.
//
// The second write is deliberately narrow. It is dropped by anything that is not the composition that was running at the tap:
// a new composition, ordinary typing, blur, send, or a text that changed from elsewhere.
import type { Edit } from './insert'

export interface Tap {
  /** the field as it read when the chip was tapped */
  before: string
  /** what was written */
  edit: Edit
  /** where the replaced word started, and its letters */
  from: number
  typed: string
}

/** `value` is what a stale composition makes of a tap: the old text back, or the old letters added to or laid over the new word.
 *  Anything else (a space the reader typed, say) is not ours to undo. */
export function corrupted({ before, edit, from, typed }: Tap, value: string, data: string): boolean {
  const { text, caret } = edit
  if (value === text) return false
  if (value === before) return true
  return [typed, data].some(s => !!s && (
    value === text.slice(0, caret) + s + text.slice(caret) // added after the chosen word
    || value === text.slice(0, from) + s + text.slice(from + s.length) // laid over its start
  ))
}

export interface ComposeTap {
  /** a composition is running: ask before writing the edit */
  composing(): boolean
  /** compositionstart */
  start(): void
  /** the edit of a tap made while composing() has been written */
  arm(tap: Tap): void
  /** an input event, before the draft takes its value */
  input(value: string, inputType: string): void
  /** the draft's text is now `text` */
  changed(text: string): void
  /** compositionend: the edit to write again, at most once per tap */
  end(value: string, data: string): Edit | undefined
  /** forget the tap (send) */
  drop(): void
  /** the field lost focus: no composition and no tap */
  blur(): void
}

export function createComposeTap(): ComposeTap {
  let composing = false
  let pending: (Tap & { known: string }) | null = null
  return {
    composing: () => composing,
    start() { composing = true; pending = null },
    arm(tap) { pending = { ...tap, known: tap.edit.text } },
    input(value, inputType) {
      if (!pending) return
      // insertCompositionText, insertFromComposition, deleteCompositionText: the keyboard's; anything else is the reader's
      if (/Composition/.test(inputType)) pending.known = value
      else pending = null
    },
    changed(text) { if (pending && text !== pending.known) pending = null },
    end(value, data) {
      composing = false
      const p = pending
      pending = null
      return p && corrupted(p, value, data) ? p.edit : undefined
    },
    drop() { pending = null },
    blur() { composing = false; pending = null },
  }
}
