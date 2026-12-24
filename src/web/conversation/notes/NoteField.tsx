// Writing a note (cursor-copy-annotate D10): a small dialog beside the passage. Enter saves, Shift+Enter adds a line, Esc closes
// without saving. It keeps the focus until it closes, then gives it back and tells the caller, who restores keys and mode.
import { Show, createSignal, onCleanup, onMount } from 'solid-js'
import { headerH } from '../viewport'

export interface NoteFieldRequest {
  /** where the passage is on the screen */
  rect: { left: number; right: number; top: number; bottom: number }
  quote: string
  initial?: string
  /** store the text; a returned reason refuses it, and the field stays open with the text */
  save?(text: string): string | undefined
  /** offers "Delete" (an existing note) */
  remove?(): void
  /** after it closed: the saved text, or null (closed, empty or deleted) */
  onDone(saved: string | null): void
}

const [request, setRequest] = createSignal<NoteFieldRequest | null>(null)
/** The field is open: cursor keys and page keys stand down. */
export const noteFieldOpen = (): boolean => request() !== null

/** False when a field is already open. */
export function openNoteField(r: NoteFieldRequest): boolean {
  if (request()) return false
  setRequest(r)
  return true
}

/** Drop the field without telling anyone (unmount). */
export const resetNoteField = (): void => { setRequest(null) }

const cssPx = (name: string) => parseFloat(document.documentElement.style.getPropertyValue(name)) || 0
/** the part of the window no bar covers */
export const uncovered = () => ({ top: headerH(), bottom: window.innerHeight - cssPx('--composer-h') - cssPx('--status-h') - cssPx('--ask-h') })

export function NoteField() {
  return <Show when={request()} keyed>{r => <Field r={r} />}</Show>
}

function Field(p: { r: NoteFieldRequest }) {
  let dlg!: HTMLDivElement
  let ta!: HTMLTextAreaElement
  const [error, setError] = createSignal<string | null>(null)
  const opener = document.activeElement as HTMLElement | null

  const close = (saved: string | null) => {
    if (request() !== p.r) return
    setRequest(null)
    if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true })
    p.r.onDone(saved)
  }
  const save = () => {
    const value = ta.value.trim()
    // an empty note is not saved
    if (!value) return close(null)
    const reason = p.r.save?.(value)
    if (reason) { setError(reason); ta.focus(); return }
    close(value)
  }

  // below the passage, above it when there is no room there, always inside the uncovered part
  const place = () => {
    const band = uncovered(), r = p.r.rect, h = dlg.offsetHeight, w = dlg.offsetWidth
    const below = r.bottom + 8, above = r.top - 8 - h
    const top = below + h <= band.bottom - 4 ? below : above >= band.top + 4 ? above : below
    dlg.style.top = `${Math.round(Math.max(band.top + 4, Math.min(top, band.bottom - 4 - h)))}px`
    dlg.style.left = `${Math.round(Math.max(8, Math.min(r.left, window.innerWidth - 8 - w)))}px`
  }

  onMount(() => {
    ta.value = p.r.initial ?? ''
    place()
    ta.focus({ preventScroll: true })
    ta.setSelectionRange(ta.value.length, ta.value.length)
    const ro = new ResizeObserver(place)
    ro.observe(dlg)
    addEventListener('resize', place)
    // a press outside does nothing: the text is never lost, and the focus stays
    const outside = (e: Event) => {
      if (dlg.contains(e.target as Node)) return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    const kinds = ['pointerdown', 'mousedown', 'click'] as const
    for (const k of kinds) addEventListener(k, outside, true)
    const back = (e: FocusEvent) => { if (!dlg.contains(e.target as Node)) ta.focus({ preventScroll: true }) }
    document.addEventListener('focusin', back)
    onCleanup(() => {
      ro.disconnect()
      removeEventListener('resize', place)
      for (const k of kinds) removeEventListener(k, outside, true)
      document.removeEventListener('focusin', back)
    })
  })

  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation()
    if (e.isComposing || e.keyCode === 229) return
    if (e.key === 'Escape') { e.preventDefault(); close(null) }
    else if (e.key === 'Enter' && e.target === ta && !e.shiftKey) { e.preventDefault(); if (!e.repeat) save() }
    else if (e.key === 'Tab') {
      const all = [...dlg.querySelectorAll<HTMLElement>('textarea, button')]
      e.preventDefault()
      all[(all.indexOf(document.activeElement as HTMLElement) + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus()
    }
  }

  return (
    <div ref={dlg} class="note-field" role="dialog" aria-modal="true" aria-label={p.r.remove ? 'Edit note' : 'New note'} data-testid="note-field" onKeyDown={onKey}>
      <div class="note-quote" data-testid="note-field-quote">{p.r.quote}</div>
      <textarea ref={ta} rows="3" aria-label="Note" placeholder="Your note" data-testid="note-input" aria-describedby={error() ? 'note-error' : 'note-hint'} onInput={() => setError(null)} />
      <Show when={error()}><div class="note-error" id="note-error" role="alert" data-testid="note-error">{error()}</div></Show>
      <div class="note-actions">
        <span class="note-hint" id="note-hint">Enter save · Shift+Enter new line · Esc close</span>
        <Show when={p.r.remove}>
          <button type="button" class="btn btn-text" data-testid="note-field-delete" onClick={() => { p.r.remove!(); close(null) }}>Delete</button>
        </Show>
        <button type="button" class="btn btn-text" data-testid="note-field-cancel" onClick={() => close(null)}>Cancel</button>
        <button type="button" class="btn btn-text" data-testid="note-field-save" onClick={save}>Save</button>
      </div>
    </div>
  )
}
