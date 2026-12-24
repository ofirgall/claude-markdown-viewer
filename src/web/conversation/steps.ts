// `]` `[` `}` `{`: step to the next/previous code block or diagram of the conversation, continuing into the
// neighbouring turns by the index counts (design D10). A turn with none is skipped; the target turn is scrolled
// into mount, waited for until it has rendered, and the block is then landed under the stuck prompt bar.
import type { IndexTurn } from '../../shared/model'
import { scrollToTurn, turnTotal, userScroll } from './nav'
import { currentTurn } from './ui'
import { barBottom, sectionEl, waitFor } from './viewport'

export type StepKind = 'code' | 'diagram'
// the index counts cover the prompt and the assistant text, not tool calls
const SEL: Record<StepKind, string> = {
  code: '.user-prompt .code-wrap, .assistant-msg .code-wrap',
  diagram: '.user-prompt .mermaid-block, .assistant-msg .mermaid-block',
}
const countOf = (t: IndexTurn | undefined, k: StepKind): number => (k === 'code' ? t?.counts.code : t?.counts.diagrams) ?? 0

let token = 0
let lastLanded: Element | null = null
/** Any other input ends a step in flight and forgets where the last one landed. */
export function cancelStep(): void { token++; lastLanded = null }

const blocksOf = (sec: Element, k: StepKind): HTMLElement[] => [...sec.querySelectorAll<HTMLElement>(SEL[k])]
const isReady = (sec: HTMLElement | null): sec is HTMLElement => !!sec && sec.dataset.ready === 'true'

/** Scroll so that `b` sits under the stuck bar; re-checked a few times while content above settles. */
function land(b: HTMLElement, my: number, line: number): HTMLElement {
  lastLanded = b
  const put = () => {
    const d = b.getBoundingClientRect().top - line
    if (Math.abs(d) < 2) return false
    userScroll()
    window.scrollBy({ top: d, behavior: 'instant' })
    return true
  }
  put()
  let tries = 0
  const again = () => {
    if (my !== token || !b.isConnected || tries++ >= 4) return
    if (put()) setTimeout(again, 120)
  }
  setTimeout(again, 120)
  return b
}

/** Returns the block landed on. `from` (cursor mode's cursor) makes "next" relative to it instead of the screen. */
export async function stepBlock(turns: readonly IndexTurn[], kind: StepKind, dir: 1 | -1, from?: Node): Promise<HTMLElement | null> {
  const my = ++token
  const line = barBottom() + 6
  const total = turnTotal()
  if (!total) return null
  // the turn holding the landing line
  let n = Math.min(Math.max(1, currentTurn() || 1), total)
  const top = (k: number) => sectionEl(k)?.getBoundingClientRect().top ?? Infinity
  while (n < total && top(n + 1) <= line) n++
  while (n > 1 && top(n) > line) n--
  const at = from && (from.nodeType === 1 ? (from as Element) : from.parentElement)?.closest<HTMLElement>('section.turn')
  if (at) n = Number(at.dataset.n)
  const beyond = (b: HTMLElement) => !!from && !b.contains(from) && !!(from.compareDocumentPosition(b) & (dir > 0 ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING))

  // blocks of this turn past the line
  const cur = sectionEl(n)
  if (cur && cur.dataset.mounted === 'true' && !isReady(cur)) await waitFor(() => isReady(cur), 3000, () => my !== token)
  if (my !== token) return null
  if (isReady(cur)) {
    const list = blocksOf(cur, kind)
    const pick = from
      ? (dir > 0 ? list.find(beyond) : list.findLast(beyond))
      : dir > 0
        ? list.find(b => b !== lastLanded && b.getBoundingClientRect().top > line + 2)
        : list.findLast(b => b !== lastLanded && b.getBoundingClientRect().top < line - 2)
    if (pick) return land(pick, my, line)
  }

  // the neighbouring turns, from the index; the first one with a block of this kind
  for (let m = n + dir; m >= 1 && m <= total; m += dir) {
    const want = countOf(turns[m - 1], kind)
    if (want === 0) continue
    scrollToTurn(m, { align: 'start' })
    const sec = await waitFor(() => {
      const s = sectionEl(m)
      return isReady(s) && blocksOf(s, kind).length >= want ? s : null
    }, 6000, () => my !== token)
    if (my !== token) return null
    const s = sec ?? sectionEl(m)
    const list = s ? blocksOf(s, kind) : []
    if (!list.length) continue // the count and the page disagree: try the next turn
    return land(dir > 0 ? list[0]! : list.at(-1)!, my, line)
  }
  return null
}
