// An agent's runs (design "Components", U4): one run shows directly; several get headers ("Run 2 · <its message> · 14 steps"), the
// latest open and the earlier ones closed. The agent index is fetched only while this is near the viewport.
import { For, Match, Show, Switch, createSignal, onCleanup, onMount } from 'solid-js'
import type { AgentIndex, IndexTurn } from '../../../shared/model'
import type { Session } from '../data/session'
import { firstLine } from './format'
import { RunView } from './RunView'
import { isRunOpen, setRunOpen } from './state'

export function AgentRuns(p: { session: Session; agent: string; depth: number }) {
  const [near, setNear] = createSignal(true)
  let box!: HTMLDivElement
  onMount(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(es => { const e = es[es.length - 1]; if (e) setNear(e.isIntersecting) }, { rootMargin: '100% 0px' })
    io.observe(box)
    onCleanup(() => io.disconnect())
  })
  const rec = p.session.agents.useAgent(() => p.agent, near)
  const idx = (): AgentIndex | undefined => { const r = rec(); return r.state === 'data' ? r.value : undefined }
  return (
    <div ref={box} class="ag-runs" data-testid="agent-runs">
      <Switch>
        <Match when={idx()}>{a => (
          <Show when={a().runList.length > 1} fallback={<Show when={a().runList[0]}>{r => <RunView session={p.session} agent={p.agent} k={r().n} depth={p.depth} active={near} />}</Show>}>
            <For each={a().runList}>{(r: IndexTurn) => {
              const latest = () => r.n === a().runList.at(-1)?.n
              const open = () => isRunOpen(p.agent, r.n, latest())
              return (
                <div class="ag-runblock" classList={{ open: open() }} data-testid="agent-run-block">
                  <button type="button" class="ag-run-head" data-testid="agent-run-head" aria-expanded={open()} onClick={() => setRunOpen(p.agent, r.n, !open())}>
                    <span class="ag-caret" aria-hidden="true">{open() ? '▾' : '▸'}</span>
                    Run {r.n}<Show when={firstLine(r.prompt)}>{l => <span class="ag-run-line"> · {l()}</span>}</Show>
                    <span class="ag-run-n"> · {r.items} step{r.items === 1 ? '' : 's'}</span>
                  </button>
                  <Show when={open()}><RunView session={p.session} agent={p.agent} k={r.n} depth={p.depth} active={near} /></Show>
                </div>
              )
            }}</For>
          </Show>
        )}</Match>
        <Match when={rec().state === 'missing'}>
          <div class="ag-note" data-testid="agent-unavailable">This agent's steps are not available through this app version.</div>
        </Match>
        <Match when={rec().state === 'error'}>
          <div class="ag-note" data-testid="agent-retry-line">Could not load this agent. <button type="button" class="ag-link" data-testid="agent-retry" onClick={() => p.session.agents.retryAgent(p.agent)}>Try again</button></div>
        </Match>
        <Match when={true}><div class="call-loading" data-testid="agent-loading">Loading…</div></Match>
      </Switch>
    </div>
  )
}
