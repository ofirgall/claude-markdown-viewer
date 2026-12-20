// The agents UI state (subagent-view design "State"): rows', runs' and windows' open state, the agent view's stack and its history
// entry, the list, the stop confirmation and stop requests. Module signals and stores, as ui.ts and controls/state.ts, cleared by
// resetAgentsUi() (registered with resetUi). One overlay and one right panel at a time are enforced here: opening the agent view
// closes the file view, the review and search; the agents list and the pinned files panel unpin each other.
import { batch, createEffect, createRoot, createSignal, on } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import {
  embedded, fileNav, filesPinned, onResetUi, openFile, registerAgentViewDrop, setAgentViewOpen, setFilesPinned, setOpenFile,
} from '../ui'
import { reviewOpen, setReviewOpenSignal } from '../review/state'
import { closeSearch } from '../search/state'

/** Items a run shows first, and how many more "Show earlier steps" adds (U4). */
export const STEP_WINDOW = 40

// ---- rows, runs, windows
/** An agent row's own open state, keyed `a:<call id>`: not `toolOpenOverride`, so expand-all leaves rows closed (U2). */
const [rowOpen, setRowOpenStore] = createStore<Record<string, boolean>>({})
export const isRowOpen = (callId: string): boolean => rowOpen[`a:${callId}`] ?? false
export const setRowOpen = (callId: string, open: boolean): void => { setRowOpenStore(`a:${callId}`, open) }
/** the row's "Task and report (raw)" part, keyed by call id (search opens it, U11) */
const [rawOpen, setRawOpenStore] = createStore<Record<string, boolean>>({})
export const isRawOpen = (callId: string): boolean => rawOpen[callId] ?? false
export const setRawOpen = (callId: string, open: boolean): void => { setRawOpenStore(callId, open) }

/** A run's header disclosure, keyed `<agent>/<k>`; unset: the latest run open, the earlier ones closed. */
const [runOpenStore, setRunOpenStore] = createStore<Record<string, boolean>>({})
export const isRunOpen = (agent: string, k: number, latest: boolean): boolean => runOpenStore[`${agent}/${k}`] ?? latest
export const setRunOpen = (agent: string, k: number, open: boolean): void => { setRunOpenStore(`${agent}/${k}`, open) }

/**
 * Each run's window of steps (U4), keyed `<agent>/<k>`: the index of its first shown item. Fixed when the run first shows (its latest 40
 * items), so steps arriving at the end never push shown ones out above the reader; "Show earlier steps" moves it 40 back.
 */
const [starts, setStarts] = createStore<Record<string, number>>({})
export const windowStart = (agent: string, k: number, len: number): number => starts[`${agent}/${k}`] ?? Math.max(0, len - STEP_WINDOW)
/** Keep the window's start where it is now (called once the run has shown). */
export const fixWindow = (agent: string, k: number, len: number): void => {
  if (starts[`${agent}/${k}`] === undefined) setStarts(`${agent}/${k}`, Math.max(0, len - STEP_WINDOW))
}
export const showEarlierSteps = (agent: string, k: number, len: number): void => {
  setStarts(`${agent}/${k}`, Math.max(0, windowStart(agent, k, len) - STEP_WINDOW))
}

// ---- the agent view and its stack (U5, U6)
export interface ViewEntry { agent: string; /** the view's scrollTop when a nested agent was opened from it */ scrollTop: number }
const [stack, setStack] = createSignal<ViewEntry[]>([])
export const viewStack = stack
/** The agent shown in the view, or null. */
export const viewAgent = (): string | null => stack().at(-1)?.agent ?? null
export const agentOpen = (): boolean => stack().length > 0
/** where the focus was when the view opened: it returns there on close */
let opener: HTMLElement | null = null

interface AgentHistory { mdpAgent?: string[] }
/** the element that had the focus (or `from`), when it is one to give the focus back to */
const focusOf = (from?: HTMLElement | null): HTMLElement | null => {
  if (typeof document === 'undefined') return null
  const a = from ?? document.activeElement
  return a instanceof HTMLElement && a !== document.body ? a : null
}
const hasHistory = () => !embedded() && typeof history !== 'undefined'
const entryIsOurs = () => hasHistory() && Array.isArray((history.state as AgentHistory | null)?.mdpAgent)

function setView(next: ViewEntry[]): void {
  batch(() => { setStack(next); setAgentViewOpen(next.length > 0) })
}

/**
 * Show the agent view on `agent` (from a row, the list, a notice turn). One history entry on the desktop page (a file view's or the
 * review's entry becomes it), none in the embed. Opening closes the file view, the review and search: one overlay at a time.
 */
export function openAgentView(agent: string, from?: HTMLElement | null): void {
  const was = agentOpen()
  if (!was) opener = focusOf(from)
  closeSearch()
  const next: ViewEntry[] = [{ agent, scrollTop: 0 }]
  if (hasHistory()) {
    const st: AgentHistory = { mdpAgent: next.map(e => e.agent) }
    if (was || openFile() !== null || reviewOpen()) history.replaceState(st, '', location.href)
    else history.pushState(st, '', location.href)
  }
  batch(() => {
    if (openFile() !== null) setOpenFile(null)
    if (reviewOpen()) setReviewOpenSignal(null)
    setView(next)
  })
}

