// "Show in conversation" (change-review U4 back links): close the review, go to the edit's turn and open its call (and the
// call's group), then bring the call just under the turn's stuck prompt. Shared by the desktop and the phone review.
import type { Session } from '../data/session'
import { scrollToTurn, userScroll } from '../nav'
import { setToolOpen } from '../ui'
import { barBottom, stable, waitFor } from '../viewport'
import { closeReview, reviewOpen } from './state'

export async function showInConversation(session: Session, n: number, call: string): Promise<void> {
  closeReview()
  await waitFor(() => !reviewOpen(), 2000)
  session.ensureLoaded(n)
  scrollToTurn(n, { align: 'start' })
  const rec = await waitFor(() => { const r = session.state.turns[n]; return r?.state === 'data' ? r : null }, 4000)
  if (!rec) return
  for (const it of rec.turn.items) {
    if (it.kind !== 'tools' || !it.calls.some(c => c.id === call)) continue
    setToolOpen(`g:${it.calls[0]!.id}`, true)
    setToolOpen(`c:${call}`, true)
  }
  const el = await waitFor(() => document.querySelector<HTMLElement>(`[data-call="${CSS.escape(call)}"]`), 4000)
  if (!el) return
  // the list settles its scroll to the turn first; then the call is brought just under the turn's stuck prompt
  await stable(el)
  userScroll()
  window.scrollBy({ top: el.getBoundingClientRect().top - barBottom() - 8, behavior: 'instant' })
  el.querySelector('summary')?.focus({ preventScroll: true })
}
