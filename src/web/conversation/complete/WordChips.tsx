// Words on the phone (composer-sources D6; mobile-conversation-view "Word chips on the phone"): one row of chips on top of the
// field, over the conversation, scrolling sideways. It lives inside `.composer-field`, so it follows the field with no
// measuring and never changes the bar's height (--composer-h). It is the field's listbox, with the list's ids, so the passive
// rules and the accessibility are the list's. Its sideways drag is its own, as the attachment tray's.
import { For, createEffect, createMemo } from 'solid-js'
import { LIST_ID, Marked, optionId } from './CompleteList'
import { rowKey, type Row } from './source'
import { highlight, listLabel, rows } from './state'

type WordRow = Extract<Row, { kind: 'word' }>
const EDGE = 6

export function WordChips(p: { onChoose: (word: string) => void }) {
  let el!: HTMLDivElement
  // by their words: a caret move makes the same rows again, and must not scroll the row back
  const keys = createMemo(() => rows().map(rowKey).join('\n'))
  createEffect(() => { keys(); el.scrollLeft = 0 })
  // the highlighted chip stays in view (scrollLeft only: scrollIntoView could move the page)
  createEffect(() => {
    const i = highlight()
    keys()
    if (i < 0) return
    queueMicrotask(() => {
      const c = el.querySelector<HTMLElement>(`#${optionId(i)}`)
      if (!c) return
      if (c.offsetLeft - EDGE < el.scrollLeft) el.scrollLeft = c.offsetLeft - EDGE
      else if (c.offsetLeft + c.offsetWidth + EDGE > el.scrollLeft + el.clientWidth) el.scrollLeft = c.offsetLeft + c.offsetWidth + EDGE - el.clientWidth
    })
  })
  // the field keeps the focus, so the keyboard stays open; neither of these stops a touch from scrolling the row
  const keep = (e: Event) => e.preventDefault()
  return (
    <div ref={el} id={LIST_ID} class="word-chips" role="listbox" aria-orientation="horizontal" aria-label={listLabel()} data-testid="word-chips"
      onPointerDown={keep} onMouseDown={keep}>
      <For each={rows() as WordRow[]}>
        {(r, i) => (
          <div id={optionId(i())} role="option" class="wc-chip" classList={{ hi: highlight() === i() }} aria-selected={highlight() === i() ? 'true' : 'false'}
            aria-label={r.word} data-testid="word-chip" data-value={r.word} onClick={() => p.onChoose(r.word)}>
            <span class="wc-text"><Marked text={r.word} at={r.marks} /></span>
          </div>
        )}
      </For>
    </div>
  )
}
