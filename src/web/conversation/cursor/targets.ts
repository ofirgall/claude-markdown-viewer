// The things in view that a label can copy or annotate (cursor-copy-annotate D9, spec quick-copy). `findTargets` only reads the
// DOM, in one walk that skips whatever is outside the band; texts are read when a label is picked.
import type { Call, Turn } from '../../../shared/model'
import { fetchBlob } from '../data/blobs'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { createBuffer, LAYER_CLASS, type Pos, type TextView } from './buffer'
import { textOf } from './text'

export type TargetKind = 'code' | 'diagram' | 'inline-code' | 'link' | 'paragraph' | 'heading' | 'item' | 'row' | 'prompt' | 'tool' | 'agent' | 'path' | 'hunk'

export interface Spot { left: number; top: number; height: number }

export interface Target {
  kind: TargetKind
  /** the element the label holds: replaced, the label goes with it */
  el: Element
  /** where the thing started when it was found (viewport) */
  rect: Spot
  /** where it starts now; null when that is covered, closed or gone. A read only */
  start(): Spot | null
  /** what a copy label gives */
  copy(): string | Promise<string>
  /** what a note on it quotes: the thing's text, or what `copy` gives where the page does not show the whole of it */
  quote(): string | Promise<string>
  /** the thing in the view's lines, for its place (D9); empty (`to` = `from`) for a thing with no text of its own, absent with no lines */
  from?: Pos
  to?: Pos
}

export interface Band { top: number; bottom: number }

/** what tool calls need: their input is a blob the page fetches when asked */
export interface TargetSource { session: Pick<Session, 'id' | 'state' | 'agents'>; transport: Transport }

const PRUNE = `[hidden], .sr-only, svg, .anchor-link, .${LAYER_CLASS}, table.diff-table, textarea, input, select`
/** where rendered Markdown and prompts are: the only place prose kinds are looked for */
const PROSE = '.md, .prompt-text'

function kindOf(el: Element): TargetKind | null {
  if (el.matches('.mermaid-block[data-source]')) return 'diagram'
  if (el.matches('.user-prompt, .ag-task')) return 'prompt'
  if (el.matches('.tool-call > summary')) return 'tool'
  if (el.matches('.agent-call > .ag-row')) return 'agent'
  if (el.matches('.rv-fpath > [data-testid="rv-fpath"]')) return 'path'
  if (el.matches('.diff-hunk') && el.closest('.review-view')) return 'hunk'
  const tag = el.tagName
  if (!/^(PRE|CODE|A|P|H[1-6]|LI|TR)$/.test(tag) || !el.closest(PROSE)) return null
  if (tag === 'PRE') return 'code'
  if (tag === 'CODE') return el.closest('pre') ? null : 'inline-code'
  if (tag === 'A') return el.hasAttribute('href') ? 'link' : null
  // a list item, row or prompt of one paragraph is one thing, not two
  if (tag === 'P') return el.parentElement!.tagName === 'LI' || el.closest('tr') || el.matches('.markdown-alert-title') || soleBlockOfPrompt(el) ? null : 'paragraph'
  if (tag === 'LI') return 'item'
  if (tag === 'TR') return 'row'
  return soleBlockOfPrompt(el) ? null : 'heading'
}

/** the prompt's Markdown is this one block, so the prompt's own label is its label */
function soleBlockOfPrompt(el: Element): boolean {
  const md = el.closest('.prompt-text')
  if (!md?.closest('.user-prompt, .ag-task')) return false
  const blocks = md.querySelectorAll(':scope > .md-block > *, :scope > :not(.md-block)')
  return blocks.length === 1 && (blocks[0] === el || blocks[0]!.querySelector(':scope > pre') === el)
}

const spot = (r: DOMRect): Spot => ({ left: r.left, top: r.top, height: r.height })

/** the box of the first character that shows in `el`, else of `el` */
function firstBox(el: Element): DOMRect {
  const doc = el.ownerDocument
  const walker = doc.createTreeWalker(el, 1 | 4, {
    acceptNode: n => (n.nodeType === 1 ? ((n as Element).matches(PRUNE) ? 2 : (n as Element).tagName === 'IMG' ? 1 : 3) : /\S/.test((n as Text).data) ? 1 : 3),
  })
  const n = walker.nextNode()
  if (!n) return el.getBoundingClientRect()
  if (n.nodeType === 1) return (n as Element).getBoundingClientRect()
  const r = doc.createRange()
  const at = (n as Text).data.search(/\S/)
  r.setStart(n, at)
  r.setEnd(n, at + 1)
  return r.getClientRects()[0] ?? el.getBoundingClientRect()
}

