import { For, Show } from 'solid-js'
import type { Session } from './data/session'
import { TurnView } from './TurnView'

/** Renders every turn in flow. 7.x replaces this with the virtual list; it keeps the same props. */
export function ConversationList(p: { session: Session }) {
  return (
    <main id="content" data-testid="conversation">
      <Show when={p.session.state.index} fallback={<div class="status-msg">{p.session.state.status === 'missing' ? 'No such conversation yet. Waiting for it…' : 'Loading…'}</div>}>
        {idx => (
          <>
            <For each={idx().turns}>{t => <TurnView session={p.session} entry={t} />}</For>
            <Show when={idx().turns.length === 0}><div class="status-msg">No messages yet.</div></Show>
          </>
        )}
      </Show>
    </main>
  )
}
