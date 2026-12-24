// The text model of cursor mode (D3): a surface's mounted DOM read as text lines. A line is one block of prose (paragraph, heading,
// a list item's own text, table row), one source line of a `pre`, one tool call's line or one diff code cell. Each keeps the text
// nodes behind it, so `{line, col}` converts to `{node, offset}` and back. Built per container (turn, file, document) and cached
// until a mutation under it. Nothing here changes the DOM.
import { NON_TEXT } from '../search/matches'

/** `col` counts UTF-16 units; motions move it by grapheme. */
export interface Pos { line: number; col: number }
export type Side = 'l' | 'r'
export type LineKind = 'prose' | 'code' | 'diff' | 'li' | 'row' | 'call'

/** What the motions, objects and lookups need of a text (D4). */
export interface Lines {
  count: number
  text(i: number): string
  /** a paragraph boundary lies between lines i-1 and i (a change of block); true at both ends */
  blankBetween(i: number): boolean
  /** lines with the same value are one container for brackets: a code block, a paragraph, a diff hunk's side */
  group(i: number): unknown
}

/** `len` chars of a line from `col` are the DOM positions `off..off+len` of `node` (a <br> is one char of its parent). */
interface Seg { col: number; len: number; node: Node; off: number }
interface Point { node: Node; offset: number }

export interface Line {
  text: string
  kind: LineKind
  /** the element whose lines belong together: the pre, the outermost list, the table, the paragraph */
  block: Element
  group: unknown
  /** the turn section, file section or root this line was built in */
  container: Element
  side?: Side
  segs: Seg[]
  /** where the line is when it has no segments (an empty line of code) */
  anchor: Point
}

/** One side's sequence of lines: everything that has no side, plus that side of each split diff. */
export interface TextView extends Lines {
  side: Side
  line(i: number): Line
  /** the durable key of line i's container (D8) */
  container(i: number): string
  /** the DOM position of the char at `p` (or the line's end when col is past it) */
  at(p: Pos): Point
  /** `from` up to, not including, `to` */
  range(from: Pos, to: Pos): Range
  /** the position of a DOM boundary point: as a start, the first char at or after it; as an end, just past the last char before it */
  posOf(node: Node, offset: number, as?: 'start' | 'end'): Pos | null
}

/** Is the character at `offset` of this text node out of the reader's sight? Offsets past a hidden one are hidden too. */
export type IsHidden = (node: Text, offset: number) => boolean

/** The class of anything cursor mode itself draws inside a surface: never text, and its changes drop no cache. */
export const LAYER_CLASS = 'cursor-layer'

const SKIP = `${NON_TEXT}, [hidden], .sr-only, .anchor-link, svg, input, textarea, select, .${LAYER_CLASS}, ` +
  '.call-counts, .call-status, .call-att, .att-count, ' + // badges
  '.ag-notice-mark, .ag-np-time, .ag-note, ' +
  '.rv-bar, .rv-side, .rv-dropdown, .rv-fhead, .rv-note, .rv-byturn, .rv-ehead, .diff-hunk-head, .diff-hunk-menu, .diff-gap, .dnote, ' +
  '.inline-markers, .inline-foot, .turn-changes, .av-bar, .av-latest, .fv-bar, .fv-msg'

const CONTAINERS = 'section.turn, section.rv-file'
const BLOCK = /^(P|H[1-6]|LI|UL|OL|TABLE|THEAD|TBODY|TFOOT|TR|PRE|DIV|BLOCKQUOTE|DETAILS|SUMMARY|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|DL|DT|DD|FIGURE|FIGCAPTION|CAPTION|HR)$/

/** A collapsed prompt shows four lines: what starts below its box is cut off (needs geometry; without it nothing is). */
export const belowPromptCut: IsHidden = (node, offset) => {
  const body = node.parentElement?.closest('.prompt-body')
  if (!body?.parentElement?.classList.contains('collapsed')) return false
  const r = node.ownerDocument.createRange()
  r.setStart(node, offset)
  r.setEnd(node, Math.min(node.length, offset + 1))
  const rect = r.getClientRects?.()[0]
  return !!rect && rect.top >= body.getBoundingClientRect().bottom - 1
}

const isLayer = (n: Node) => n.nodeType === 1 && (n as Element).classList.contains(LAYER_CLASS)