function startBox(el: Element, kind: TargetKind): DOMRect {
  switch (kind) {
    // a tall thing's label sits at its top, not half way down it
    case 'diagram': { const r = el.getBoundingClientRect(); return new DOMRect(r.x, r.y, r.width, Math.min(r.height, 24)) }
    case 'tool': case 'agent': case 'path': return el.getBoundingClientRect()
    case 'hunk': return (el.querySelector('.diff-hunk-head > .diff-hunk-btn') ?? el).getBoundingClientRect()
    case 'prompt': return firstBox(el.querySelector('.prompt-body') ?? el)
    default: return firstBox(el)
  }
}

/** Where `el` starts, when that point is inside the band and nothing covers it (a bar, a sticky header, a panel, a clip). */
function visibleStart(el: Element, kind: TargetKind, band: Band): Spot | null {
  const r = startBox(el, kind)
  // its middle decides, as the hit test below: a hunk's header flush under a file's sticky header overlaps it by a pixel or two
  if (!r.height || r.top + r.height / 2 < band.top || r.top + r.height / 2 > band.bottom) return null
  const hit = el.ownerDocument.elementFromPoint(r.left + Math.min(2, r.width / 2), r.top + r.height / 2)
  return hit && el.contains(hit) ? spot(r) : null
}

// ---- texts

/** The plain text of an element, read as every other copy is (D6), with nothing hidden by a prompt's cut. */
function plain(el: Element): string {
  const b = createBuffer(el, { isHidden: () => false })
  const v = b.view()
  const out = v.count ? textOf(v, { line: 0, col: 0 }, { line: v.count - 1, col: v.text(v.count - 1).length }) : ''
  b.dispose()
  return out.trim()
}

function ownText(li: Element): string {
  const clone = li.cloneNode(true) as Element
  for (const l of clone.querySelectorAll('ul, ol')) l.remove()
  return plain(clone)
}

/** The new lines of a hunk, as its "Copy new lines" gives them; null when the page does not show them all (rows cut at the limit). */
export function hunkNewLines(hunk: Element): string | null {
  const split = hunk.querySelector('table.diff-table.split')
  const cells = hunk.querySelectorAll(split ? 'td.dl-r:not(.empty) .dt' : 'tr.dl:not([data-s="-"]) .dt')
  const header = /\+\d+,(\d+) @@/.exec(hunk.querySelector('.diff-hunk-btn')?.textContent ?? '')
  const body = hunk.parentElement
  const cut = header
    ? cells.length < Number(header[1])
    : !!body?.querySelector(':scope > .diff-more') && [...body.querySelectorAll(':scope > .diff-hunk')].at(-1) === hunk
  return cut ? null : [...cells].map(c => c.textContent ?? '').join('\n') + '\n'
}

/** The whole command or path of a call, from its input: the order the daemon's label picks from, so both name the same thing. */
export function inputText(input: string): string | undefined {
  let v: Record<string, unknown>
  try { v = JSON.parse(input) as Record<string, unknown> } catch { return undefined }
  const pick = v?.command ?? v?.file_path ?? v?.notebook_path ?? v?.pattern ?? v?.url ?? v?.query ?? v?.description ?? v?.skill ?? v?.prompt ?? v?.message ?? v?.path
  return typeof pick === 'string' ? pick : undefined
}

/** the call of this id, in the turns and agent runs the page has loaded (a row on screen is in one of them) */
function findCall(session: TargetSource['session'], id: string): Call | undefined {
  const turns: (Turn | undefined)[] = [
    ...Object.values(session.state.turns).map(r => (r?.state === 'data' ? r.turn : undefined)),
    ...Object.values(session.agents.state.runs).map(r => (r?.state === 'data' ? r.value : undefined)),
  ]
  for (const t of turns) {
    for (const i of t?.items ?? []) {
      if (i.kind !== 'tools') continue
      const c = i.calls.find(c => c.id === id)
      if (c) return c
    }
  }
}

