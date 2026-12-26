// The composer's state and sync (prompt-bridge design D7, D8). The draft is read at focus boundaries and written at
// blur / hidden / window blur / Esc, never per keystroke; a stale write is a conflict the reader resolves.
import { batch, createSignal } from 'solid-js'
import type { Session } from './data/session'
import type { Transport } from './data/transport'
import type { Field } from './field'
import { addReady, clearAttachments, count as attachmentCount, busy as attachmentsBusy, hasFailed, readyIds, resetAttachments } from './attachments/state'
import { withNotes } from './notes/prompt'
import { notes, removeSent, resetNotes } from './notes/state'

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
export interface UnsentNote { id: string; preview: string; reason: string; /** attachments it carried that were not put back (the composer had its own) */ kept?: number }
export const [unsent, setUnsent] = createSignal<UnsentNote[]>([])
export const dismissUnsent = (id: string): void => { setUnsent(l => l.filter(n => n.id !== id)) }

let session: Session | undefined
let transport: Transport | undefined
let rev = 0
let synced = '' // the draft text as last fetched or written: a write of the same text is skipped
let writing: string | null = null
let field: Field | undefined

export const registerField = (f: Field | undefined): void => { field = f }
export const currentField = (): Field | undefined => field
/** The draft replaces the text; what the field itself changes goes through setText. */
const put = (t: string): void => { setText(t); field?.setAll(t) }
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
    // its attachments come back as ready chips (no upload: the ids stay valid), unless the composer holds its own (U10)
    const atts = e.attachments ?? []
    const kept = atts.length && attachmentCount() ? atts.length : 0
    batch(() => {
      setUnsent(l => [...l.filter(n => n.id !== e.id), { id: e.id, preview, reason: e.reason || (e.state === 'failed' ? 'it failed' : 'it was dropped'), ...(kept ? { kept } : {}) }].slice(-5))
      if (e.text && !text().trim()) { put(e.text); setElsewhere(false) }
      if (atts.length && !kept) addReady(atts)
    })
  })
  s.onDraft(e => {
    setGone(false)
    if (conflict() || writing !== null) return // a write in flight settles it (its echo or a 409 carries the same news)
    if (!focused()) { // unfocused: show the latest
      if (e.rev >= rev) batch(() => { rev = e.rev; synced = e.text; put(e.text); setElsewhere(false) })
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
  // keys in flight are in text() first, or the fetched draft would overwrite them
  const settling = field?.settle()
  if (settling) await settling
  if (conflict()) return
  batch(() => {
    if (text() === synced) { rev = d.rev; synced = d.text; put(d.text); setElsewhere(false) }
    else if (d.text !== synced) setElsewhere(true) // typed meanwhile and the draft moved: the write will be checked
    else rev = d.rev
  })
}

/** Write the text if it changed since the last fetch. A 409 keeps the reader's text and opens the conflict. */
export async function write(force = false): Promise<void> {
  const idle = () => !!session && !sending() && (!conflict() || force)
  if (!idle()) return
  // awaited only when it has to be: on blur and page close the request leaves inside the event's handler
  const settling = field?.settle()
  if (settling) { await settling; if (!idle()) return }
  const t = force ? conflict()!.mine : text()
  if (!force && (t === synced || writing === t)) return
  writing = t
  try {
    const r = await api('draft', { method: 'POST', keepalive: true, body: JSON.stringify({ text: t, base: force ? conflict()!.rev : rev, ...(force ? { force: true } : {}) }) })
    const d = await r.json().catch(() => ({}))
    // a field that owns the text may have gone on since: only `keep mine` puts it back
    const back = () => { if (force || !field?.owns) put(t) }
    if (r.ok) batch(() => { rev = d.rev; synced = t; back(); setConflict(null); setElsewhere(false); setProblem(null) })
    else if (r.status === 409) batch(() => { back(); setConflict({ mine: t, theirs: d.text ?? '', rev: d.rev }); setElsewhere(false) })
    else if (!agentGone(r.status)) setProblem(`Could not save the draft (${d.message ?? r.status}).`)
  } catch { setProblem('Could not save the draft: the viewer is not reachable.') } finally { writing = null }
}

/** the rev a write now would be based on */
export const draftBase = (): number => rev
/** A write the daemon made with nvim's keys (D5): what it saved, or the conflict it met. */
export function noteSaved(s: { rev: number } | { error: string; text?: string; rev?: number }, t: string): void {
  if (!('error' in s)) batch(() => { rev = s.rev; synced = t; setConflict(null); setElsewhere(false) })
  else if (s.error === 'conflict') setConflict({ mine: t, theirs: s.text ?? '', rev: s.rev ?? rev })
}
/** The page is closing with keys nvim never answered: write what they would have typed. */
export function saveOnClose(t: string): void {
  if (!session || conflict() || t === synced) return
  void api('draft', { method: 'POST', keepalive: true, body: JSON.stringify({ text: t, base: rev }) }).catch(() => {})
}

export const keepMine = (): Promise<void> => write(true)
export function takeTheirs(): void {
  const c = conflict()
  if (!c) return
  batch(() => { rev = c.rev; synced = c.theirs; put(c.theirs); setConflict(null); setElsewhere(false) })
}

const REASON: Record<string, string> = {
  unsupported: 'The agent cannot do that',
  not_applied: 'The agent did not take it (a dialog may be open, or its box is busy)',
  expired: 'The agent did not answer in time',
  unavailable: 'The agent is not reachable',
  unknown_agent: 'No agent is linked to this session',
  bad_request: 'Nothing to send',
}

/** A slash command cannot take attachments (the daemon refuses it too): the text, after leading spaces, starts with `/`. */
export const isCommandText = (t: string): boolean => t.trimStart().startsWith('/')

/** Why the composer cannot send now, for the Send button's note; null when it can (or has simply nothing to send). */
export function blocked(): string | null {
  if (!attachmentCount()) return null
  if (hasFailed()) return 'Remove or retry the failed attachment to send'
  if (isCommandText(text())) return "Commands can't take attachments"
  return null
}
/** There is something to send: text, or at least one attachment or note. */
export const sendable = (): boolean => !!text().trim() || attachmentCount() > 0 || notes().length > 0
/** A command goes as typed, so the notes stay for the next prompt (cursor-copy-annotate D11): the composer says so. */
export const notesWait = (): boolean => notes().length > 0 && isCommandText(text())

/** A send pressed while attachments were still uploading (U9): it goes when they are all ready; a failure calls it off. */
export const [waitingSend, setWaitingSend] = createSignal<'submit' | 'steer' | null>(null)

/**
 * Send the text, with the composer's attachments and the reader's notes, as the next prompt (or steer the running turn).
 * Success clears the text, the chips and the notes sent; failure keeps all. Only the typed text is ever the draft: the
 * notes are added to what is submitted and nowhere else. With attachments still uploading the send waits for them (U9); with one failed, or
 * on a slash command, it does not go.
 */
export async function send(mode: 'submit' | 'steer'): Promise<void> {
  if (!session || sending()) return
  const settling = field?.settle()
  if (settling) { await settling; if (!session || sending()) return }
  if (mode === 'steer' && !canSteer()) return
  const t = text()
  const n = attachmentCount()
  if (!sendable()) return
  if (blocked()) return
  if (n && attachmentsBusy()) { setWaitingSend(mode); return }
  setWaitingSend(null)
  const ids = readyIds()
  // copies: what was sent, whatever happens to the list while the request is in flight
  const sent = isCommandText(t) ? [] : notes().map(x => ({ ...x }))
  const body = withNotes(t, sent)
  setSending(true); setProblem(null)
  try {
    // `text` always present with attachments, also empty, so the daemon never substitutes the draft (D8)
    const r = await api('submit', { method: 'POST', body: JSON.stringify(ids.length ? { text: body, mode, attachments: ids } : { text: body, mode }) })
    const d = await r.json().catch(() => ({}))
    if (r.ok) batch(() => { rev = d.rev ?? rev; synced = d.text ?? ''; put(synced); setConflict(null); setElsewhere(false); if (ids.length) clearAttachments(); removeSent(sent) })
    else if (d.reason && d.message) setProblem(String(d.message))
    else setProblem(`${REASON[d.error] ?? `Failed (${r.status})`}${d.message ? `: ${d.message}` : ''}`)
  } catch { setProblem('Could not send: the viewer is not reachable.') } finally { setSending(false) }
}

/** `i` on the page. */
export function focusComposer(): void { field?.focus() }

/** Window-level triggers; returns the disposer. */
export function installComposerSync(): () => void {
  const active = () => !!field && document.activeElement === field.el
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
  batch(() => { setText(''); setFocused(false); setElsewhere(false); setConflict(null); setProblem(null); setSending(false); setGone(false); setUnsent([]); setWaitingSend(null) })
  resetAttachments() // uploads stop, thumbnails are released (the reload copy stays)
  resetNotes() // the reload copy stays
  offQueue?.(); offQueue = undefined
  session = undefined; transport = undefined; field = undefined; rev = 0; synced = ''; writing = null
}