export function containerKey(el: Element): string {
  if (el.matches('section.turn')) return `t:${el.getAttribute('data-n')}`
  // an agent's part of a review can list a path Claude's own files list too
  if (el.matches('section.rv-file')) return `f:${el.closest('[data-agent-part]')?.getAttribute('data-agent-part') ?? ''}${el.closest('[data-agent-part]') ? '/' : ''}${el.getAttribute('data-path')}`
  return 'doc'
}

interface Ctx { kind: LineKind; block: Element; group: unknown; pre: boolean; keep: boolean; side?: Side }

function readLines(container: Element, isHidden: IsHidden): Line[] {
  const out: Line[] = []
  let cur: Line | null = null
  /** a space here would not show (line start, after a space, tab or break) */
  let spaced = true
  /** the line's last char is a collapsed space: it does not show at the end */
  let soft = false

  const open = (c: Ctx, anchor: Point): Line =>
    (cur ??= { text: '', kind: c.kind, block: c.block, group: c.group, container, ...(c.side ? { side: c.side } : {}), segs: [], anchor })

  const add = (c: Ctx, ch: string, node: Node, off: number) => {
    const line = open(c, { node, offset: off })
    const last = line.segs.at(-1)
    if (last && last.node === node && last.off + last.len === off && last.col + last.len === line.text.length) last.len += ch.length
    else line.segs.push({ col: line.text.length, len: ch.length, node, off })
    line.text += ch
    soft = false
  }

  /** drop the collapsible space at the end of the line */
  const trim = () => {
    if (!cur || !soft) return
    soft = false
    const last = cur.segs.at(-1)!
    cur.text = cur.text.slice(0, -1)
    if (--last.len === 0) cur.segs.pop()
  }

  const flush = () => {
    trim()
    if (cur && (cur.text !== '' || cur.kind === 'diff')) out.push(cur)
    cur = null
    spaced = true
    soft = false
  }

  const text = (t: Text, c: Ctx) => {
    const data = t.data
    let end = data.length
    if (end && isHidden(t, end - 1)) {
      // the cut falls inside this node: find the first hidden character
      let lo = 0, hi = end - 1
      while (lo < hi) { const mid = (lo + hi) >> 1; if (isHidden(t, mid)) hi = mid; else lo = mid + 1 }
      end = lo
    }
    for (let i = 0; i < end; i++) {
      const ch = data[i]!
      if (c.pre) {
        if (ch === '\n') {
          // an empty source line is a line too
          const line = open(c, { node: t, offset: i })
          out.push(line)
          cur = null
          soft = false
        } else if (ch !== '\r') add(c, ch, t, i)
      } else if (c.keep) {
        add(c, ch, t, i)
        spaced = ch === ' ' || ch === '\n'
      } else if (ch === ' ' || ch === '\n' || ch === '\t' || ch === '\r' || ch === '\f') {
        if (!spaced) { add(c, ' ', t, i); spaced = soft = true }
      } else {
        add(c, ch, t, i)
        spaced = false
      }
    }
  }

  /** an agent call's line is a button, the one the cursor reaches: its words, without the caret, marks and status */
  const agentRow = (el: Element, c: Ctx) => {
    flush()
    const row: Ctx = { ...c, kind: 'call', block: el, group: el }
    for (const part of el.children) {
      if (part.matches('.ag-caret, .ag-right')) continue
      // the parts are apart on screen but not in the DOM
      if (cur) { cur.text += ' '; spaced = true; soft = false }
      children(part, row)
    }
    flush()
  }

  const element = (el: Element, c: Ctx) => {
    if (el.matches('button.ag-row')) return agentRow(el, c)
    if (el.matches(SKIP)) return
    const tag = el.tagName
    if (tag === 'BR') {
      if (c.pre) return
      trim()
      add(c, '\n', el.parentNode!, Array.prototype.indexOf.call(el.parentNode!.childNodes, el))
      spaced = true
      return
    }
    if (el.matches('table.diff-table')) return diff(el, c)
    if (tag === 'TD' || tag === 'TH') {
      if (el.previousElementSibling) { trim(); tab(el, c) }
      return children(el, c)
    }
    if (tag === 'PRE') {
      flush()
      children(el, { ...c, kind: 'code', block: el, group: el, pre: true })
      // a trailing newline is not a line
      flush()
      return
    }
    const keep = c.keep || el.matches('.prompt-text:not(.md)')
    if (!BLOCK.test(tag)) return children(el, keep === c.keep ? c : { ...c, keep })
    flush()
    let next: Ctx = { ...c, keep }
    if (tag === 'UL' || tag === 'OL') next = c.kind === 'li' ? next : { ...next, kind: 'li', block: el, group: el }
    else if (tag === 'TABLE') next = { ...next, kind: 'row', block: el, group: el }
    else if (tag === 'SUMMARY') next = { ...next, kind: 'call', block: el, group: el }
    else {
      const inside = next.kind === 'li' || next.kind === 'row'
      next = { ...next, kind: inside ? next.kind : 'prose', block: inside ? next.block : el, group: el }
    }
    if (tag === 'DETAILS' && !(el as HTMLDetailsElement).open) {
      const s = el.querySelector(':scope > summary')
      if (s) element(s, next)
    } else children(el, next)
    flush()
  }

  /** the separator of a row's cells: a char with no node of its own */
  const tab = (cell: Element, c: Ctx) => {
    const line = open(c, { node: cell, offset: 0 })
    line.text += '\t'
    spaced = true
    soft = false
  }

  /** only the code cells of a diff are text: no numbers, signs or spoken words */
  const diff = (table: Element, c: Ctx) => {
    flush()
    const split = table.classList.contains('split')
    const groups: Record<string, object> = { '': {}, l: {}, r: {} }
    for (const dt of table.querySelectorAll('.dt')) {
      const side = split ? (dt.closest('.dl-l') ? 'l' : 'r') : undefined
      const ctx: Ctx = { ...c, kind: 'diff', block: table, group: groups[side ?? ''], pre: false, keep: true, ...(side ? { side } : {}) }
      open(ctx, { node: dt, offset: 0 })
      children(dt, ctx)
      flush()
    }
  }

  const children = (el: Element, c: Ctx) => {
    for (let n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 1) element(n as Element, c)
      else if (n.nodeType === 3) text(n as Text, c)
    }
  }

  children(container, { kind: 'prose', block: container, group: container, pre: false, keep: false })
  flush()
  return out
}

