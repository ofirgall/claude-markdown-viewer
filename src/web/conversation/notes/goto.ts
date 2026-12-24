// Going to a note (cursor-copy-annotate 5.4): from any view to the view it was made in, with whatever hides it opened, and the
// passage in the middle of the uncovered part. When its text is gone the reader is left at the nearest line of the same turn, file
// or agent, and the note says its text has changed.
import { boxOf, frontId, type SurfaceId } from '../cursor/front'
import { reviewHost } from '../cursor/hosts'
import { closeAgentView, isRunOpen, openAgentView, setRawOpen, setRowOpen, setRunOpen, viewAgent } from '../agents/state'
import { closeFile, showFile } from '../files'
import { scrollToTurn, userScroll } from '../nav'
import { closeReview, fileKey, openReview, reviewOpen, setFileUi } from '../review/state'
import { setToolOpen, openFile } from '../ui'
import { barBottom, stable, waitFor } from '../viewport'
import { anchorOf, bufferOf, findRange, nearestSpan, partShown, type Anchor } from './anchor'
import { boundSession, setTextChanged } from './actions'
import { uncovered } from './NoteField'
import type { Note } from './state'

export type GotoResult = 'found' | 'changed' | 'unreachable'

let token = 0

async function showView(a: Anchor, stale: () => boolean): Promise<boolean> {
  if (a.surface === 'review') {
    const open = reviewOpen()
    if (!open || open.scope !== a.scope) openReview({ scope: a.scope!, path: a.path!, ...(a.part ? { agent: a.part } : {}) })
  } else if (a.surface === 'file') {
    if (openFile() !== a.file) {
      if (reviewOpen()) { closeReview(); await waitFor(() => !reviewOpen(), 2000, stale) }
      showFile(a.file!)
    }
  } else if (a.surface === 'agent') {
    if (reviewOpen() || viewAgent() !== a.agent) openAgentView(a.agent!)
  } else {
    // one overlay at a time sits over the conversation
    if (reviewOpen()) closeReview()
    else if (viewAgent()) closeAgentView()
    else if (openFile()) closeFile()
    await waitFor(() => frontId() === 'conversation', 2000, stale)
    const turn = Number(a.from.container.slice(2))
    const session = boundSession()
    if (!session?.state.index?.turns[turn - 1]) return false
    session.ensureLoaded(turn)
    // the list's observers first report where the page is now: a jump in the same frame as an earlier one (`G`) can have
    // the turn unmounted by the older of two reports while it is on screen
    await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())))
    if (stale()) return false
    scrollToTurn(turn, { align: 'start' })
    if (!(await waitFor(() => document.querySelector(`#content section.turn[data-n="${turn}"][data-ready="true"]`), 6000, stale))) return false
  }
  return !stale()
}

/** One step towards having the passage on the page; called until it is found or nothing is left to open. */
function reveal(root: HTMLElement, a: Anchor, quote: string): void {
  const click = (sel: string) => root.querySelector<HTMLElement>(sel)?.click()
  for (const key of a.opens ?? []) setToolOpen(key, true)
  for (const id of a.rows ?? []) setRowOpen(id, true)
  for (const id of a.raw ?? []) setRawOpen(id, true)
  for (const [agent, k] of a.runs ?? []) if (!isRunOpen(agent, k, false)) setRunOpen(agent, k, true)
  if (a.callRaw) {
    const d = root.querySelector<HTMLDetailsElement>(`[data-call="${CSS.escape(a.callRaw)}"] details.call-raw`)
    if (d && !d.open) d.open = true
  }
  if (a.surface === 'conversation') {
    const sec = `section.turn[data-n="${a.from.container.slice(2)}"]`
    if (a.prompt) click(`${sec} .user-prompt.collapsed [data-testid=prompt-more]`)
    if (a.runs) click(`${sec} .ag-earlier`)
  } else if (a.surface === 'agent') click('.ag-earlier')
  else if (a.surface === 'review') {
    const key = fileKey(a.part ? `a:${a.part}` : a.scope!, a.path!)
    setFileUi(key, { collapsed: false, ...(a.edit ? { view: 'edits' as const } : {}) })
    const within = a.part ? `[data-agent-part="${CSS.escape(a.part)}"]` : '.rv-files'
    const sec = root.querySelector<HTMLElement>(`${within} section.rv-file[data-path="${CSS.escape(a.path!)}"]`)
    // a file's diff mounts only near the view
    if (sec && !sec.querySelector('.diff-table')) { reviewHost()?.userMoved(); root.scrollTop += sec.getBoundingClientRect().top - root.getBoundingClientRect().top - 60 }
    sec?.querySelector<HTMLElement>('[data-testid=diff-more], [data-testid=rv-load-omitted]:not(:disabled)')?.click()
    if (a.gap && sec && !findRange(root, bufferOf(root), a, quote)) sec.querySelector<HTMLElement>('[data-testid=gap-all]:not(:disabled)')?.click()
  }
}

