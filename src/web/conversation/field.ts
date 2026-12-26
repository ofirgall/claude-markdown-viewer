// The composer's text field behind one interface (composer-nvim D4), so what drives it can be swapped while the textarea, and
// with it the focus, stays. The draft, completion, attachments and sending see only this and text().
import type { Edit } from './complete/insert'
import { setText } from './draft'

export interface Field {
  readonly el: HTMLTextAreaElement
  /** the text is the field's own to change: a save's answer does not put back what was saved */
  readonly owns?: boolean
  /** what completion reads and edits */
  text(): string
  /** null: no completion (a selection, or no focus) */
  caret(): number | null
  /** write a completion: the new text and caret; the field keeps its focus */
  edit(e: Edit): void
  /** the draft replaced the text (taken, sent, restored); text() already holds it */
  setAll(s: string): void
  /** a key the composer's lists left alone, before the composer's own Esc and Enter: true when the field took it */
  key(e: KeyboardEvent): boolean
  /** the textarea's input event */
  input(): void
  /** size to the text, up to `room` px */
  grow(room: number): void
  /** every key is applied and in text(); a promise only when that has to be waited for, as a save on page close cannot wait */
  settle(): void | Promise<void>
  focus(): void
}

/** The textarea itself. `changed`: the text or the caret moved by the field's doing. */
export function plainField(el: HTMLTextAreaElement, changed: () => void): Field {
  return {
    el,
    text: () => el.value,
    caret: () => (document.activeElement === el && el.selectionStart === el.selectionEnd ? el.selectionStart : null),
    // an autocomplete insertion (composer-controls U10, U11)
    edit({ text, caret }) {
      setText(text)
      if (el.value !== text) el.value = text
      el.setSelectionRange(caret, caret)
      changed()
    },
    setAll: () => {}, // the textarea's value is bound to text()
    key: () => false,
    input() { setText(el.value); changed() },
    grow(room) {
      el.style.height = 'auto'
      el.style.maxHeight = `${room}px`
      el.style.height = `${Math.min(el.scrollHeight, room)}px`
    },
    settle: () => {},
    focus: () => el.focus(),
  }
}
