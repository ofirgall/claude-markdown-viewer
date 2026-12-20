// The agents list (U7): a right side panel in the files panel's slot on the desktop. "Running" (running, waiting, idle) then "Finished",
// newest first in each; a nested agent sits in a nested list under its parent (deeper levels keep that one indent and say whose they
// are). An entry's body opens the agent view; a status-only entry is plain text with its note. Keys: ↑ ↓ Home End move between
// entries, Enter or Space open one (they are buttons), Esc closes the list and gives the focus back.
import { For, Show, createEffect, createMemo, on, type JSX } from 'solid-js'
import type { AgentSummary } from '../../../shared/model'
import type { Session } from '../data/session'
import { ACTIVE } from '../data/agents'
import { ActionBar } from './ActionBar'
import { AgentStatus } from './AgentCall'
import { marks, modelShort } from './format'
import { agentsListOpen, closeAgentsList, openAgentView, setAgentsListOpen } from './state'
import { isPhone } from '../layout'
import { rowStatus } from './status'

interface Node { a: AgentSummary; kids: Node[] }

/** The entries of one group as trees: an agent is under its parent when the parent is in the same group; newest first. */
const rank = (a: AgentSummary) => (a.status === 'running' || a.status === 'waiting' ? 0 : 1)
export function groupTrees(list: AgentSummary[]): Node[] {
  const ids = new Set(list.map(a => a.id))
  const nodes = new Map(list.map(a => [a.id, { a, kids: [] as Node[] }]))
  const roots: Node[] = []
  const newest = (x: Node, y: Node) => y.a.startedAt - x.a.startedAt
  for (const n of nodes.values()) {
    const par = n.a.parent && ids.has(n.a.parent) ? nodes.get(n.a.parent) : undefined
    if (par && par !== n) par.kids.push(n); else roots.push(n)
  }
  for (const n of nodes.values()) n.kids.sort(newest)
  // running and waiting before idle, then newest first
  return roots.sort((x, y) => rank(x.a) - rank(y.a) || newest(x, y))
}

/** A root's descendants, flattened under it (one nested list; deeper levels name their parent, design "Look"). */
const flatten = (n: Node, depth = 1, out: { a: AgentSummary; depth: number }[] = []) => {
  for (const k of n.kids) { out.push({ a: k.a, depth }); flatten(k, depth + 1, out) }
  return out
}

function Entry(p: { session: Session; a: AgentSummary; depth: number }) {
  const st = () => rowStatus(p.a)
  const parentDesc = () => (p.depth > 1 && p.a.parent ? p.session.agents.state.agents[p.a.parent]?.description : undefined)
  const line2 = (): JSX.Element => (
    <span class="ag-e2">
      <Show when={p.a.name}><span>@{p.a.name}</span></Show>
      {marks(p.a).map(m => <span class="ag-mark">{m}</span>)}
      <Show when={modelShort(p.a.model)}>{m => <span>{m()}</span>}</Show>
      <Show when={p.a.turn !== undefined}><span>turn {p.a.turn}</span></Show>
      <Show when={p.a.edits}>{n => <span>{n()} edit{n() === 1 ? '' : 's'}</span>}</Show>
      <Show when={parentDesc()}>{d => <span class="ag-in">in {d()}</span>}</Show>
    </span>
  )
  const line1 = () => (
    <span class="ag-e1">
      <AgentStatus st={st()} />
      <span class="ag-type">{p.a.type}</span>
      <span class="ag-desc">{p.a.description}</span>
    </span>
  )
  return (
    <div class="ag-entry" classList={{ 'status-only': !!p.a.statusOnly }} data-testid="agent-entry" data-agent={p.a.id} data-status={p.a.status}>
      <Show when={!p.a.statusOnly} fallback={<div class="ag-entry-body">{line1()}{line2()}<span class="ag-e2 ag-note-line" data-testid="agent-entry-note">Steps are not recorded for this agent.</span></div>}>
        <button type="button" class="ag-entry-body ag-entry-open" data-testid="agent-entry-open" aria-label={`${p.a.type}, ${p.a.description}, ${st().status}`}
          onClick={e => { if (isPhone()) setAgentsListOpen(false); openAgentView(p.a.id, e.currentTarget) }}>{line1()}{line2()}</button>
        <ActionBar session={p.session} summary={p.a} place="list" />
      </Show>
    </div>
  )
}

function Group(p: { session: Session; title: string; testid: string; list: AgentSummary[] }) {
  const trees = createMemo(() => groupTrees(p.list))
  return (
    <Show when={p.list.length}>
      <section class="ag-group" data-testid={p.testid}>
        <h3 class="ag-group-title">{p.title} <span class="ag-count">{p.list.length}</span></h3>
        <ul class="ag-list">
          <For each={trees()}>{n => (
            <li>
              <Entry session={p.session} a={n.a} depth={0} />
              <Show when={n.kids.length}>
                <ul class="ag-list ag-nested">
                  <For each={flatten(n)}>{c => <li><Entry session={p.session} a={c.a} depth={c.depth} /></li>}</For>
                </ul>
              </Show>
            </li>
          )}</For>
        </ul>
      </section>
    </Show>
  )
}

export function AgentsPanel(p: { session: Session }) {
  const ag = p.session.agents
  let panel!: HTMLElement
  const all = () => ag.state.order.map(id => ag.state.agents[id]).filter((a): a is AgentSummary => !!a)
  const running = () => all().filter(a => ACTIVE.has(a.status))
  const finished = () => all().filter(a => !ACTIVE.has(a.status))
  createEffect(on(agentsListOpen, o => { if (o) ag.ensureList() }))
  const entries = () => [...panel.querySelectorAll<HTMLElement>('.ag-entry-open')]
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeAgentsList(); return }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
    const list = entries()
    if (!list.length) return
    e.preventDefault()
    e.stopPropagation()
    const i = list.indexOf(document.activeElement as HTMLElement)
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : e.key === 'ArrowDown' ? Math.min(list.length - 1, i + 1) : Math.max(0, i - 1)
    list[next]!.focus()
  }
  return (
    <Show when={ag.on()}>
      <aside ref={panel} class="agents-panel" classList={{ open: agentsListOpen() }} data-testid="agents-panel" aria-label="Agents" aria-hidden={!agentsListOpen()}
        inert={!agentsListOpen()} onKeyDown={onKey}>
        <div class="ag-head">
          <span class="ag-title">Agents</span>
          <Show when={ag.running()}><span class="ag-running-n" data-testid="agents-running">{ag.running()} running</span></Show>
          <button type="button" class="fp-btn" data-testid="agents-close" title="Close (A)" onClick={() => setAgentsListOpen(false)}>Close</button>
        </div>
        <Show when={all().length} fallback={<div class="fp-empty">{ag.total() ? 'Loading…' : 'No agents in this session.'}</div>}>
          <Group session={p.session} title="Running" testid="agents-running-group" list={running()} />
          <Group session={p.session} title="Finished" testid="agents-finished-group" list={finished()} />
          <Show when={ag.state.truncated}><div class="fp-empty">Only the newest 1,000 agents are listed.</div></Show>
        </Show>
      </aside>
    </Show>
  )
}

/** Focus the first entry of the list (when it was opened by key). */
export function focusFirstEntry(): void {
  queueMicrotask(() => requestAnimationFrame(() => document.querySelector<HTMLElement>('.agents-panel .ag-entry-open')?.focus()))
}
