// Pending asks on the desktop page (mobile-viewer 5.1): which ask the form shows, answering it, and how it ends.
// The asks themselves live in the session (data/session.ts); this is the page's view state.
import { createEffect, createSignal } from 'solid-js'
import type { Ask, AskBy, AskDone } from '../../../shared/ask-protocol'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'

export const [formOpen, setFormOpen] = createSignal(false)
/** a form that was closed by another surface's answer, kept briefly with its note (the spec: "showing briefly") */
export const [ended, setEnded] = createSignal<{ ask: Ask; note: string } | null>(null)
export const [sending, setSending] = createSignal(false)
export const [error, setError] = createSignal<string | null>(null)
const [wanted, setWanted] = createSignal<string | null>(null)
const [sent, setSent] = createSignal<ReadonlySet<string>>(new Set())

const [sessionSig, setSession] = createSignal<Session | undefined>() // a signal: the banner is rendered before initAsks runs
let transport: Transport | undefined
/** which surface this view is: what its answers say they came from, and the one whose own answer needs no note */
let surface: AskBy = 'desktop'
const seen = new Map<string, Ask>() // so an `ask-done` can name the ask the form was showing
const NOTE_MS = 1500

/** The asks to show, oldest first; one whose answer this page already sent is no longer pending. */
export const pending = (): Ask[] => (sessionSig()?.state.asks ?? []).filter(a => !sent().has(a.id))
export const current = (): Ask | undefined => {
  const l = pending()
  return l.find(a => a.id === wanted()) ?? l[0]
}
export const position = (): { i: number; n: number } => ({ i: Math.max(0, pending().findIndex(a => a.id === current()?.id)), n: pending().length })

/** Set while something else owns `Enter` (cursor mode): the key opens no ask and the banner names none (D12). */
export const [askKeyOff, setAskKeyOff] = createSignal(false)
/** Whether the focused element does something with `Enter` itself, so the page's ask key leaves it alone (D12). */
export const takesEnter = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.isContentEditable || !!t.closest('a,button,summary,input,select,textarea,[role=button],[role=link],[role=checkbox],[role=radio]'))

export function openForm(): void {
  if (!pending().length) return
  setError(null)
  setFormOpen(true)
}
/** Open the form on the ask with this id (stepping to it among several); false when no open ask has it. */
export function openAsk(id: string): boolean {
  if (!pending().some(a => a.id === id)) return false
  setWanted(id)
  openForm()
  return true
}
/** Esc or ✕: the ask stays open and the banner stays. */
export function closeForm(): void {
  setFormOpen(false)
  setEnded(null)
  setError(null)
}
/** Step to the previous or next of several open asks. */
export function step(by: 1 | -1): void {
  const l = pending()
  const i = l.findIndex(a => a.id === current()?.id)
  const n = l[(i + by + l.length) % l.length]
  if (n) { setWanted(n.id); setError(null) }
}

const where: Record<AskBy, string> = { terminal: 'computer', phone: 'phone', desktop: 'page' }
export function noteFor(e: AskDone): string {
  if (/cancel|interrupt/i.test(e.outcome ?? '')) return 'This ask was cancelled'
  if (/session|end/i.test(e.outcome ?? '')) return 'The session ended'
  return `Answered on the ${where[e.by]}`
}

/** Call from a component (it owns the effect); returns the disposer. */
export function initAsks(s: Session, t: Transport, by: AskBy = 'desktop'): () => void {
  setSession(s)
  surface = by
  transport = t
  createEffect(() => { for (const a of s.state.asks) seen.set(a.id, a) }) // so an `ask-done` can name the ask (the store drops it first)
  const stop = s.onAskDone(e => {
    const shown = formOpen() && current()?.id === e.id ? seen.get(e.id) : undefined
    seen.delete(e.id)
    if (shown && e.by !== surface) {
      setEnded({ ask: shown, note: noteFor(e) })
      setTimeout(() => { if (ended()?.ask.id === e.id) { setEnded(null); if (!pending().length) setFormOpen(false) } }, NOTE_MS)
    } else if (!pending().length) setFormOpen(false)
  })
  return () => { stop(); setSession(undefined); transport = undefined; seen.clear(); setFormOpen(false); setEnded(null); setSent(new Set<string>()); setWanted(null) }
}

const FAIL: Record<number, string> = {
  409: 'Already answered elsewhere.',
  410: 'This ask is closed.',
  503: 'The agent is not listening for an answer. Try again, or answer on the computer.',
  400: 'The answer was not accepted.',
}
/** POST the answer. 200 closes the form (the `ask-done` follows); 409, 410 and the rest are shown in the form. */
export async function answer(ask: Ask, value: unknown): Promise<void> {
  if (!transport || sending()) return
  setSending(true); setError(null)
  try {
    const r = await transport.fetch(`asks/${encodeURIComponent(ask.id)}/answer`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ answer: value, from: surface }) })
    if (r.ok) {
      setSent(new Set([...sent(), ask.id]))
      if (pending().length === 0) closeForm()
      else setError(null)
    } else setError(FAIL[r.status] ?? `Failed (${r.status}).`)
  } catch { setError('Could not send: the viewer is not reachable.') } finally { setSending(false) }
}