function callCopy(el: Element, kind: 'tool' | 'agent', src: TargetSource): () => Promise<string> {
  const id = el.parentElement!.getAttribute(kind === 'tool' ? 'data-call' : 'data-agent-call') ?? ''
  const call = findCall(src.session, id)
  // the label as the row shows it, for a tool whose input names no command or path
  const label = (el.querySelector(kind === 'tool' ? '.call-label' : '.ag-desc')?.textContent ?? '').replace(/^\s*— /, '')
  const fallback = label || call?.name || (el.textContent ?? '').trim()
  return async () => {
    if (!call) return fallback
    try {
      let blob = await fetchBlob(src.transport, src.session.id, call.inRef)
      if (blob.truncated !== null) blob = await fetchBlob(src.transport, src.session.id, call.inRef, true)
      return inputText(blob.text) ?? fallback
    } catch {
      // never the shortened label in place of the command: the caller says it could not copy
      throw new Error('the call’s input could not be loaded')
    }
  }
}

function copier(el: Element, kind: TargetKind, src: TargetSource): (() => string | Promise<string>) | null {
  switch (kind) {
    case 'code': return () => (el.querySelector(':scope > code') ?? el).textContent!.replace(/\n$/, '')
    case 'diagram': return () => (el as HTMLElement).dataset.source!.replace(/\n$/, '')
    case 'inline-code': case 'path': return () => el.textContent ?? ''
    case 'link': return () => (el as HTMLAnchorElement).href
    case 'item': return () => ownText(el)
    case 'prompt': return () => plain(el.querySelector('.prompt-text') ?? el)
    case 'tool': case 'agent': return callCopy(el, kind, src)
    case 'hunk': {
      // a full list of lines on the element wins over the shown rows (a hunk cut at the row limit)
      const own = (el as Element & { newLines?: () => string }).newLines
      if (own) return own
      const text = hunkNewLines(el)
      return text === null ? null : () => text
    }
    default: return () => plain(el)
  }
}

/** what the view's lines cover of `el`, or an empty span at it */
function span(view: TextView, el: Element, kind: TargetKind): { from: Pos; to: Pos } | undefined {
  if (!view.count) return
  const nested = kind === 'item' ? el.querySelector('ul, ol') : null
  const from = view.posOf(el, 0, 'start')
  const to = nested ? view.posOf(nested.parentNode!, Array.prototype.indexOf.call(nested.parentNode!.childNodes, nested), 'end') : view.posOf(el, el.childNodes.length, 'end')
  if (!from || !to) return
  return to.line < from.line || (to.line === from.line && to.col < from.col) ? { from, to: from } : { from, to }
}

/**
 * The things whose start is in the band and really visible under `root` (a surface's root), in reading order. `view` is the
 * surface's text (buffer.ts). Reads only.
 */
export function findTargets(root: Element, band: Band, view: TextView, src: TargetSource): Target[] {
  const out: Target[] = []
  const visit = (el: Element) => {
    if (el.matches(PRUNE)) return
    const box = el.getBoundingClientRect()
    // a box outside the band holds nothing that starts in it (and its unrendered content is left unrendered); `display: contents` has no box
    if ((box.width || box.height) && (box.bottom < band.top || box.top > band.bottom)) return
    const kind = kindOf(el)
    if (kind) add(el, kind)
    if (kind === 'diagram' || kind === 'code' || kind === 'hunk' || kind === 'tool' || kind === 'agent') return
    const closed = el.tagName === 'DETAILS' && !(el as HTMLDetailsElement).open
    for (let c = el.firstElementChild; c; c = c.nextElementSibling) if (!closed || c.tagName === 'SUMMARY') visit(c)
  }
  const add = (el: Element, kind: TargetKind) => {
    const rect = visibleStart(el, kind, band)
    if (!rect) return
    const copy = copier(el, kind, src)
    if (!copy) return
    // a prompt with attachments and no text
    if (kind === 'prompt' && !el.querySelector('.prompt-text')?.textContent?.trim()) return
    const at = span(view, el, kind)
    const whole = kind === 'tool' || kind === 'agent' || kind === 'diagram' || kind === 'path' || kind === 'hunk' || kind === 'prompt' || kind === 'item'
    const quote = whole || !at ? copy : () => textOf(view, at.from, at.to)
    out.push({ kind, el, rect, start: () => (el.isConnected ? visibleStart(el, kind, band) : null), copy, quote, ...at })
  }
  visit(root)
  return out
}
