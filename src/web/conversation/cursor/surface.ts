// The four views as cursor mode sees them (D2): where the text is, which part of the screen is uncovered, how to scroll, and how to
// bring up text that is not rendered. The front one is front.ts's.
import { scrollToTurn, setFollow, turnTotal, userScroll } from '../nav'
import { stepBlock } from '../steps'
import type { Session } from '../data/session'
import { barBottom, barTop, headerH, sectionEl, waitFor } from '../viewport'
import { boxOf, frontId, type SurfaceId } from './front'
import { reviewHost } from './hosts'

export interface Band { top: number; bottom: number }
export type Cancelled = () => boolean

export interface Surface {
  id: SurfaceId
  /** where text and targets are looked for, and what scrolls it */
  root(): HTMLElement | null
  /** the uncovered part of the screen; `at` an element says which bars stick over it */
  band(at?: Element | null): Band
  scrollBy(dy: number): void
  scrollTop(): number
  /** render the neighbour of the rendered text; false when there is none */
  extend?(dir: 1 | -1, cancelled: Cancelled): Promise<boolean>
  /** bring up the first or last of the text */
  ends?(which: 'first' | 'last', cancelled: Cancelled): Promise<void>
  /** `]` `[`: the next code block or hunk from `from`; null when the surface leaves it to the text */
  step?(dir: 1 | -1, from: Element): Promise<Element | null>
}

/** the top of whatever covers the bottom of the screen: the composer, the status line, an ask's banner */
function floor(): number {
  let y = window.innerHeight
  for (const el of document.querySelectorAll('.composer, .status-strip, .ask-banner')) {
    const r = el.getBoundingClientRect()
    if (r.height && r.top < y && r.bottom > window.innerHeight / 2) y = r.top
  }
  return y
}

export const turnReady = (n: number): boolean => {
  const s = sectionEl(n)
  return !!s && s.dataset.mounted === 'true' && s.dataset.ready === 'true'
}

/** Make turn `n` readable, scrolling to it only when it is not rendered. False when cancelled or it never came. */
export async function renderTurn(n: number, align: 'start' | 'end', cancelled: Cancelled): Promise<boolean> {
  if (turnReady(n)) return true
  if (sectionEl(n)?.dataset.mounted !== 'true') {
    userScroll()
    scrollToTurn(n, { align })
  }
  return !!(await waitFor(() => turnReady(n), 6000, cancelled))
}

function conversation(session: Session): Surface {
  return {
    id: 'conversation',
    root: () => boxOf('conversation'),
    band(at) {
      // the stuck prompt covers a turn's text once the turn's start is above the top line
      const sec = at?.closest('section.turn')
      const covered = sec && !at!.closest('.user-prompt') && sec.getBoundingClientRect().top < barTop()
      return { top: covered || (!at && document.querySelector('section.turn.stuck')) ? barBottom() : headerH(), bottom: floor() }
    },
    scrollBy(dy) { userScroll(); window.scrollBy({ top: dy, behavior: 'instant' }) },
    scrollTop: () => window.scrollY,
    async ends(which, cancelled) {
      const n = which === 'first' ? 1 : turnTotal()
      userScroll()
      scrollToTurn(n, { align: which === 'first' ? 'start' : 'end' })
      // `gg` leaves follow off; `G` may turn it on, as the reader reaching the end does
      if (which === 'first') setFollow(false)
      await waitFor(() => turnReady(n), 6000, cancelled)
    },
    step: (dir, from) => stepBlock(session.state.index?.turns ?? [], 'code', dir, from),
  }
}

/** a view that scrolls its own box under a bar of its own */
function boxed(id: SurfaceId, bar: string, onScroll: () => void = () => {}): Surface {
  const box = () => boxOf(id)
  return {
    id,
    root: box,
    band() {
      const b = box()?.getBoundingClientRect()
      const head = box()?.querySelector(bar)?.getBoundingClientRect()
      return { top: head?.height ? head.bottom : (b?.top ?? 0), bottom: Math.min(b?.bottom ?? window.innerHeight, floor()) }
    },
    scrollBy(dy) { onScroll(); box()?.scrollBy({ top: dy, behavior: 'instant' }) },
    scrollTop: () => box()?.scrollTop ?? 0,
  }
}

const hasText = (s: Element): boolean => !!s.querySelector('tr.dl')

function review(): Surface {
  const base = boxed('review', '.rv-bar', () => reviewHost()?.userMoved())
  const files = () => [...(base.root()?.querySelectorAll<HTMLElement>('section.rv-file:not(.collapsed)') ?? [])]
  /** scroll a file into the view so it mounts, and wait for its rows (or for it to say it has none) */
  async function show(s: HTMLElement, dir: 1 | -1, cancelled: Cancelled): Promise<boolean> {
    const band = base.band()
    const r = s.getBoundingClientRect()
    if (r.top > band.bottom || r.bottom < band.top) base.scrollBy(dir > 0 ? r.top - (band.top + (band.bottom - band.top) / 2) : r.bottom - (band.top + (band.bottom - band.top) / 2))
    return !!(await waitFor(() => hasText(s), 2000, cancelled))
  }
  return {
    ...base,
    band(at) {
      const b = base.band()
      // without an element: the file the top of the view is in
      const sec = at ? at.closest('section.rv-file') : [...(base.root()?.querySelectorAll('section.rv-file') ?? [])].find(s => s.getBoundingClientRect().bottom > b.top)
      const head = sec?.querySelector('.rv-fhead')
      if (head && sec!.getBoundingClientRect().top < b.top) b.top += head.getBoundingClientRect().height
      return b
    },
    async extend(dir, cancelled) {
      const all = files()
      // the rendered files around the cursor are contiguous: the neighbour of their edge
      const withText = all.map(hasText)
      let i = dir > 0 ? withText.lastIndexOf(true) : withText.indexOf(true)
      if (i < 0) return false
      for (i += dir; i >= 0 && i < all.length; i += dir) {
        if (await show(all[i]!, dir, cancelled)) return true
        if (cancelled()) return false
      }
      return false
    },
    async ends(which, cancelled) {
      const all = files()
      if (which === 'last') all.reverse()
      for (const s of all) {
        base.scrollBy(which === 'first' ? -1e7 : 1e7)
        if (await show(s, which === 'first' ? 1 : -1, cancelled) || cancelled()) return
      }
    },
    step: async (dir, from) => (await reviewHost()?.step(dir, from)) ?? null,
  }
}

export function createSurfaces(session: Session): () => Surface {
  const all: Record<SurfaceId, Surface> = {
    conversation: conversation(session),
    review: review(),
    file: boxed('file', '.fv-bar'),
    agent: boxed('agent', '.av-bar'),
  }
  return () => all[frontId()]
}
