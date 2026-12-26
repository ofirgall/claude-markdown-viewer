// The notes' page part (cursor-copy-annotate D11), mounted once by the desktop page: the marks, the note field, and the row of
// notes while the session has no composer. The phone has none of it.
import { Show, onCleanup, onMount } from 'solid-js'
import { composerShown } from '../composer-shown'
import type { Session } from '../data/session'
import { scrollToEnd } from '../nav'
import { follow } from '../ui'
import { dropBuffers } from './anchor'
import { bindNotes, setChanged, setPending } from './actions'
import { Marks } from './Marks'
import { NoteField, resetNoteField } from './NoteField'
import { NotesRow } from './NotesRow'
import { initNotes, notes } from './state'
import './notes.css'

export function NotesLayer(p: { session: Session }) {
  initNotes(p.session.id)
  bindNotes(p.session)
  onCleanup(() => {
    bindNotes(undefined)
    resetNoteField()
    setPending(null)
    setChanged(new Set<string>())
    dropBuffers()
  })
  // with no composer, the row stands in its place
  return (
    <>
      <Marks />
      <NoteField />
      <Show when={!composerShown() && notes().length}><Alone /></Show>
    </>
  )
}

/** The row at the bottom of the page. It takes the composer's height variable, so the status line, the ask banner and the page's inset stack on it. */
function Alone() {
  let root!: HTMLDivElement
  const ro = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--composer-h', `${root?.offsetHeight ?? 0}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => ro.observe(root))
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--composer-h') })
  return <div ref={root} class="notes-alone" data-testid="notes-alone"><NotesRow /></div>
}
