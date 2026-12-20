// "Show call" (U15): go to the call that started an agent. Walk `parent` to the outermost agent, close the overlay, scroll to its main
// turn, wait for the turn to render, land the outermost row under the stuck prompt bar and mark it. On the desktop the outer rows a
// nested agent needs are opened within the inline limit (with the run of a parent that holds the nested call, when it has several), and
// the deepest row shown is marked; on the phone it only scrolls and marks.
import { createRoot } from 'solid-js'
import type { AgentIndex, AgentSummary, Turn } from '../../../shared/model'
import type { Session } from '../data/session'
import { isPhone } from '../layout'
import { scrollToTurn, userScroll } from '../nav'
import { appRoot, setToolOpen } from '../ui'
import { barBottom, sectionEl, stable, waitFor } from '../viewport'
import { closeReview, reviewOpen } from '../review/state'
import { closeAgentView, isRunOpen, openAgentView, setAgentsListOpen, setJumped, setRowOpen, setRunOpen } from './state'

const MARK_MS = 1200
let token = 0
let markTimer: ReturnType<typeof setTimeout> | undefined

/** The chain from the outermost agent to `id` (outermost first), as far as the table knows it. */
export function chainOf(agents: Record<string, AgentSummary>, id: string): AgentSummary[] {
  const out: AgentSummary[] = []
  const seen = new Set<string>()
  for (let a = agents[id]; a && !seen.has(a.id); a = a.parent ? agents[a.parent] : undefined) { seen.add(a.id); out.unshift(a) }
  return out
}

const rowEl = (call: string): HTMLElement | null => appRoot().querySelector<HTMLElement>(`#content [data-agent-call="${CSS.escape(call)}"]`)

function mark(call: string): void {
  setJumped(call)
  clearTimeout(markTimer)
  // under reduced motion the mark is an outline that stays until the next key or tap (design "Motion")
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    const off = () => { setJumped(null); removeEventListener('keydown', off); removeEventListener('pointerdown', off) }
    addEventListener('keydown', off, { once: true })
    addEventListener('pointerdown', off, { once: true })
  } else markTimer = setTimeout(() => setJumped(null), MARK_MS)
}

/** Scroll so that `el` sits just under the stuck prompt bar; re-checked while the content above settles (as steps.ts lands). */
async function land(el: HTMLElement, my: number): Promise<void> {
  const line = barBottom() + 6
  for (let i = 0; i < 6 && my === token && el.isConnected; i++) {
    const d = el.getBoundingClientRect().top - line
    if (Math.abs(d) < 2) { await stable(el, () => my !== token, 3, 600); if (Math.abs(el.getBoundingClientRect().top - line) < 2) return; continue }
    userScroll()
    window.scrollBy({ top: d, behavior: 'instant' })
    await stable(el, () => my !== token, 3, 600)
  }
}

export async function revealAgent(session: Session, id: string): Promise<boolean> {
  const my = ++token
  const chain = chainOf(session.agents.state.agents, id)
  const outer = chain[0]
  if (!outer || outer.turn === undefined) return false
  closeAgentView()
  if (isPhone()) setAgentsListOpen(false)
  // the rows a nested agent needs, within the inline limit (the desktop only)
  const limit = isPhone() ? 0 : 2
  const open = chain.slice(0, Math.min(chain.length - 1, limit))
  for (const a of open) setRowOpen(a.call, true)
  scrollToTurn(outer.turn, { align: 'start' })
  const n = outer.turn
  const row = await waitFor(() => { const s = sectionEl(n); return s?.dataset.ready === 'true' ? rowEl(outer.call) : null }, 6000, () => my !== token)
  if (!row || my !== token) return false
  await land(row, my)
  if (my !== token) return false
  // the deepest row of the chain that renders (the nested runs load first); a parent with several runs gets the run that holds the
  // nested call opened, as an earlier run starts closed (live check bug 6)
  let target = outer.call
  let targetEl: HTMLElement = row
  for (let i = 1; i <= Math.min(limit, chain.length - 1); i++) {
    const a = chain[i]!
    await openRunHolding(session, chain[i - 1]!.id, a.call, () => my !== token)
    const el = await waitFor(() => rowEl(a.call), 2000, () => my !== token)
    if (!el) break
    target = a.call
    targetEl = el
  }
  if (my !== token) return false
  mark(target)
  // a nested row that opening the runs left out of view is landed in its turn
  if (targetEl !== row) {
    const r = targetEl.getBoundingClientRect()
    if (r.top < barBottom() || r.top > innerHeight * 0.75) await land(targetEl, my)
  }
  return true
}

