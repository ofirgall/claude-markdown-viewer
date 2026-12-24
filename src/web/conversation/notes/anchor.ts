// A note's passage (cursor-copy-annotate D8, D11): what the store keeps to say where it is (`place`) and to find it again
// (`Anchor`), both plain data, and the way back into a mounted view. Reads the DOM, changes nothing.
import { containerKey, createBuffer, type Buffer, type Pos, type Side, type TextView } from '../cursor/buffer'
import { capture, locate, type Durable } from '../cursor/durable'
import type { SurfaceId } from '../cursor/front'
import { textOf } from '../cursor/text'
import { viewAgent } from '../agents/state'
import { relPath } from '../files'
import { reviewOpen, type ScopeKey } from '../review/state'
import { openFile } from '../ui'
import type { Place } from './state'

export interface Anchor {
  /** the view it was made in */
  surface: SurfaceId
  from: Durable
  to: Durable
  /** review: the scope reviewed, the file's `data-path`, the agent whose part it is, the edit shown among a file's edits */
  scope?: ScopeKey
  path?: string
  part?: string
  edit?: string
  /** file view: the absolute path */
  file?: string
  /** agent view, or an agent's steps: the agent */
  agent?: string
  /** the side of a split diff */
  side?: Side
  /** a thing with no text of its own, found again as a whole: a diagram by its source, a file's path in the review */
  thing?: Thing
  /** what has to be open for the passage to show: tool groups and calls (keys of `toolOpenOverride`), agent rows (call ids),
   *  runs, raw parts */
  opens?: string[]
  rows?: string[]
  runs?: [string, number][]
  raw?: string[]
  callRaw?: string
  /** review: lines revealed between hunks */
  gap?: true
  /** the prompt's text (it may be cut after four lines) */
  prompt?: true
  /** the text as the view showed it, when the quote differs (a tool call's full command) */
  seen?: string
}

export const anchorOf = (n: { anchor?: object }): Anchor | undefined => {
  const a = n.anchor as Anchor | undefined
  return a && typeof a.surface === 'string' && a.from && a.to ? a : undefined
}

export type Thing = 'diagram' | 'path'

export interface Span { view: TextView; from: Pos; to: Pos }

export interface PlaceCtx {
  workspace?: string
  agentDescription?(id: string): string | undefined
}

const SCOPE_NAME: Record<string, string> = { s: 'session', 'g:head': 'working tree', 'g:branch': 'branch' }
export const scopeName = (s: ScopeKey): string => SCOPE_NAME[s] ?? (s.startsWith('t:') ? `turn ${s.slice(2)}` : s)

const elementAt = (view: TextView, i: number): Element => {
  const l = view.line(i)
  const n = l.segs[0]?.node ?? l.anchor.node
  return n.nodeType === 1 ? (n as Element) : n.parentElement!
}

/** every ancestor of `el` that matches, outermost last */
function ancestors(el: Element, selector: string): HTMLElement[] {
  const out: HTMLElement[] = []
  for (let a = el.closest<HTMLElement>(selector); a; a = a.parentElement?.closest<HTMLElement>(selector) ?? null) out.push(a)
  return out
}

/** what must be open around `el` */
function opening(el: Element): Pick<Anchor, 'opens' | 'rows' | 'runs' | 'raw' | 'callRaw'> {
  const opens: string[] = []
  for (const d of ancestors(el, 'details.tool-group, details.tool-call')) {
    const id = d.matches('.tool-call') ? d.dataset.call : d.querySelector<HTMLElement>('[data-call]')?.dataset.call
    if (id) opens.unshift(`${d.matches('.tool-call') ? 'c' : 'g'}:${id}`)
  }
  const rows: string[] = []
  const raw: string[] = []
  for (const a of ancestors(el, '[data-agent-call]')) {
    const id = a.dataset.agentCall!
    if (a.querySelector(':scope > .ag-body')?.contains(el)) rows.unshift(id)
    if (el.closest('.ag-raw') && a.contains(el.closest('.ag-raw'))) raw.push(id)
  }
  const runs: [string, number][] = []
  for (const r of ancestors(el, '[data-testid=agent-run]')) {
    const agent = r.closest<HTMLElement>('[data-agent]')?.dataset.agent ?? viewAgent()
    if (agent) runs.unshift([agent, Number(r.dataset.k)])
  }
  const callRaw = el.closest('details.call-raw:not(.ag-raw)') ? el.closest<HTMLElement>('[data-call]')?.dataset.call : undefined
  return { ...(opens.length ? { opens } : {}), ...(rows.length ? { rows } : {}), ...(runs.length ? { runs } : {}), ...(raw.length ? { raw } : {}), ...(callRaw ? { callRaw } : {}) }
}

