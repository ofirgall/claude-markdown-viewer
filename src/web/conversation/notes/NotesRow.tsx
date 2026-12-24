// The row of notes and its list (cursor-copy-annotate D11): how many there are, what each says and where, go to / edit / delete,
// and "Copy all". Mounted in the composer above the field; NotesLayer puts it at the page's bottom when there is no composer.
// The list opens upward over the page, so opening it never moves the text.
import { For, Show, createSignal, onCleanup } from 'solid-js'
import { writeClipboard } from '../cursor/clipboard'
import { focusComposer } from '../draft'
import { changed, dropNote, editExisting } from './actions'
import { goToNote } from './goto'
import { markButton, repaintMarks } from './Marks'
import { notesText, placeText } from './prompt'
import { notes, type Note } from './state'

export const [listOpen, setListOpen] = createSignal(false)

export function NotesRow() {
  return <Show when={notes().length}><Row /></Show>
}

function Row() {
  let root!: HTMLDivElement
  let toggle!: HTMLButtonElement
  const [said, setSaid] = createSignal<{ text: string; err?: boolean } | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))
  const say = (text: string, err?: boolean) => {
    clearTimeout(timer)
    setSaid({ text, ...(err ? { err } : {}) })
    if (!err) timer = setTimeout(() => setSaid(null), 3000)
  }
  const count = () => `${notes().length} note${notes().length === 1 ? '' : 's'}`

  const item = (id: string, action: string) => root?.querySelector<HTMLElement>(`[data-note="${CSS.escape(id)}"] [data-do="${action}"]`)
  const open = (value: boolean) => {
    setListOpen(value)
    if (value) queueMicrotask(() => root.querySelector<HTMLElement>('[data-do="go"]')?.focus())
  }
  const close = () => { setListOpen(false); toggle.focus() }

  const copy = async () => {
    const ok = await writeClipboard(notesText(notes()))
    say(ok ? `Copied ${count()}` : 'Could not copy the notes', !ok)
  }

  const go = async (n: Note) => {
    setListOpen(false)
    const r = await goToNote(n)
    if (r === 'unreachable') { say('Could not open the passage', true); return }
    if (r === 'changed') say('Its text has changed')
    repaintMarks()
    // the focus goes to the passage's number, or stays on the row when there is none to show
    requestAnimationFrame(() => requestAnimationFrame(() => (markButton(n.id)?.isConnected ? markButton(n.id)! : toggle?.isConnected ? toggle : null)?.focus({ preventScroll: true })))
  }

  const edit = (n: Note, anchor: HTMLElement) => {
    editExisting(n, anchor.getBoundingClientRect(), result => {
      if (result !== 'deleted') queueMicrotask(() => item(n.id, 'edit')?.focus())
    })
  }

  const remove = (id: string) => {
    const i = notes().findIndex(n => n.id === id)
    dropNote(id)
    say('Note deleted')
    // the next note in its place, else the one before; with none left the row goes, and the field takes the focus
    const next = notes()[Math.min(i, notes().length - 1)]
    queueMicrotask(() => {
      if (next) item(next.id, 'delete')?.focus()
      else { setListOpen(false); focusComposer() }
    })
  }

  // the page's keys stay off while the focus is here (Surface.tsx does the same); Tab and modified keys work as ever
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Tab') return
    if (e.key === 'Escape') {
      if (!listOpen()) return
      e.preventDefault(); e.stopPropagation(); close()
      return
    }
    e.stopPropagation()
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && listOpen()) {
      e.preventDefault()
      const items = [...root.querySelectorAll<HTMLElement>('li[data-note]')]
      const cur = items.findIndex(li => li.contains(document.activeElement))
      const action = (document.activeElement as HTMLElement | null)?.dataset.do ?? 'go'
      const k = cur < 0 ? 0 : (cur + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
      items[k]?.querySelector<HTMLElement>(`[data-do="${action}"]`)?.focus()
    }
  }

  const outside = (e: Event) => {
    if (listOpen() && !root.contains(e.target as Node) && !(e.target as Element).closest?.('.note-field')) setListOpen(false)
  }
  document.addEventListener('pointerdown', outside, true)
  onCleanup(() => { document.removeEventListener('pointerdown', outside, true); setListOpen(false) })

  return (
    <div ref={root} class="notes-row" data-testid="notes-row" role="group" aria-label="Notes" onKeyDown={onKey}>
      <button ref={toggle} type="button" class="notes-toggle" data-testid="notes-toggle" aria-expanded={listOpen()} aria-label={`${count()}. ${listOpen() ? 'Hide' : 'Show'} the list`}
        onClick={() => open(!listOpen())}><span aria-hidden="true">{listOpen() ? '▾' : '▸'}</span> {count()}</button>
      <span class="notes-said" classList={{ err: said()?.err }} role="status" data-testid="notes-said">{said()?.text}</span>
      <button type="button" class="notes-act" data-testid="notes-copy" title="Copy every note as a send would add them" onClick={() => void copy()}>Copy all</button>
      <Show when={listOpen()}>
        <ul class="notes-list" data-testid="notes-list" aria-label="Notes">
          <For each={notes()}>{(n, i) => (
            <li data-note={n.id} data-testid="notes-item">
              <span class="notes-n" aria-hidden="true">{i() + 1}</span>
              <div class="notes-body">
                <div class="notes-place" data-testid="notes-place">{placeText(n.place)}
                  <Show when={changed().has(n.id)}><span class="notes-changed" data-testid="notes-changed"> · its text has changed</span></Show>
                </div>
                <div class="notes-quote" data-testid="notes-quote">{n.quote.slice(0, 160)}</div>
                <div class="notes-text" data-testid="notes-text">{n.text}</div>
              </div>
              <div class="notes-actions">
                <button type="button" class="notes-act" data-do="go" data-testid="notes-go" aria-label={`Go to the passage of note ${i() + 1}`} onClick={() => void go(n)}>Go to</button>
                <button type="button" class="notes-act" data-do="edit" data-testid="notes-edit" aria-label={`Edit note ${i() + 1}`} onClick={e => edit(n, e.currentTarget.closest('li')!)}>Edit</button>
                <button type="button" class="notes-act" data-do="delete" data-testid="notes-delete" aria-label={`Delete note ${i() + 1}`} onClick={() => remove(n.id)}>Delete</button>
              </div>
            </li>
          )}</For>
        </ul>
      </Show>
    </div>
  )
}
