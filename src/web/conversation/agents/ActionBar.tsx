// The action bar (design "Look"): `Open` (in a row), `Show call` (in the view and the list), then the `Changes` and `Stop` slots, which
// their owners fill (slot.ts). Text buttons; Stop comes last, apart from the others.
import { Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { AgentSummary } from '../../../shared/model'
import type { Session } from '../data/session'
import { changesSlot, stopSlot, type ActionPlace } from './slot'
import { revealAgent } from './reveal'
import { isPhone } from '../layout'

export function ActionBar(p: { session: Session; summary: AgentSummary | undefined; place: ActionPlace; onOpen?: (from: HTMLElement) => void }) {
  return (
    <div class="ag-actions" data-testid="agent-actions">
      <Show when={p.place === 'row' && p.onOpen && !p.summary?.statusOnly}>
        <button type="button" class="ag-act" data-testid="agent-open" title="Show this agent over the conversation" onClick={e => p.onOpen!(e.currentTarget)}>{isPhone() ? 'Full screen' : 'Open'}</button>
      </Show>
      <Show when={p.place !== 'row' && p.summary}>{s => (
        <button type="button" class="ag-act" data-testid="agent-show-call" disabled={s().turn === undefined}
          title={s().turn === undefined ? 'Not placed yet: the call that started it is not known' : `Show the call that started it, in turn ${s().turn}`}
          onClick={() => void revealAgent(p.session, s().id)}>Show call</button>
      )}</Show>
      <Show when={p.summary}>{s => (
        <>
          <Show when={changesSlot()}><Dynamic component={changesSlot()} session={p.session} summary={s()} place={p.place} /></Show>
          <Show when={stopSlot()}><span class="ag-act-gap" /><Dynamic component={stopSlot()} session={p.session} summary={s()} place={p.place} /></Show>
        </>
      )}</Show>
    </div>
  )
}