/** The last line that has any of the passage. */
const lastLine = (from: Pos, to: Pos): number => (to.col === 0 && to.line > from.line ? to.line - 1 : to.line)

function diffPlace(s: Span | null, path: string, scope: ScopeKey, ctx: PlaceCtx): Place {
  const rows: HTMLElement[] = []
  if (!s) return { kind: 'diff', path: relPath(ctx.workspace, path), scope: scopeName(scope) }
  const own = (el: Element) => el.closest('section.rv-file, .inline-diff')
  const first = own(elementAt(s.view, s.from.line))
  for (let i = s.from.line; i <= lastLine(s.from, s.to); i++) {
    const tr = elementAt(s.view, i).closest<HTMLElement>('tr.dl')
    if (tr && own(tr) === first) rows.push(tr)
  }
  const cellSide = s.view.line(s.from.line).side
  const side = cellSide ? (cellSide === 'l' ? 'old' as const : 'new' as const) : rows.length ? (rows.every(r => r.dataset.s === '-') ? 'old' as const : 'new' as const) : undefined
  const nums = rows.map(r => (side === 'old' ? r.dataset.old : r.dataset.new)).filter(x => x !== undefined).map(Number)
  return {
    kind: 'diff', path: relPath(ctx.workspace, path), scope: scopeName(scope),
    ...(nums.length ? { lines: [Math.min(...nums), Math.max(...nums)] as [number, number] } : {}), ...(side ? { side } : {}),
  }
}

/** The note's parts for the passage `from`–`to` of the view; null when there is no text, or nowhere to say it is from. */
export function describe(s: Span, surface: SurfaceId, ctx: PlaceCtx): { place: Place; quote: string; anchor: Anchor } | null {
  const { view, from, to } = s
  if (!view.count) return null
  const quote = textOf(view, from, to)
  if (!quote.trim()) return null
  const el = elementAt(view, from.line)
  const side = view.line(from.line).side
  const anchor: Anchor = { surface, from: capture(view, from), to: capture(view, to), ...(side ? { side } : {}), ...opening(el) }
  const place = placeOf(el, anchor, ctx, s)
  return place && { place, quote, anchor }
}

/** The same for a diagram or a file's path, which the text has no lines for. */
export function describeThing(kind: Thing, el: Element, surface: SurfaceId, ctx: PlaceCtx, quote: string): { place: Place; quote: string; anchor: Anchor } | null {
  const sec = el.closest('section.rv-file, section.turn')
  const at = { container: sec ? containerKey(sec) : 'doc', line: 0, col: 0, before: '', after: '' }
  const anchor: Anchor = { surface, from: at, to: at, thing: kind, ...opening(el) }
  const place = quote.trim() ? placeOf(el, anchor, ctx, null) : null
  return place && { place, quote, anchor }
}

/** Where `el` is, as the prompt says it; adds what the anchor needs to come back to the view. */
function placeOf(el: Element, anchor: Anchor, ctx: PlaceCtx, s: Span | null): Place | null {
  const { surface } = anchor
  const agentEl = el.closest<HTMLElement>('.ag-runs') ? el.closest<HTMLElement>('[data-agent]') : null
  const agentPlace = (id: string): Place => ({ kind: 'agent', agentId: id, description: ctx.agentDescription?.(id) || agentEl?.querySelector('.ag-desc')?.textContent || '' })

  let place: Place
  if (surface === 'review') {
    const sec = el.closest<HTMLElement>('section.rv-file')
    const scope = reviewOpen()?.scope
    if (!sec || !scope) return null
    anchor.scope = scope
    anchor.path = sec.dataset.path!
    const part = sec.closest<HTMLElement>('[data-agent-part]')?.dataset.agentPart
    if (part) anchor.part = part
    const edit = el.closest<HTMLElement>('.rv-edit')?.dataset.call
    if (edit) anchor.edit = edit
    if (el.closest('.diff-gap-wrap')) anchor.gap = true
    place = diffPlace(s, anchor.path, scope, ctx)
  } else if (surface === 'file') {
    const file = openFile()
    if (!file) return null
    anchor.file = file
    place = { kind: 'file', path: relPath(ctx.workspace, file) }
  } else if (surface === 'agent') {
    const id = agentEl?.dataset.agent ?? viewAgent()
    if (!id) return null
    anchor.agent = viewAgent() ?? id
    place = agentPlace(id)
  } else {
    const turn = Number(el.closest('section.turn')?.getAttribute('data-n'))
    if (!turn) return null
    const call = el.closest<HTMLElement>('details.tool-call')
    // an edit call's own diff: its file is named by the diff's way into the review (InlineDiff.tsx)
    const inline = el.closest('.diff-table') ? el.closest('.inline-diff')?.querySelector<HTMLElement>('[data-testid=call-open-review]') : null
    const inlinePath = /^Review (.+) in this turn's changes$/.exec(inline?.title ?? '')?.[1]
    if (agentEl?.dataset.agent) {
      anchor.agent = agentEl.dataset.agent
      place = agentPlace(anchor.agent)
    } else if (inlinePath) place = diffPlace(s, inlinePath, `t:${turn}`, ctx)
    else if (call) place = { kind: 'conversation', turn, part: 'tool', tool: call.querySelector(':scope > summary > b')?.textContent ?? 'tool' }
    else if (el.closest('.ag-raw')) place = { kind: 'conversation', turn, part: 'tool', tool: 'Agent' }
    else if (el.closest('details.tool-group')) place = { kind: 'conversation', turn, part: 'tool', tool: 'tool' }
    else {
      const prompt = !!el.closest('.user-prompt, .ag-notice')
      if (prompt) anchor.prompt = true
      place = { kind: 'conversation', turn, part: prompt ? 'prompt' : 'reply' }
    }
  }
  return place
}

