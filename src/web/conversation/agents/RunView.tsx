// One run of an agent (design "Components"): its task through PromptBox, then its items through ItemsView at the nested scale, showing
// the latest 40 first with "Show N earlier steps" (U4). The run is fetched only while this shows and is near the viewport.
import { Match, Show, Switch, createEffect, type Accessor } from 'solid-js'
import type { Turn } from '../../../shared/model'
import type { Session } from '../data/session'
import { ItemsView, PromptBox } from '../TurnView'
import { useAgentView } from './ctx'
import { keepInPlace } from './keep'
import { STEP_WINDOW, fixWindow, showEarlierSteps, windowStart } from './state'
import { follow } from '../ui'
import { canReview } from '../review/state'
import type { InlineCtx } from '../review/InlineDiff'

export function RunView(p: { session: Session; agent: string; k: number; depth: number; active: Accessor<boolean> }) {
  const view = useAgentView()
  const rec = p.session.agents.useRun(() => p.agent, () => p.k, p.active)
  const run = (): Turn | undefined => { const r = rec(); return r.state === 'data' ? r.value : undefined }
  const len = () => run()?.items.length ?? 0
  createEffect(() => { if (run()) fixWindow(p.agent, p.k, len()) })
  const from = () => windowStart(p.agent, p.k, len())
  // the agent's edit calls open to their diff, as a main edit call does (U16): their turn is the agent's outermost call's
  const review = (): InlineCtx | undefined => {
    const s = p.session.agents.state.agents[p.agent]
    if (!canReview(p.session.state) || s?.turn === undefined) return undefined
    return { n: s.turn, workspace: p.session.state.index?.meta?.workspace, agent: p.agent, ...(s.sealed ? { agentRev: s.rev } : {}) }
  }
  let box!: HTMLDivElement
  const earlier = () => {
    // the first step shown now stays where it is on the screen while the earlier ones go in above it
    const first = box.querySelector(':scope > .ag-steps > :not(.ag-earlier)')
    // (in the conversation while following, the end stays pinned instead: conversation-view "Stable scroll position")
    const fix = first && (view || !follow()) ? keepInPlace(first, view?.scroller() ?? window, box) : undefined
    showEarlierSteps(p.agent, p.k, len())
    fix?.()
  }
  return (
    <div ref={box} class="ag-run-body" data-testid="agent-run" data-k={p.k}>
      <Switch>
        <Match when={run()}>{t => (
          <>
            <Show when={t().prompt}>
              <PromptBox key={`a:${p.agent}/${p.k}`} md={t().prompt} class="ag-task" testid="agent-task">{null}</PromptBox>
            </Show>
            <div class="ag-steps">
              <Show when={from() > 0}>
                <button type="button" class="ag-earlier" data-testid="agent-earlier" onClick={earlier}>
                  Show {Math.min(STEP_WINDOW, from())} earlier step{Math.min(STEP_WINDOW, from()) === 1 ? '' : 's'}
                </button>
              </Show>
              <ItemsView session={p.session} items={t().items} from={from()} depth={p.depth} review={review()} />
            </div>
          </>
        )}</Match>
        <Match when={rec().state === 'missing'}>
          <div class="ag-note" data-testid="agent-unavailable">This agent's steps are not available through this app version.</div>
        </Match>
        <Match when={rec().state === 'error'}>
          <div class="ag-note" data-testid="agent-retry-line">Could not load these steps. <button type="button" class="ag-link" data-testid="agent-retry" onClick={() => p.session.agents.retryRun(p.agent, p.k)}>Try again</button></div>
        </Match>
        <Match when={true}><div class="call-loading" data-testid="agent-loading">Loading…</div></Match>
      </Switch>
    </div>
  )
}