/** Put `range` in the middle of what shows of the view. */
async function land(surface: SurfaceId, root: HTMLElement, range: () => Range | null, stale: () => boolean): Promise<void> {
  for (let i = 0; i < 6 && !stale(); i++) {
    const r = range()
    const el = r?.startContainer.parentElement
    if (!r || !el) return
    // sideways first: a long line of code or a wide diff scrolls by itself
    if (i === 0) {
      if (surface === 'conversation') userScroll()
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    }
    const rect = r.getBoundingClientRect()
    const band = uncovered()
    const top = surface === 'conversation' ? barBottom() : band.top + 90
    const want = Math.max(top + 8, (top + band.bottom) / 2 - Math.min(rect.height, band.bottom - top) / 2)
    const d = rect.top - want
    if (Math.abs(d) >= 2) {
      // the reader's move: the review stops keeping its earlier place (a gap just opened would put the view back there)
      if (surface === 'review') reviewHost()?.userMoved()
      if (surface === 'conversation') { userScroll(); window.scrollBy({ top: d, behavior: 'instant' }) } else root.scrollBy({ top: d, behavior: 'instant' })
    }
    await stable(el, stale, 3, 600)
    const after = range()?.getBoundingClientRect()
    if (!after || (after.top >= top - 2 && after.top <= band.bottom - 20 && Math.abs(after.top - rect.top + d) < 4)) return
  }
}

export async function goToNote(note: Note): Promise<GotoResult> {
  const a = anchorOf(note)
  if (!a) return 'unreachable'
  const my = ++token
  const stale = () => my !== token
  if (!(await showView(a, stale))) return 'unreachable'
  let root: HTMLElement | null = null
  let shownSince = 0
  await waitFor(() => {
    root = boxOf(a.surface)
    if (!root || (a.surface !== 'conversation' && frontId() !== a.surface)) return null
    reveal(root, a, note.quote)
    if (findRange(root, bufferOf(root), a, note.quote)) return true
    // rendered in full and still not there: give it a moment (highlighting, late blocks), then call it changed
    if (!partShown(root, a)) { shownSince = 0; return null }
    shownSince ||= performance.now()
    return performance.now() - shownSince > 600
  }, 6000, stale)
  const box = root as HTMLElement | null
  if (stale() || !box) return 'unreachable'
  const range = (): Range | null => {
    const found = findRange(box, bufferOf(box), a, note.quote)
    if (found) return found
    const near = nearestSpan(bufferOf(box), a)
    return near ? near.view.range(near.pos, { line: near.pos.line, col: near.view.text(near.pos.line).length }) : null
  }
  const result: GotoResult = findRange(box, bufferOf(box), a, note.quote) ? 'found' : 'changed'
  setTextChanged(note.id, result === 'changed')
  // the list and the review settle their own scroll first
  await stable(box, stale, 4, 800)
  await land(a.surface, box, range, stale)
  return result
}