function makeView(lines: Line[], side: Side): TextView {
  const doc = () => lines[0]!.container.ownerDocument
  let byNode: Map<Node, { line: number; seg: Seg }[]> | undefined
  const nodes = () => {
    if (byNode) return byNode
    byNode = new Map()
    lines.forEach((l, line) => {
      for (const seg of l.segs) {
        const a = byNode!.get(seg.node)
        if (a) a.push({ line, seg }); else byNode!.set(seg.node, [{ line, seg }])
      }
    })
    return byNode
  }

  const at = (p: Pos): Point => {
    const l = lines[p.line]!
    let prev: Seg | undefined
    for (const s of l.segs) {
      if (p.col < s.col) break
      if (p.col < s.col + s.len) return { node: s.node, offset: s.off + p.col - s.col }
      prev = s
    }
    return prev ? { node: prev.node, offset: prev.off + prev.len } : l.anchor
  }

  /** just past the char before `p` (so a range never takes the line break or cell that follows) */
  const after = (p: Pos): Point => {
    if (p.col === 0) return at(p)
    let prev: Seg | undefined
    for (const s of lines[p.line]!.segs) { if (s.col < p.col) prev = s }
    return prev ? { node: prev.node, offset: prev.off + Math.min(prev.len, p.col - prev.col) } : at(p)
  }

  const posOf = (node: Node, offset: number, as: 'start' | 'end' = 'start'): Pos | null => {
    if (!lines.length) return null
    const own = node.nodeType === 3 ? nodes().get(node) : undefined
    if (own) {
      for (const { line, seg } of own) {
        if (as === 'start' ? offset >= seg.off && offset < seg.off + seg.len : offset > seg.off && offset <= seg.off + seg.len) return { line, col: seg.col + offset - seg.off }
      }
    }
    // not a mapped character (whitespace, a skipped part, an element boundary): the nearest one in the asked direction
    const r = doc().createRange()
    r.setStart(node, offset)
    r.collapse(true)
    const cmp = (p: Point) => -r.comparePoint(p.node, p.offset) // <0: p is after the point
    const start = (i: number) => at({ line: i, col: 0 })
    const end = (i: number) => after({ line: i, col: lines[i]!.text.length })
    if (as === 'start') {
      // the first line that goes on past the point (or is an empty line at it)
      let lo = 0, hi = lines.length
      while (lo < hi) { const mid = (lo + hi) >> 1, c = cmp(end(mid)); if (c < 0 || (c === 0 && !lines[mid]!.text)) hi = mid; else lo = mid + 1 }
      if (lo === lines.length) return { line: lo - 1, col: lines[lo - 1]!.text.length }
      const s = lines[lo]!.segs.find(s => cmp({ node: s.node, offset: s.off + s.len }) < 0)
      if (!s) return { line: lo, col: 0 }
      let k = 0
      while (k < s.len - 1 && cmp({ node: s.node, offset: s.off + k }) > 0) k++
      return { line: lo, col: s.col + k }
    }
    let lo = -1, hi = lines.length - 1
    while (lo < hi) { const mid = (lo + hi + 1) >> 1, c = cmp(start(mid)); if (c > 0 || (c === 0 && !lines[mid]!.text)) lo = mid; else hi = mid - 1 }
    if (lo < 0) return { line: 0, col: 0 }
    let col = 0
    for (const s of lines[lo]!.segs) for (let k = 0; k < s.len; k++) if (cmp({ node: s.node, offset: s.off + k + 1 }) >= 0) col = s.col + k + 1
    return { line: lo, col }
  }

  return {
    side,
    count: lines.length,
    line: i => lines[i]!,
    text: i => lines[i]!.text,
    group: i => lines[i]!.group,
    blankBetween: i => i <= 0 || i >= lines.length || lines[i]!.block !== lines[i - 1]!.block,
    container: i => containerKey(lines[i]!.container),
    at,
    range: (from, to) => {
      const r = doc().createRange()
      const a = at(from), b = to.line === from.line && to.col <= from.col ? a : after(to)
      r.setStart(a.node, a.offset)
      r.setEnd(b.node, b.offset)
      return r
    },
    posOf,
  }
}