// ---- finding it again

/** The place(s) `want` reads exactly, the one nearest to where it was. */
function search(view: TextView, want: string, ok: (line: number) => boolean, near: { line: number; col: number }): Span | null {
  const parts = want.split('\n')
  const first = parts[0]!, last = parts.at(-1)!
  let best: Span | null = null, score = Infinity
  let start = -1
  const take = (from: Pos, to: Pos) => {
    const s = Math.abs(from.line - start - near.line) * 1e6 + Math.abs(from.col - near.col)
    if (s < score && textOf(view, from, to) === want) { best = { view, from, to }; score = s }
  }
  for (let i = 0; i < view.count; i++) {
    if (!ok(i)) { start = -1; continue }
    if (start < 0) start = i
    const t = view.text(i)
    if (parts.length === 1) {
      for (let c = t.indexOf(first); c >= 0; c = t.indexOf(first, c + 1)) take({ line: i, col: c }, { line: i, col: c + first.length })
    } else if (t.endsWith(first)) {
      for (let j = i + 1; j < view.count && j <= i + parts.length; j++) {
        if (ok(j) && view.text(j).startsWith(last)) take({ line: i, col: t.length - first.length }, { line: j, col: last.length })
      }
    }
  }
  return best
}

/** The passage in this buffer, reading exactly as it did; null when it does not (changed, or not rendered). */
export function findSpan(buffer: Buffer, anchor: Anchor, quote: string): Span | null {
  const view = buffer.view(anchor.side ?? 'r')
  if (!view.count) return null
  const want = anchor.seen ?? quote
  const a = locate(view, anchor.from), b = locate(view, anchor.to)
  if (a?.exact && b?.exact && textOf(view, a.pos, b.pos) === want) return { view, from: a.pos, to: b.pos }
  return search(view, want, i => view.container(i) === anchor.from.container, anchor.from)
}

/** An agent's passage read in the other view that shows it (its steps in the conversation, or its own view). */
export function findElsewhere(buffer: Buffer, anchor: Anchor, quote: string): Span | null {
  if (!anchor.agent) return null
  const view = buffer.view(anchor.side ?? 'r')
  const sel = `[data-agent="${CSS.escape(anchor.agent)}"]`
  return search(view, anchor.seen ?? quote, i => view.container(i) === 'doc' || !!elementAt(view, i).closest(sel), anchor.from)
}

function thingRange(root: Element, anchor: Anchor, quote: string): Range | null {
  let el: Element | null | undefined
  if (anchor.thing === 'path') el = root.querySelector(`section.rv-file[data-path="${CSS.escape(anchor.path ?? '')}"] .rv-fpath > [data-testid=rv-fpath]`)
  else {
    const within = anchor.surface === 'conversation' ? root.querySelector(`section.turn[data-n="${anchor.from.container.slice(2)}"]`)
      : anchor.surface === 'review' ? root.querySelector(`section.rv-file[data-path="${CSS.escape(anchor.path ?? '')}"]`) : root
    el = [...(within?.querySelectorAll<HTMLElement>('.mermaid-block[data-source]') ?? [])]
      .find(b => b.dataset.source!.replace(/\n$/, '') === quote && (!anchor.agent || viewAgent() === anchor.agent || !!b.closest(`[data-agent="${CSS.escape(anchor.agent)}"]`)))
  }
  if (!el) return null
  const r = el.ownerDocument.createRange()
  r.selectNodeContents(el)
  return r
}

/** The passage as it shows in this view (`where`: its own, or the other one an agent's steps show in). */
export function findRange(root: Element, buffer: Buffer, anchor: Anchor, quote: string, where: 'own' | 'other' = 'own'): Range | null {
  if (anchor.thing) return thingRange(root, anchor, quote)
  const span = where === 'own' ? findSpan(buffer, anchor, quote) : findElsewhere(buffer, anchor, quote)
  return span && span.view.range(span.from, span.to)
}

