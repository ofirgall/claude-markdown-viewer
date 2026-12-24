// What the rest of the page asks of cursor mode, kept apart from cursor/state.ts so the views need not import it all.
import { createSignal } from 'solid-js'

export const [cursorOn, setCursorOn] = createSignal(false)

let enter: (() => void) | undefined
/** `Enter` in the search field while cursor mode is on: true when it took the key. */
export const searchEnter = (): boolean => { if (!cursorOn() || !enter) return false; enter(); return true }
export const setSearchEnter = (fn: (() => void) | undefined): void => { enter = fn }
