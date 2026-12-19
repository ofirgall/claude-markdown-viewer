// The composer's state and sync (prompt-bridge design D7, D8). The draft is read at focus boundaries and written at
// blur / hidden / window blur / Esc, never per keystroke; a stale write is a conflict the reader resolves.
import { batch, createSignal } from 'solid-js'
import type { Session } from './data/session'
import type { Transport } from './data/transport'

export interface Conflict { mine: string; theirs: string; rev: number }
type Ops = NonNullable<Session['state']['prompt']>['ops']
interface DraftDto { text: string; rev: number; ops?: Ops }

export const [text, setText] = createSignal('')
export const [focused, setFocused] = createSignal(false)
/** the draft changed elsewhere while the reader has unsaved text */
export const [elsewhere, setElsewhere] = createSignal(false)
export const [conflict, setConflict] = createSignal<Conflict | null>(null)
export const [problem, setProblem] = createSignal<string | null>(null)
export const [sending, setSending] = createSignal(false)
/** sends that never entered Claude (dropped or failed), newest last; each says why */
export interface UnsentNote { id: string; preview: string; reason: string }
export const [unsent, setUnsent] = createSignal<UnsentNote[]>([])
export const dismissUnsent = (id: string): void => { setUnsent(l => l.filter(n => n.id !== id)) }

let session: Session | undefined
let transport: Transport | undefined
let rev = 0
let synced = '' // the draft text as last fetched or written: a write of the same text is skipped
let writing: string | null = null
let el: HTMLTextAreaElement | undefined

export const registerField = (t: HTMLTextAreaElement | undefined): void => { el = t }
// the transport adds what the host's writes need (same-origin: the X-MDP header)
const api = (path: string, init: RequestInit = {}) =>
  transport!.fetch(path, { ...init, headers: init.body ? { 'content-type': 'application/json' } : {} })

export const reachable = (): boolean => !gone() && !!session?.state.prompt?.reachable
export const canSteer = (): boolean => !!session?.state.prompt?.ops.steer

let offQueue: (() => void) | undefined
export function initComposer(s: Session, t: Transport): void {
  session = s
  transport = t
  offQueue?.()
  // a send that did not enter: say why, and give the words back when the draft has none of its own
  offQueue = s.onQueueEnded(e => {
    if (e.state === 'entered') return
    const preview = (e.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 120)
    batch(() => {
      setUnsent(l => [...l.filter(n => n.id !== e.id), { id: e.id, preview, reason: e.reason || (e.state === 'failed' ? 'it failed' : 'it was dropped') }].slice(-5))
      if (e.text && !text().trim()) { setText(e.text); setElsewhere(false) }
    })
  })
  s.onDraft(e => {
    setGone(false)
    if (conflict() || writing !== null) return // a write in flight settles it (its echo or a 409 carries the same news)
    if (!focused()) { // unfocused: show the latest
      if (e.rev >= rev) batch(() => { rev = e.rev; synced = e.text; setText(e.text); setElsewhere(false) })
      return
    }
    if (e.rev <= rev) return
    if (e.text === text()) { rev = e.rev; synced = e.text; setElsewhere(false) } else setElsewhere(true) // keep the reader's text; the write will be checked
  })
}

export const [gone, setGone] = createSignal(false)
/** a 404 means the agent went away (the session ended): the composer goes with it */
function agentGone(status: number): boolean {
  if (status !== 404) return false
  setGone(true)
  return true
}

/** Fetch the draft. Takes it as the text unless the reader has typed since the last sync. */
export async function refresh(): Promise<void> {
  if (!session) return
  let r: Response
  try { r = await api('draft') } catch { return }
  if (!r.ok) { agentGone(r.status); return }
  const d = (await r.json()) as DraftDto
  if (conflict()) return
  batch(() => {
    if (text() === synced) { rev = d.rev; synced = d.text; setText(d.text); setElsewhere(false) }
    else if (d.text !== synced) setElsewhere(true) // typed meanwhile and the draft moved: the write will be checked
    else rev = d.rev
  })
}