/** The nearest there is to where a changed passage was. */
export function nearestSpan(buffer: Buffer, anchor: Anchor): { view: TextView; pos: Pos } | null {
  const view = buffer.view(anchor.side ?? 'r')
  const found = view.count ? locate(view, anchor.from) : null
  return found ? { view, pos: found.pos } : null
}

/**
 * Is the part of the view that held the passage rendered in full, so that not finding it means its text has changed?
 * False while it is closed, windowed, cut or still loading.
 */
export function partShown(root: Element, anchor: Anchor): boolean {
  let scope: Element
  if (anchor.surface === 'conversation') {
    const sec = root.querySelector(`section.turn[data-n="${anchor.from.container.slice(2)}"]`)
    if (!sec || sec.getAttribute('data-ready') !== 'true') return false
    scope = sec
    if (anchor.prompt && sec.querySelector('.user-prompt.collapsed')) return false
  } else if (anchor.surface === 'review') {
    if (root.querySelector('[data-testid=rv-list-loading]')) return false
    const within = anchor.part ? root.querySelector(`[data-agent-part="${CSS.escape(anchor.part)}"]`) : root.querySelector('.rv-files')
    if (!within) return false
    const sec = within.querySelector(`section.rv-file[data-path="${CSS.escape(anchor.path ?? '')}"]`)
    // the file is no longer among the changes
    if (!sec) return true
    if (sec.classList.contains('collapsed') || sec.querySelector('[data-testid=rv-loading], [data-testid=diff-more]')) return false
    if (!sec.querySelector('.diff-table, .rv-note') || sec.querySelector('.diff-body:not([data-hl])')) return false
    // revealed context is not kept over a reload: the lines may only be folded away
    if (anchor.gap && sec.querySelector('[data-testid=diff-gap]')) return false
    // the other of net change and edits shows
    return anchor.edit ? !!sec.querySelector(`.rv-edit[data-call="${CSS.escape(anchor.edit)}"]`) : !sec.querySelector('.rv-edit') || !!sec.querySelector('[data-testid=rv-net-why]')
  } else if (anchor.surface === 'file') {
    return !!root.querySelector('[data-testid=file-msg]') || !!root.querySelector('.md[data-ready] > *')
  } else {
    if (!root.querySelector('.ag-steps') || root.querySelector('.ag-earlier')) return false
    scope = root
  }
  if (scope.querySelector('.call-loading:not([data-testid=call-running]), .turn-skeleton')) return false
  for (const key of anchor.opens ?? []) {
    const call = scope.querySelector(`details.tool-call[data-call="${CSS.escape(key.slice(2))}"]`)
    const d = key.startsWith('c:') ? call : call?.closest('details.tool-group')
    if (!(d as HTMLDetailsElement | null)?.open) return false
  }
  for (const id of anchor.rows ?? []) if (!scope.querySelector(`[data-agent-call="${CSS.escape(id)}"].open`)) return false
  if (anchor.raw?.some(id => !scope.querySelector<HTMLDetailsElement>(`[data-agent-call="${CSS.escape(id)}"] details.ag-raw`)?.open)) return false
  if (anchor.callRaw && !scope.querySelector<HTMLDetailsElement>(`[data-call="${CSS.escape(anchor.callRaw)}"] details.call-raw`)?.open) return false
  if (anchor.runs && (scope.querySelector('.ag-earlier') || scope.querySelectorAll('[data-testid=agent-run]').length < anchor.runs.length)) return false
  return true
}

/** Is the view in front the one (or one of those) that can show this passage, on the same content? */
export function inView(anchor: Anchor, front: SurfaceId): 'own' | 'other' | null {
  if (anchor.surface === 'review') return front === 'review' && reviewOpen()?.scope === anchor.scope ? 'own' : null
  if (anchor.surface === 'file') return front === 'file' && openFile() === anchor.file ? 'own' : null
  if (anchor.surface === 'agent') return front === 'agent' && viewAgent() === anchor.agent ? 'own' : front === 'conversation' ? 'other' : null
  if (front === 'conversation') return 'own'
  return front === 'agent' && !!anchor.agent && viewAgent() === anchor.agent ? 'other' : null
}

// ---- one text model per view, shared by marks, go to and annotating

const buffers = new Map<Element, Buffer>()
export function bufferOf(root: Element): Buffer {
  let b = buffers.get(root)
  if (!b) buffers.set(root, (b = createBuffer(root)))
  return b
}
export function dropBuffers(): void {
  for (const b of buffers.values()) b.dispose()
  buffers.clear()
}