/** Run `fn` in a root of its own while `parent`'s index or one of its runs is fetched for a moment; the root is disposed after. */
function holding<T>(fn: () => T): { value: T; dispose: () => void } {
  return createRoot(dispose => ({ value: fn(), dispose }))
}

/** The run of `parent` whose steps hold the call `call`, opened when it is not already (only for an agent of several runs). */
async function openRunHolding(session: Session, parent: string, call: string, cancelled: () => boolean): Promise<void> {
  const ag = holding(() => session.agents.useAgent(() => parent))
  const idx = await waitFor((): AgentIndex | null => { const r = session.agents.state.index[parent]; return r?.state === 'data' ? r.value : null }, 4000, cancelled)
  ag.dispose()
  if (!idx || idx.runList.length <= 1 || cancelled()) return
  const latest = idx.runList.at(-1)!.n
  const holds = (t: Turn) => t.items.some(it => it.kind === 'tools' && it.calls.some(c => c.id === call))
  // newest first: a run already open is checked before an earlier, closed one is fetched
  for (const r of [...idx.runList].reverse()) {
    const key = `${parent}/${r.n}`
    const run = holding(() => session.agents.useRun(() => parent, () => r.n))
    const rec = await waitFor(() => { const x = session.agents.state.runs[key]; return x?.state === 'data' || x?.state === 'error' || x?.state === 'missing' ? x : null }, 4000, cancelled)
    run.dispose()
    if (cancelled()) return
    if (rec?.state === 'data' && holds(rec.value)) {
      if (!isRunOpen(parent, r.n, r.n === latest)) setRunOpen(parent, r.n, true)
      return
    }
  }
}

/** "Show in conversation" on an agent's part of the review (U16, live check bug 7): close the review, then go to the agent's call. */
export async function revealAgentFromReview(session: Session, id: string): Promise<boolean> {
  closeReview()
  if (!(await waitFor(() => !reviewOpen(), 2000))) return false
  return revealAgent(session, id)
}

/**
 * "Show in conversation" on an agent's edit in the review (U16): close the review, reveal the agent's call, open the agent (in place
 * within the inline limit, else its view), open the call's group and the call in the agent's steps, and bring it into view.
 */
export async function revealAgentCall(session: Session, id: string, call: string): Promise<void> {
  const my = token + 1
  closeReview()
  await waitFor(() => !reviewOpen(), 2000)
  if (!(await revealAgent(session, id))) return
  const s = session.agents.state.agents[id]
  if (!s || my !== token) return
  const row = rowEl(s.call)
  if (row && !row.classList.contains('deep') && !isPhone()) setRowOpen(s.call, true)
  else openAgentView(id)
  // every run open, so the run holding the call is fetched and shown
  const idx = await waitFor(() => { const r = session.agents.state.index[id]; return r?.state === 'data' ? r.value : null }, 4000, () => my !== token)
  if (!idx) return
  for (const r of idx.runList) setRunOpen(id, r.n, true)
  const group = await waitFor(() => {
    for (const r of idx.runList) {
      const rec = session.agents.state.runs[`${id}/${r.n}`]
      if (rec?.state !== 'data') continue
      for (const it of rec.value.items) if (it.kind === 'tools' && it.calls.some(c => c.id === call)) return it.calls[0]!.id
    }
    return null
  }, 4000, () => my !== token)
  if (!group) return
  setToolOpen(`g:${group}`, true)
  setToolOpen(`c:${call}`, true)
  const el = await waitFor(() => appRoot().querySelector<HTMLElement>(`[data-call="${CSS.escape(call)}"]`), 4000, () => my !== token)
  if (!el) return
  await stable(el, () => my !== token, 3, 600)
  el.scrollIntoView({ block: 'center', behavior: 'instant' })
  el.querySelector('summary')?.focus({ preventScroll: true })
}
