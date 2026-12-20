// Stop one agent (U9, spec "Stop an agent from the page", "Stop explains its effect", "Stop results are shown"). The Stop control sits
// in the action bar of an opened row, a list entry and the agent view, only for a running, waiting or idle agent with recorded runs while
// the session's control channel is connected (the rule the composer's Stop uses). It always confirms first, in an `alertdialog` whose
// text depends on the agent's situation, with Cancel focused. After confirming it reads "Stopping…" until the agent's status leaves the
// running ones or the request fails; one press sends one request (the data layer reuses its id on one retry after a network error).
// No key stops an agent; `Cmd/Ctrl+.` stays the main Stop.
import { Show, createEffect, createRoot, onCleanup, onMount } from 'solid-js'
import { Portal } from 'solid-js/web'
import type { AgentSummary } from '../../../shared/model'
import type { Session } from '../data/session'
import { ACTIVE, newRequestId, type StopOutcome } from '../data/agents'
import { isPhone } from '../layout'
import { appRoot, onResetUi } from '../ui'
import { agentWords, announce } from './announce'
import { registerStopAction, type AgentActionProps } from './slot'
import { confirming, setConfirming, setStopRequest, stopRequest } from './state'

/** Ms after a `stopped` answer with the agent still running before the page says so. */
export const STOP_WAIT_MS = 10_000

/** Stop applies: an agent with runs that runs, waits or is idle, while Claude Code can be reached. Status-only agents never get it. */
export const canStop = (session: Session, s: AgentSummary | undefined): boolean =>
  !!s && !!session.state.controls?.available && ACTIVE.has(s.status) && !s.statusOnly && s.runs > 0

const STAYS = 'What the agent already did (edits, commands) stays.'
/**
 * The confirmation's text by the agent's situation (U9; the texts of the engine's behaviour, spikes 1.1 and 1.2, live in this one place).
 * `parent` is the summary of the agent that started it, when it has one.
 */
export function stopText(s: Pick<AgentSummary, 'kind' | 'status' | 'background' | 'parent'>, parent?: Pick<AgentSummary, 'description' | 'type'>): string {
  if (s.kind === 'teammate') {
    return s.status === 'idle'
      ? 'The teammate is waiting for a message. Stopping removes it from the team. Claude and the other agents keep running.'
      : 'The teammate stops its current work and leaves the team; the engine drops it from its list. Claude and the other agents keep running. What it already did stays.'
  }
  if (s.parent) {
    const who = parent ? (parent.description || parent.type) : 'the agent that started it'
    return `The agent that started it, “${who}”, sees its call as interrupted and decides what to do. Claude's turn and the other agents keep running. ${STAYS}`
  }
  if (s.background) return `It stops now. Claude is told that it was stopped, which can start a new turn. The other agents keep running. ${STAYS}`
  return `Claude is waiting for this agent. If you stop it, Claude sees the Agent call as interrupted and may ask you what to do next. Claude's turn and the other agents keep running. ${STAYS}`
}

interface Failure { text: string; retry: boolean }
/** What a failed stop says at the control: nothing was stopped (where that is known), and whether "Try again" is offered. */
export function failureOf(o: Extract<StopOutcome, { ok: false }>): Failure {
  if (o.code === 'network') return { text: 'The viewer could not be reached: nothing was stopped.', retry: true }
  if (o.status === 503 || o.code === 'unavailable') return { text: 'Claude Code is not reachable: nothing was stopped.', retry: true }
  if (o.status === 404 || o.code === 'not_found') return { text: 'This agent is no longer known to the session.', retry: false }
  if (o.status === 504 || o.code === 'timeout') return { text: 'Claude Code did not answer in time.', retry: true }
  if (o.code === 'unsupported') return { text: 'This agent cannot be stopped from here.', retry: false }
  return { text: `Could not stop it${o.status ? ` (${o.status})` : ''}: nothing was stopped.`, retry: true }
}

const STUCK = 'Stop was sent, but the agent still reports running.'
/** each agent's watch of its status after a `stopped` answer (disposed when the status moves or the wait ends) */
const watches = new Map<string, () => void>()
const unwatch = (id: string) => { watches.get(id)?.(); watches.delete(id) }
onResetUi(() => { for (const id of [...watches.keys()]) unwatch(id) })

/** Send the stop for `id` (after the confirmation, or "Try again"). One request at a time per agent. */
export async function requestStop(session: Session, id: string): Promise<void> {
  const cur = stopRequest(id)
  if (cur === 'sending' || cur === 'stopped') return
  unwatch(id)
  setStopRequest(id, 'sending')
  const r = await session.agents.stop(id, newRequestId(), isPhone() ? 'phone' : 'desktop')
  if (stopRequest(id) !== 'sending') return // the page was reset meanwhile
  const who = agentWords(session.agents.state.agents[id])
  if (r.ok && r.result === 'stopped') {
    setStopRequest(id, 'stopped')
    // the new status arrives on the event stream (the agent's own end push): until then the control reads "Stopping…"
    createRoot(dispose => {
      const t = setTimeout(() => {
        unwatch(id)
        if (stopRequest(id) !== 'stopped') return
        setStopRequest(id, { error: STUCK, retry: true })
        announce(`${who}: ${STUCK}`)
      }, STOP_WAIT_MS)
      watches.set(id, () => { clearTimeout(t); dispose() })
      createEffect(() => {
        const s = session.agents.state.agents[id]
        if (s && ACTIVE.has(s.status)) return
        unwatch(id)
        if (stopRequest(id) === 'stopped') setStopRequest(id, undefined) // its ending is announced with the status (Announcer.tsx)
      })
    })
  } else if (r.ok) {
    setStopRequest(id, 'not-running')
    announce(`${who}: it had already finished.`)
  } else {
    const f = failureOf(r)
    setStopRequest(id, { error: f.text, status: r.status, retry: f.retry })
    announce(`${who}: ${f.text}`)
  }
}