/** A nested agent opened from the view: its parent stays on the stack with the scroll position it had (the entry is replaced). */
export function pushAgentView(agent: string, parentScrollTop: number): void {
  const cur = stack()
  if (!cur.length) return openAgentView(agent)
  if (cur.at(-1)!.agent === agent) return
  const next = [...cur.slice(0, -1), { ...cur.at(-1)!, scrollTop: parentScrollTop }, { agent, scrollTop: 0 }]
  if (entryIsOurs()) history.replaceState({ mdpAgent: next.map(e => e.agent) } satisfies AgentHistory, '', location.href)
  setView(next)
}

/** Back one level (the view's back control, Esc): to the parent, or out of the view. Returns the scrollTop to restore, or null when it closed. */
export function popAgentView(): number | null {
  const cur = stack()
  if (cur.length <= 1) { closeAgentView(); return null }
  const next = cur.slice(0, -1)
  if (entryIsOurs()) history.replaceState({ mdpAgent: next.map(e => e.agent) } satisfies AgentHistory, '', location.href)
  setView(next)
  return next.at(-1)!.scrollTop
}

/** Out of the view (back at the root, the browser's Back): through the history when the view has an entry there. */
export function closeAgentView(): void {
  if (!agentOpen()) return
  if (entryIsOurs()) history.back() // popstate closes it
  else finishClose()
}

function finishClose(): void {
  fileNav.backAt = performance.now() // the hashchange Back may cause is not a jump
  setView([])
  const o = opener
  opener = null
  if (o?.isConnected) queueMicrotask(() => o.focus({ preventScroll: true }))
}

/** Close without the history (another overlay takes the entry over): files.ts and review/state.ts call this through ui.ts. */
registerAgentViewDrop(() => { opener = null; setView([]) })

/** Browser Back/Forward move between the conversation and the view's entry. Returns the disposer. */
export function installAgentHistory(): () => void {
  if (!hasHistory()) return () => {}
  const onPop = () => {
    const ids = (history.state as AgentHistory | null)?.mdpAgent
    if (Array.isArray(ids) && ids.length) {
      const cur = stack()
      setView(ids.map((agent, i) => ({ agent, scrollTop: cur[i]?.agent === agent ? cur[i]!.scrollTop : 0 })))
    } else if (agentOpen()) finishClose()
  }
  addEventListener('popstate', onPop)
  return () => removeEventListener('popstate', onPop)
}

// ---- the agents list (U7)
const [listOpen, setListOpenSig] = createSignal(false)
export const agentsListOpen = listOpen
/** where the focus was when the list was opened by key: Esc returns it there */
let listOpener: HTMLElement | null = null
export function setAgentsListOpen(open: boolean, from?: HTMLElement | null): void {
  if (open === listOpen()) return
  if (open) listOpener = focusOf(from)
  batch(() => {
    setListOpenSig(open)
    if (open && filesPinned()) setFilesPinned(false) // one right panel at a time
  })
}
export const toggleAgentsList = (): void => setAgentsListOpen(!listOpen())
/** Close the list and give the focus back to where it was before it opened. */
export function closeAgentsList(): void {
  const o = listOpener
  listOpener = null
  setAgentsListOpen(false)
  if (o?.isConnected) queueMicrotask(() => o.focus({ preventScroll: true }))
}
// pinning the files panel closes the agents list (the panels share the right slot)
createRoot(() => createEffect(on(filesPinned, p => { if (p && listOpen()) setListOpenSig(false) }, { defer: true })))

// ---- stop (agents/StopAgent.tsx)
/** The stop confirmation: the agent and the control that opened it (the focus returns there on Cancel). */
export const [confirming, setConfirming] = createSignal<{ agent: string; opener: HTMLElement | null } | null>(null)
/** The confirmation is open: the page keymap stands down (keys.ts). */
export const confirmOpen = (): boolean => confirming() !== null
export type StopRequest = 'sending' | 'not-running' | 'stopped' | { error: string; status?: number; /** "Try again" is offered */ retry?: boolean }
const [stops, setStopsStore] = createStore<Record<string, StopRequest>>({})
export const stopRequest = (agent: string): StopRequest | undefined => stops[agent]
export const setStopRequest = (agent: string, r: StopRequest | undefined): void => { setStopsStore(agent, r as StopRequest) }

// ---- the jump mark (U15): the call row last revealed
export const [jumped, setJumped] = createSignal<string | null>(null)

/** A fresh page's state (the embed's unmount through resetUi, or a test). */
export function resetAgentsUi(): void {
  batch(() => {
    setRowOpenStore(reconcile({}))
    setRawOpenStore(reconcile({}))
    setRunOpenStore(reconcile({}))
    setStarts(reconcile({}))
    setView([])
    setListOpenSig(false)
    setConfirming(null)
    setStopsStore(reconcile({}))
    setJumped(null)
  })
  opener = null
  listOpener = null
}
onResetUi(resetAgentsUi)
