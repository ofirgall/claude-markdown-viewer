// The row of a call that started or resumed an agent (U1, U2, U3, U14): a disclosure button with the type, the description, the marks,
// the model and the agent's own status with its ticking time, then, when open, the action bar, the agent's runs nested under it and the
// call's raw task and report. A row past the inline limit (2 levels on the desktop, 1 on the phone) opens the agent view instead.
import { Show, createMemo, createUniqueId } from 'solid-js'
import { BlobPart } from '../ToolCalls'
import { isPhone } from '../layout'
import { ActionBar } from './ActionBar'
import { AgentRuns } from './AgentRuns'
import { useNow } from './clock'
import { useAgentView } from './ctx'
import { accessibleName, callWord, marks, modelShort } from './format'
import { registerAgentCall, type AgentCallProps } from './slot'
import { isRawOpen, isRowOpen, jumped, openAgentView, setRawOpen, setRowOpen } from './state'
import { rowStatus, statusTime } from './status'

/** How many levels of agents open in place below the conversation or the agent view's own agent (U3). */
export const inlineLimit = (): number => (isPhone() ? 1 : 2)

export function AgentStatus(p: { st: ReturnType<typeof rowStatus> }) {
  const now = useNow(() => p.st.ticking)
  const time = () => statusTime(p.st, now())
  return (
    <span class={`ag-status ag-${p.st.tone}`} data-testid="agent-status" data-status={p.st.word}>
      <Show when={p.st.tone === 'run'} fallback={<span class="ag-glyph" aria-hidden="true">{p.st.glyph}</span>}>
        <span class="ag-spin" aria-hidden="true" />
      </Show>
      <span class="ag-word">{p.st.word}</span>
      <Show when={time()}><span class="ag-time" data-testid="agent-time">{time()}</span></Show>
    </span>
  )
}

export function AgentCall(p: AgentCallProps) {
  const view = useAgentView()
  const id = () => p.call.agent!
  const sum = () => p.session.agents.summary(id())
  const st = createMemo(() => rowStatus(sum(), p.call))
  // past the inline limit; and in the phone's sheet, which nests nothing in place: a row there replaces the sheet's content (U3, U6)
  const deep = () => p.depth >= inlineLimit() || (!!view && isPhone())
  const open = () => !deep() && isRowOpen(p.call.id)
  const type = () => sum()?.type ?? ''
  const desc = () => sum()?.description ?? p.call.label
  const word = () => callWord(p.call.name)
  const name = () => accessibleName({ word: word(), type: type(), description: desc(), status: st().status, durationMs: st().durationMs })
  const uid = createUniqueId()
  const openView = (from?: HTMLElement) => { if (view) view.push(id()); else openAgentView(id(), from) }
  const toggle = (e: MouseEvent) => {
    if (deep()) return openView(e.currentTarget as HTMLElement)
    setRowOpen(p.call.id, !open())
  }
  return (
    <div role="group" class="agent-call" classList={{ open: open(), deep: deep(), 'ag-jumped': jumped() === p.call.id }} aria-labelledby={`agb-${uid}`}
      data-testid="agent-call" data-agent-call={p.call.id} data-agent={id()} data-depth={p.depth}>
      <button type="button" id={`agb-${uid}`} class="ag-row" data-testid="agent-row" aria-expanded={deep() ? undefined : open()}
        aria-controls={deep() ? undefined : `agp-${uid}`} aria-label={name()} title={deep() ? 'Open this agent' : undefined} onClick={toggle}>
        <span class="ag-caret" aria-hidden="true">{deep() ? '›' : open() ? '▾' : '▸'}</span>
        <span class="ag-kind">{word()}</span>
        <Show when={type()}><span class="ag-type" data-testid="agent-type">{type()}</span></Show>
        <span class="ag-desc" data-testid="agent-desc">{desc()}</span>
        <span class="ag-right">
          {marks(sum()).map(m => <span class="ag-mark" data-testid="agent-mark">{m}</span>)}
          <Show when={modelShort(sum()?.model)}>{m => <span class="ag-model" title={sum()?.model}>{m()}</span>}</Show>
          <AgentStatus st={st()} />
        </span>
      </button>
      <Show when={open()}>
        <div id={`agp-${uid}`} class="ag-body" role="group" aria-labelledby={`agb-${uid}`} data-testid="agent-body">
          <ActionBar session={p.session} summary={sum()} place="row" onOpen={from => openView(from)} />
          <Show when={!sum()?.statusOnly} fallback={<div class="ag-note" data-testid="agent-status-only">Steps are not recorded for this agent.</div>}>
            <AgentRuns session={p.session} agent={id()} depth={p.depth + 1} />
          </Show>
          <details class="call-raw ag-raw" data-testid="agent-raw" open={isRawOpen(p.call.id) || !!sum()?.statusOnly}
            onToggle={e => setRawOpen(p.call.id, (e.currentTarget as HTMLDetailsElement).open)}>
            <summary>Task and report (raw)</summary>
            <Show when={isRawOpen(p.call.id) || !!sum()?.statusOnly}>
              <BlobPart session={p.session.id} title="Input" hash={p.call.inRef} lang="json" />
              <Show when={p.call.outRef} fallback={<div class="call-loading">{p.call.status === 'running' ? 'Running…' : '(no output)'}</div>}>
                {ref => <BlobPart session={p.session.id} title="Output" hash={ref()} lang="text" />}
              </Show>
            </Show>
          </details>
        </div>
      </Show>
    </div>
  )
}

registerAgentCall(AgentCall)
