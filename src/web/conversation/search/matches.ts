// Finding the query in the DOM of a mounted turn and marking it. Text hits are Ranges, painted with the CSS Custom
// Highlight API (no DOM change, so the keyed Markdown blocks stay as they are); without it, text is wrapped in
// <mark> and unwrapped again. A diagram is matched by its source and outlined as one hit.
import type { SearchKind } from '../../../shared/model'
import { yieldTask } from '../viewport'

export interface Match {
  kind: SearchKind
  /** the text of a text hit */
  range?: Range
  /** the diagram of a diagram hit */
  block?: HTMLElement
}

export const hasHighlights = (): boolean => typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined'

/**
 * Parts of a turn that are not its text, for search and for the cursor (cursor/buffer.ts, D3): the stuck bar, skeletons, buttons, badges,
 * part titles, diagrams.
 */
export const NON_TEXT = '.sticky-prompt, .turn-skeleton, .code-lang, button, .call-part-title, .call-loading, .call-truncated, .mermaid-block, script, style, .turn-sentinel, .ag-stop-wrap'

/**
 * What search skips. Diagrams are matched by source instead. An opened agent's own steps (`.ag-runs`) are not searched either
 * (subagent-view U11): only its call's task and report, in its raw part.
 */
const SKIP = `${NON_TEXT}, .ag-runs`

function kindOf(el: Element): SearchKind | null {
  if (el.closest('details.tool-group, .ag-raw')) return 'tools'
  if (el.closest('.code-wrap')) return 'code'
  if (el.closest('.user-prompt')) return 'prompts'
  if (el.closest('.assistant-msg')) return 'responses'
  return null
}

const BUDGET_MS = 10

/** An image chip cuts a prompt's text into several nodes (terminal-prompt-images D9): are these two one run of text? */
function chipJoined(a: Text, b: Text): boolean {
  const outer = (t: Text): Node => (t.parentElement?.classList.contains('img-chip') ? t.parentElement : t)
  const x = outer(a), y = outer(b)
  return (x !== a || y !== b) && x.nextSibling === y
}

/** The place of offset `i` of the joined text of `run`; an end belongs to the node it closes. */
function spot(run: Text[], i: number, end: boolean): [Text, number] {
  let k = 0
  while (k < run.length - 1 && (end ? i > run[k]!.length : i >= run[k]!.length)) i -= run[k++]!.length
  return [run[k]!, i]
}

/** The matches of `q` (lower-case) in one section, in document order. Cut into short tasks; `stale()` aborts. */
export async function findMatches(sec: Element, q: string, want: ReadonlySet<SearchKind>, stale: () => boolean = () => false): Promise<Match[]> {
  const out: Match[] = []
  const walker = document.createTreeWalker(sec, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.nodeType === 1 ? ((n as Element).matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT),
  })
  let t0 = performance.now()
  for (let n = walker.nextNode() as Text | null, next: Text | null = null; n; n = next) {
    const run = [n]
    for (next = walker.nextNode() as Text | null; next && chipJoined(run[run.length - 1]!, next); next = walker.nextNode() as Text | null) run.push(next)
    if (performance.now() - t0 > BUDGET_MS) {
      await yieldTask()
      if (stale()) return out
      t0 = performance.now()
    }
    const data = run.map(t => t.data).join('')
    if (data.length < q.length) continue
    const low = data.toLowerCase()
    if (low.length !== data.length) continue // a case mapping that changes length: offsets would not line up
    let i = low.indexOf(q)
    if (i < 0) continue
    const kind = n.parentElement && kindOf(n.parentElement)
    if (!kind || !want.has(kind)) continue
    for (; i >= 0; i = low.indexOf(q, i + q.length)) {
      const r = document.createRange()
      r.setStart(...spot(run, i, false))
      r.setEnd(...spot(run, i + q.length, true))
      out.push({ kind, range: r })
    }
  }
  if (want.has('diagrams')) {
    for (const b of sec.querySelectorAll<HTMLElement>('.mermaid-block[data-source]')) {
      if (b.closest('details.tool-group, .ag-runs')) continue
      if ((b.dataset.source ?? '').toLowerCase().includes(q)) out.push({ kind: 'diagrams', block: b })
    }
    out.sort((a, b) => position(a).compareBoundaryPoints(Range.START_TO_START, position(b)))
  }
  return out
}

const positions = new WeakMap<Match, Range>()
function position(m: Match): Range {
  if (m.range) return m.range
  let r = positions.get(m)
  if (!r) { r = document.createRange(); r.selectNode(m.block!); positions.set(m, r) }
  return r
}

export const rectOf = (m: Match): DOMRect => (m.block ?? m.range!).getBoundingClientRect()

// ---- painting
const fallbackMarks: HTMLElement[] = []

/** Unwrap the <mark>s of the fallback. Call before finding matches again: the Ranges of a pass die with them. */
export function clearFallbackMarks(): void {
  for (const m of fallbackMarks) {
    const parent = m.parentNode
    if (!parent) continue
    m.replaceWith(document.createTextNode(m.textContent ?? ''))
    parent.normalize()
  }
  fallbackMarks.length = 0
}

export function clearMarks(): void {
  if (hasHighlights()) { CSS.highlights.delete('search-hit'); CSS.highlights.delete('search-current') }
  clearFallbackMarks()
  for (const b of document.querySelectorAll('.search-hit-block')) b.classList.remove('search-hit-block', 'current')
}

/** Paints `matches` (all of them) and `cur` (the current one, if any). */
export function paint(matches: readonly Match[], cur: Match | undefined): void {
  if (hasHighlights()) { CSS.highlights.delete('search-hit'); CSS.highlights.delete('search-current') }
  for (const b of document.querySelectorAll('.search-hit-block')) b.classList.remove('search-hit-block', 'current')
  const ranges = matches.filter(m => m.range && m !== cur).map(m => m.range!)
  for (const m of matches) if (m.block) m.block.classList.add('search-hit-block')
  if (cur?.block) cur.block.classList.add('search-hit-block', 'current')
  if (hasHighlights()) {
    if (ranges.length) CSS.highlights.set('search-hit', new Highlight(...ranges))
    if (cur?.range) {
      const h = new Highlight(cur.range)
      h.priority = 1
      CSS.highlights.set('search-current', h)
    }
    return
  }
  // fallback: wrap each range's text (back to front, so earlier offsets stay valid)
  const all = matches.filter(m => m.range)
  for (let i = all.length - 1; i >= 0; i--) {
    const m = all[i]!
    const mark = document.createElement('mark')
    mark.className = m === cur ? 'search-hit current' : 'search-hit'
    try { m.range!.surroundContents(mark) } catch { continue }
    fallbackMarks.push(mark)
  }
}