/** Write the text if it changed since the last fetch. A 409 keeps the reader's text and opens the conflict. */
export async function write(force = false): Promise<void> {
  if (!session || sending() || (conflict() && !force)) return
  const t = force ? conflict()!.mine : text()
  if (!force && (t === synced || writing === t)) return
  writing = t
  try {
    const r = await api('draft', { method: 'POST', keepalive: true, body: JSON.stringify({ text: t, base: force ? conflict()!.rev : rev, ...(force ? { force: true } : {}) }) })
    const d = await r.json().catch(() => ({}))
    if (r.ok) batch(() => { rev = d.rev; synced = t; setText(t); setConflict(null); setElsewhere(false); setProblem(null) })
    else if (r.status === 409) batch(() => { setText(t); setConflict({ mine: t, theirs: d.text ?? '', rev: d.rev }); setElsewhere(false) })
    else if (!agentGone(r.status)) setProblem(`Could not save the draft (${d.message ?? r.status}).`)
  } catch { setProblem('Could not save the draft: the viewer is not reachable.') } finally { writing = null }
}

export const keepMine = (): Promise<void> => write(true)
export function takeTheirs(): void {
  const c = conflict()
  if (!c) return
  batch(() => { rev = c.rev; synced = c.theirs; setText(c.theirs); setConflict(null); setElsewhere(false) })
}

const REASON: Record<string, string> = {
  unsupported: 'The agent cannot do that',
  not_applied: 'The agent did not take it (a dialog may be open, or its box is busy)',
  expired: 'The agent did not answer in time',
  unavailable: 'The agent is not reachable',
  unknown_agent: 'No agent is linked to this session',
  bad_request: 'Nothing to send',
}

/** Send the text as the next prompt (or steer the running turn). Success clears the composer; failure keeps the text. */
export async function send(mode: 'submit' | 'steer'): Promise<void> {
  if (!session || sending()) return
  if (mode === 'steer' && !canSteer()) return
  const t = text()
  if (!t.trim()) return
  setSending(true); setProblem(null)
  try {
    const r = await api('submit', { method: 'POST', body: JSON.stringify({ text: t, mode }) })
    const d = await r.json().catch(() => ({}))
    if (r.ok) batch(() => { rev = d.rev ?? rev; synced = d.text ?? ''; setText(synced); setConflict(null); setElsewhere(false) })
    else setProblem(`${REASON[d.error] ?? `Failed (${r.status})`}${d.message ? `: ${d.message}` : ''}`)
  } catch { setProblem('Could not send: the viewer is not reachable.') } finally { setSending(false) }
}

/** `i` on the page. */
export function focusComposer(): void { el?.focus() }

/** Set the text and put the caret at `caret` (an autocomplete insertion: composer-controls U10, U11); the field keeps its focus. */
export function setTextAt(t: string, caret: number): void {
  setText(t)
  if (!el) return
  if (el.value !== t) el.value = t
  el.setSelectionRange(caret, caret)
}

/** Window-level triggers; returns the disposer. */
export function installComposerSync(): () => void {
  const active = () => !!el && document.activeElement === el
  const onVis = () => { if (!active()) return; if (document.hidden) void write(); else void refresh() }
  const onBlur = () => { if (active()) void write() }
  const onFocus = () => { if (active()) void refresh() }
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  return () => {
    document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('blur', onBlur)
    window.removeEventListener('focus', onFocus)
  }
}

/** Forget everything about the session (the embed's unmount; a mounted conversation starts from a clean composer). */
export function resetDraft(): void {
  batch(() => { setText(''); setFocused(false); setElsewhere(false); setConflict(null); setProblem(null); setSending(false); setGone(false); setUnsent([]) })
  offQueue?.(); offQueue = undefined
  session = undefined; transport = undefined; el = undefined; rev = 0; synced = ''; writing = null
}
