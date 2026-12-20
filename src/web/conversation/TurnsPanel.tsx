import { For, Show, createEffect, on } from 'solid-js'
import type { Session } from './data/session'
import { scrollToTurn } from './nav'
import { isPhone } from './layout'
import { AttCount } from './TurnView'
import { NoticeMark } from './agents/NoticePrompt'
import { currentTurn, setTurnsOpen, turnsOpen } from './ui'

/** The turns list: every prompt of the session; the current turn is highlighted and kept in view. */
export function TurnsPanel(p: { session: Session }) {
  let list!: HTMLOListElement
  createEffect(on([currentTurn, turnsOpen], ([n, open]) => {
    if (!open) return
    const li = list?.querySelector<HTMLElement>(`[data-n="${n}"]`)
    if (!li) return
    // keep the active entry inside the panel without moving the page
    const box = list.parentElement!
    const top = li.offsetTop
    if (top < box.scrollTop + 8) box.scrollTop = Math.max(0, top - 8)
    else if (top + li.offsetHeight > box.scrollTop + box.clientHeight - 8) box.scrollTop = top + li.offsetHeight - box.clientHeight + 8
  }))
  return (
    <Show when={turnsOpen()}>
      <aside class="turns-panel" data-testid="turns-panel" aria-label="Turns">
        <ol ref={list}>
          <For each={p.session.state.index?.turns ?? []}>{t => (
            <li data-n={t.n} classList={{ active: currentTurn() === t.n, failed: t.failed }} data-testid="turns-item">
              <button type="button" onClick={() => { scrollToTurn(t.n, { align: 'start' }); if (isPhone()) setTurnsOpen(false) }} title={t.prompt}>
                <span class="tp-n">{t.n}</span>
                <Show when={t.agent}><NoticeMark /></Show>
                <span class="tp-text">{t.prompt}</span>
                <AttCount n={t.attachments} />
              </button>
            </li>
          )}</For>
        </ol>
      </aside>
    </Show>
  )
}