export interface Buffer {
  /** the mounted text as one side's sequence; unified diffs and prose are on both (default: the new side) */
  view(side?: Side): TextView
  /** the side of a split diff this node is on */
  sideOf(node: Node): Side | undefined
  dispose(): void
}

export function createBuffer(root: Element, opts: { isHidden?: IsHidden } = {}): Buffer {
  const isHidden = opts.isHidden ?? belowPromptCut
  let cache = new Map<Element, Line[]>()
  let views: Partial<Record<Side, TextView>> = {}
  let parts: Line[][] = []

  /** the containers as last listed; listed again only after a change under the root (a query over a big page costs a millisecond or more) */
  let listed: Element[] | null = null
  const drop = (records: MutationRecord[]) => {
    for (const r of records) {
      // a turn's `stuck` flips on every scroll and changes no text
      if (r.attributeName === 'class' && (r.target as Element).tagName === 'SECTION') continue
      let el: Element | null = r.target.nodeType === 1 ? (r.target as Element) : r.target.parentElement
      if (el?.closest(`.${LAYER_CLASS}`) || (r.type === 'childList' && [...r.addedNodes, ...r.removedNodes].every(isLayer))) continue
      listed = null
      while (el && !cache.has(el) && el !== root) el = el.parentElement
      if (el && cache.delete(el)) views = {}
    }
  }
  const mo = new MutationObserver(drop)
  // `class` and `style` carry a prompt's collapse and its cut
  mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open', 'hidden', 'class', 'style'] })

  const read = (): Line[][] => {
    drop(mo.takeRecords())
    if (!listed) {
      listed = [...root.querySelectorAll(CONTAINERS)]
      if (!listed.length) listed = [root]
    }
    const containers = listed
    const next = new Map<Element, Line[]>()
    const now = containers.map(c => { const l = cache.get(c) ?? readLines(c, isHidden); next.set(c, l); return l })
    cache = next
    if (now.length !== parts.length || now.some((l, i) => l !== parts[i])) { parts = now; views = {} }
    return now
  }

  return {
    view(side = 'r') {
      const all = read()
      return (views[side] ??= makeView(all.flat().filter(l => !l.side || l.side === side), side))
    },
    sideOf(node) {
      const el = node.nodeType === 1 ? (node as Element) : node.parentElement
      const cell = el?.closest('.diff-table.split .dl-l, .diff-table.split .dl-r')
      return cell ? (cell.classList.contains('dl-l') ? 'l' : 'r') : undefined
    },
    dispose() {
      mo.disconnect()
      listed = null
      cache.clear()
      views = {}
      parts = []
    },
  }
}
