// `Changes · N` in an agent's action bar (U16, spec "Subagent changes are reachable from the agent"): shown when the agent made edits, the
// daemon serves the review and the agent's turn is known. It opens the review on that turn with the agent's part in view.
import { Show } from 'solid-js'
import { canReview, openReview } from '../review/state'
import { registerChangesAction, type AgentActionProps } from './slot'
import { setAgentsListOpen } from './state'

export function ChangesAction(p: AgentActionProps) {
  const n = () => p.summary.edits ?? 0
  return (
    <Show when={n() > 0 && canReview(p.session.state) && p.summary.turn !== undefined}>
      <button type="button" class="ag-act" data-testid="agent-changes" title={`Review this agent's ${n()} edit${n() === 1 ? '' : 's'} in turn ${p.summary.turn}`}
        onClick={() => { setAgentsListOpen(false); openReview({ scope: `t:${p.summary.turn!}`, agent: p.summary.id }) }}>
        Changes · {n()}
      </button>
    </Show>
  )
}
registerChangesAction(ChangesAction)
