// The running agents indicator (U8): a pill at the bottom left, above the composer, the asking banner and the status strip, shown while
// at least one agent of the session runs; it opens the agents list. It is what tells the reader that the session still works after
// "Working…" went away (a background agent alone is not a running turn).
import { Show } from 'solid-js'
import type { Session } from '../data/session'
import { isPhone } from '../layout'
import { focused } from '../draft'
import { agentsListOpen, setAgentsListOpen } from './state'

/** `inline`: a chip of the composer (composer-island), in place of the floating pill. */
export function AgentsChip(p: { session: Session; inline?: boolean }) {
  const n = () => (p.session.agents.on() ? p.session.agents.running() : 0)
  const label = () => (isPhone() ? `${n()} agent${n() === 1 ? '' : 's'}` : `${n()} agent${n() === 1 ? '' : 's'} running`)
  // on the phone it gives way to the keyboard: hidden while the composer has the focus (spec "The indicator stacks with the bottom bars")
  return (
    <Show when={n() > 0 && !(isPhone() && focused())}>
      <button type="button" class={p.inline ? 'ctl-chip agents-inline' : 'agents-chip'} data-testid="agents-chip" aria-expanded={agentsListOpen()} title="Agents (A)"
        aria-label={`${n()} agent${n() === 1 ? '' : 's'} running: show the agents`} onMouseDown={e => { if (p.inline) e.preventDefault() }} onClick={e => setAgentsListOpen(!agentsListOpen(), e.currentTarget)}>
        <span class="ag-spin" aria-hidden="true" />
        <Show when={p.inline} fallback={<span>{label()}</span>}>
          <span>{n()}<span class="ag-word">{` agent${n() === 1 ? '' : 's'}`}</span></span>
        </Show>
      </button>
    </Show>
  )
}