/** The texts of a stop's state at the control: what it says, and whether "Try again" is offered. */
function noteOf(req: ReturnType<typeof stopRequest>): Failure | null {
  if (!req || req === 'sending' || req === 'stopped') return null
  if (req === 'not-running') return { text: 'It had already finished.', retry: false }
  return { text: req.error, retry: !!req.retry }
}

/** The Stop control of an action bar (`place`: an opened row, the agent view, a list entry). */
export function StopAction(p: AgentActionProps) {
  const id = () => p.summary.id
  const req = () => stopRequest(id())
  const busy = () => req() === 'sending' || req() === 'stopped'
  const shown = () => canStop(p.session, p.summary)
  const note = () => noteOf(req())
  const press = (btn: HTMLElement) => {
    if (busy() || confirming()) return
    if (req() && typeof req() === 'object') setStopRequest(id(), undefined)
    setConfirming({ agent: id(), opener: btn })
  }
  return (
    <Show when={shown() || note()}>
      <span class="ag-stop-wrap" data-testid="agent-stop-wrap">
        <Show when={shown()}>
          <button type="button" class="ag-act ag-stop" data-testid="agent-stop" disabled={busy()} aria-busy={busy() ? 'true' : undefined}
            title={busy() ? 'Stopping this agent' : 'Stop this agent (asks first)'} onClick={e => press(e.currentTarget)}>{busy() ? 'Stopping…' : 'Stop'}</button>
        </Show>
        <Show when={note()}>{n => (
          <span class="ag-stop-note" classList={{ 'ag-stop-err': n().text !== 'It had already finished.' }} data-testid="agent-stop-note">
            {n().text}
            <Show when={n().retry && shown()}>
              {' '}<button type="button" class="ag-link" data-testid="agent-stop-retry" onClick={() => void requestStop(p.session, id())}>Try again</button>
            </Show>
          </span>
        )}</Show>
      </span>
    </Show>
  )
}
registerStopAction(StopAction)

/**
 * The confirmation (U9, U14): an `alertdialog` in the app root (inside the embed's mount element) with the look of the mode switch's,
 * danger variant. Cancel has the focus first and Tab stays between the two buttons; Esc and the backdrop cancel, with the focus back on Stop.
 */
export function StopConfirm(p: { session: Session }) {
  return (
    <Show when={confirming()} keyed>{c => <Dialog session={p.session} agent={c.agent} opener={c.opener} />}</Show>
  )
}

function Dialog(p: { session: Session; agent: string; opener: HTMLElement | null }) {
  let cancelBtn!: HTMLButtonElement
  let okBtn!: HTMLButtonElement
  const s = () => p.session.agents.summary(p.agent)
  const parent = () => { const par = s()?.parent; return par ? p.session.agents.summary(par) : undefined }
  let closed = false
  const done = (ok: boolean) => {
    if (closed) return
    closed = true
    setConfirming(null)
    const o = p.opener
    if (o?.isConnected) queueMicrotask(() => { if (o.isConnected && !(o as HTMLButtonElement).disabled) o.focus({ preventScroll: true }); else o.closest<HTMLElement>('.ag-actions')?.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true }) })
    if (ok) void requestStop(p.session, p.agent)
  }
  onMount(() => cancelBtn.focus())
  // the second click of a double click on Stop lands on the backdrop: it does not cancel what the first opened
  const opened = performance.now()
  // the agent ended, or Stop went away (the control channel closed) while the dialog was open: nothing to confirm any more
  createEffect(() => { if (!canStop(p.session, s())) done(false) })
  onCleanup(() => { if (!closed && confirming()?.agent === p.agent) setConfirming(null) })
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); done(false) }
    else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === cancelBtn ? okBtn : cancelBtn).focus() }
  }
  return (
    <Portal mount={appRoot()}>
      <div class="ctl-confirm-backdrop ag-confirm-backdrop" data-testid="agent-stop-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) { e.preventDefault(); if (performance.now() - opened > 500) done(false) } }}>
        <div class="ctl-confirm danger ag-confirm" role="alertdialog" aria-modal="true" aria-labelledby="ag-confirm-title" aria-describedby="ag-confirm-body"
          data-testid="agent-stop-confirm" onKeyDown={onKey}>
          <h2 id="ag-confirm-title">Stop this agent?</h2>
          <p id="ag-confirm-body">
            <span class="ctl-confirm-session" data-testid="agent-stop-who">{[s()?.type, s()?.description].filter(Boolean).join(' · ')}</span>
            <span data-testid="agent-stop-text">{s() ? stopText(s()!, parent()) : ''}</span>
          </p>
          <div class="ctl-confirm-actions">
            <button ref={cancelBtn} type="button" class="btn ctl-confirm-btn" data-testid="agent-stop-cancel" onClick={() => done(false)}>Cancel</button>
            <button ref={okBtn} type="button" class="btn ctl-confirm-btn ok danger" data-testid="agent-stop-ok" onClick={() => done(true)}>Stop the agent</button>
          </div>
        </div>
      </div>
    </Portal>
  )
}
