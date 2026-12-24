// A file's (or an edit's) hunks as rows (change-review U6, U7, U8, U10, U12). Built imperatively, like insertBlocks: one
// `<table>` per hunk, rows inserted as plain text in slices of 200 with a yield between, at most `rows` of them, then the
// worker's highlighted HTML swapped into each code cell in slices (same font and line height, so nothing moves).
//
// Line numbers are `data-n` shown by CSS `::before`, signs come from `data-s`, and a copy takes the code cells only, so a
// selection never carries numbers or signs. In the split view a selection stays on the side it started on.
import { createEffect, onCleanup } from 'solid-js'
import type { Hunk } from '../../../shared/model'
import { highlightDiffRows, sanitizeHtml } from '../../render/md'

/** the next frame, or a task when frames stop (a background tab) */
const nextFrame = (): Promise<void> => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r() } }; requestAnimationFrame(go); setTimeout(go, 50) })
import { contextMap, copyNewLines, copyPatch, fileEnd, gaps, hunkHeader, hunkLines, pairSplit, revealLines, type DLine, type Gap } from './model'
import { langOf } from './lang'

export type DiffMode = 'unified' | 'split'
export type GapState = Record<string, { top: number; bottom: number }>

export interface DiffInput {
  hunks: Hunk[]
  /** false: reconstructed from input, no line numbers and no context expansion */
  located: boolean
  /** the file's path (its language) */
  path: string
  mode: DiffMode
  /** the daemon can serve this diff with full context (D12) */
  expandable: boolean
  /** the file's status: a deleted file's diff is the whole old file (no lines after its last hunk) */
  status?: string
  /** the full-context hunks (`ctx=all`), fetched once by the caller; null when not available */
  loadFull?: () => Promise<Hunk[] | null>
  /** revealed context per gap; changed through `onGaps` (kept by the review's store, U9) */
  gaps?: GapState
  onGaps?: (g: GapState) => void
  /** rows to render (the 1,500 steps); more → "Show 1,500 more lines" */
  rows: number
  onMore?: () => void
  /** a cache key for the highlighted rows (the diff's signature) */
  sig?: string
  /** the element that scrolls (to keep a pressed gap row in place) */
  scroller?: () => HTMLElement | null | undefined
  /** called after each build and highlight (heights may have changed) */
  onRendered?: () => void
}

/** page tests observe the two phases of a build (rows inserted, highlighting applied) through this */
const testHook = (root: HTMLElement, phase: 'built' | 'highlighted') => (globalThis as { __diffHook?: (r: HTMLElement, p: string) => void }).__diffHook?.(root, phase)

export const ROW_STEP = 1500
const SLICE = 200
/** ms of DOM work before yielding (slices are cut further when a slow device spends this sooner) */
const BUDGET = 8
const HL_MAX = 2000
const REVEAL = 20

const SIGN_WORD: Record<string, string> = { '+': 'added', '-': 'removed', ' ': 'unchanged' }

// highlighted rows by signature (a remount or an unchanged update costs no worker round trip)
const hlCache = new Map<string, (string | null)[][]>()
const remember = (k: string, v: (string | null)[][]) => { hlCache.set(k, v); if (hlCache.size > 60) hlCache.delete(hlCache.keys().next().value!) }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}

function numCell(n: number | undefined, sign?: string): HTMLTableCellElement {
  const td = el('td', 'dn')
  if (n !== undefined) td.dataset.n = String(n)
  if (sign) td.dataset.s = sign
  return td
}

/** The code cell: a hidden word for screen readers (never selected), then the code. */
function codeCell(l: DLine | undefined, cls: string, cells: Map<string, HTMLElement[]>, located: boolean): HTMLTableCellElement {
  const td = el('td', cls)
  if (!l) { td.classList.add('empty'); return td }
  td.dataset.s = l.s
  const num = l.s === '-' ? l.old : l.new
  td.appendChild(el('span', 'sr-only', `${SIGN_WORD[l.s]}${located && num !== undefined ? `, line ${num}` : ''}: `))
  const t = el('span', 'dt', l.text)
  if (l.h >= 0) {
    const k = `${l.h}:${l.i}`
    const a = cells.get(k)
    if (a) a.push(t); else cells.set(k, [t])
  } else if (l.new !== undefined) t.dataset.new = String(l.new)
  td.appendChild(t)
  return td
}

function noteRow(span: number): HTMLTableRowElement {
  const tr = el('tr', 'dnote')
  const td = el('td', undefined, 'No newline at end of file')
  td.colSpan = span
  tr.appendChild(td)
  return tr
}

/** The rows of some lines, unified or split. */
function buildRows(lines: DLine[], mode: DiffMode, cells: Map<string, HTMLElement[]>, located: boolean): HTMLTableRowElement[] {
  const out: HTMLTableRowElement[] = []
  if (mode === 'unified') {
    for (const l of lines) {
      const tr = el('tr', 'dl')
      tr.dataset.s = l.s
      if (l.old !== undefined) tr.dataset.old = String(l.old)
      if (l.new !== undefined) tr.dataset.new = String(l.new)
      tr.append(numCell(l.old, l.s), numCell(l.new, l.s), codeCell(l, 'dc', cells, located))
      out.push(tr)
      if (l.noNl) out.push(noteRow(3))
    }
    return out
  }
  for (const r of pairSplit(lines)) {
    const tr = el('tr', 'dl')
    if (r.l?.old !== undefined) tr.dataset.old = String(r.l.old)
    if (r.r?.new !== undefined) tr.dataset.new = String(r.r.new)
    tr.dataset.s = r.l === r.r ? ' ' : r.l && r.r ? '~' : r.l ? '-' : '+'
    // a context line is one DLine on both sides: both of its code cells take the highlighted HTML
    tr.append(numCell(r.l?.old, r.l?.s), codeCell(r.l, 'dc dl-l', cells, located), numCell(r.r?.new, r.r?.s), codeCell(r.r, 'dc dl-r', cells, located))
    out.push(tr)
    if (r.l?.noNl || (r.r?.noNl && r.r !== r.l)) out.push(noteRow(4))
  }
  return out
}

function table(mode: DiffMode, caption: string): { table: HTMLTableElement; body: HTMLTableSectionElement } {
  const t = el('table', `diff-table ${mode}`)
  t.appendChild(el('caption', 'sr-only', caption))
  const cg = el('colgroup')
  const cols = mode === 'unified' ? ['cn', 'cn', 'cc'] : ['cn', 'cc', 'cn', 'cc']
  for (const c of cols) cg.appendChild(el('col', c))
  t.appendChild(cg)
  const body = el('tbody')
  t.appendChild(body)
  return { table: t, body }
}

async function copyText(btn: HTMLElement, text: string, label: string): Promise<void> {
  try { await navigator.clipboard.writeText(text) } catch { return }
  btn.textContent = 'Copied'
  btn.classList.add('copied')
  setTimeout(() => { btn.textContent = label; btn.classList.remove('copied') }, 1500)
}

/** The hunk header: its position, and a menu with "Copy new lines" and "Copy as patch" (U12). */
function hunkHead(h: Hunk, located: boolean, idx: number): HTMLElement {
  const head = el('div', 'diff-hunk-head')
  const btn = el('button', 'diff-hunk-btn', located ? hunkHeader(h) : 'Position in file not known')
  btn.type = 'button'
  btn.setAttribute('aria-haspopup', 'menu')
  btn.setAttribute('aria-expanded', 'false')
  btn.title = located ? 'Copy this hunk' : 'This edit was reconstructed from its input: its lines are right, their place in the file is not known'
  btn.dataset.testid = 'hunk-btn'
  const menu = el('div', 'diff-hunk-menu')
  menu.setAttribute('role', 'menu')
  menu.hidden = true
  const item = (label: string, text: () => string, tid: string) => {
    const b = el('button', 'diff-menu-item', label)
    b.type = 'button'
    b.setAttribute('role', 'menuitem')
    b.dataset.testid = tid
    b.onclick = e => { e.stopPropagation(); void copyText(b, text(), label) }
    menu.appendChild(b)
  }
  item('Copy new lines', () => copyNewLines(h), 'copy-new')
  item('Copy as patch', () => copyPatch(h, located), 'copy-patch')
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true) }
  const outside = (e: Event) => { if (!head.contains(e.target as Node)) close() }
  btn.onclick = () => {
    if (!menu.hidden) return close()
    menu.hidden = false
    btn.setAttribute('aria-expanded', 'true')
    document.addEventListener('pointerdown', outside, true)
    ;(menu.firstElementChild as HTMLElement | null)?.focus()
  }
  menu.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); btn.focus() } }
  head.append(btn, menu)
  head.dataset.h = String(idx)
  return head
}

/** Render `input` into `root`; returns a disposer that stops a build or highlight in flight. */
export function renderDiff(root: HTMLElement, input: DiffInput): () => void {
  let alive = true
  const cells = new Map<string, HTMLElement[]>()
  root.replaceChildren()
  root.dataset.mode = input.mode
  const span = input.mode === 'unified' ? 3 : 4
  const st: GapState = { ...(input.gaps ?? {}) }
  let full: Map<number, string> | null = null
  let fullHl: Map<number, string> | null = null
  const canExpand = input.expandable && input.located && !!input.loadFull
  // the lines after the last hunk: offered when the file may go on; their count is known once the full answer is in
  const trailing = canExpand && input.status !== 'deleted'
  const gapList = input.located && input.hunks.length ? gaps(input.hunks, trailing ? {} : undefined) : []
  const gapBefore = new Map<number, Gap>(gapList.map(g => [g.before, g]))

  async function ensureFull(): Promise<boolean> {
    if (full) return true
    const hunks = await input.loadFull?.()
    if (!alive || !hunks) return false
    full = contextMap(hunks)
    // the file's length is known now: the gap after the last hunk takes its count
    const tail = gapList.find(g => g.trailing)
    if (tail) {
      tail.count = Math.max(0, fileEnd(hunks) - tail.newFrom + 1)
      // a press on another gap fetched it: the row after the last hunk says its count now (it sits below, nothing above moves)
      const w = [...root.querySelectorAll<HTMLElement>('.diff-gap-wrap')].find(x => x.dataset.gap === tail.key)
      if (w) fillGap(w, tail)
    }
    // the revealed lines take the new side's tokens (U10): highlight the whole file once when it is not huge
    const lang = langOf(input.path)
    if (lang && full.size <= 5000) {
      void highlightDiffRows(hunks, lang, 6000).then(rows => {
        if (!alive) return
        fullHl = new Map()
        hunks.forEach((h, hi) => {
          let n = h.newStart
          h.lines.forEach((raw, i) => {
            if (raw[0] === '\\' || raw[0] === '-') return
            const html = rows[hi]?.[i]
            if (html) fullHl!.set(n, html)
            n++
          })
        })
        paintRevealed(root)
      }, () => {})
    }
    return true
  }
  const paintRevealed = (scope: ParentNode) => {
    if (!fullHl) return
    for (const t of scope.querySelectorAll<HTMLElement>('.dt[data-new]')) {
      const h = fullHl.get(Number(t.dataset.new))
      if (h && !t.dataset.hl) { t.innerHTML = sanitizeHtml(h); t.dataset.hl = '1' }
    }
  }

  /** The gap's area: revealed lines from its top, the gap row (when lines are left), revealed lines from its bottom. */
  function fillGap(wrap: HTMLElement, g: Gap): void {
    const s = st[g.key] ?? { top: 0, bottom: 0 }
    const top = Math.min(s.top, g.count), bottom = Math.min(s.bottom, g.count - top)
    const left = g.count - top - bottom
    wrap.replaceChildren()
    const add = (lines: DLine[] | null) => {
      if (!lines?.length) return
      const t = table(input.mode, `${lines.length} unchanged lines`)
      for (const r of buildRows(lines, input.mode, cells, true)) t.body.appendChild(r)
      const sc = el('div', 'diff-scroll'); sc.appendChild(t.table); wrap.appendChild(sc)
    }
    if (full && top) add(revealLines(g, 0, top, full))
    if (left > 0) {
      const row = el('div', 'diff-gap')
      row.dataset.testid = 'diff-gap'
      row.appendChild(el('span', 'diff-gap-text', left === Infinity ? 'More lines below' : `⋯ ${left} unchanged line${left === 1 ? '' : 's'}`))
      if (g.trailing) row.dataset.trailing = '1'
      if (canExpand) {
        const btn = (label: string, aria: string, next: () => { top: number; bottom: number }, tid: string) => {
          const b = el('button', 'diff-gap-btn', label)
          b.type = 'button'
          b.setAttribute('aria-label', aria)
          b.dataset.testid = tid
          b.onclick = async () => {
            b.disabled = true
            if (!(await ensureFull())) { b.disabled = false; row.classList.add('failed'); return }
            const sc = input.scroller?.()
            // the full answer may have refilled this gap (the row after the last hunk takes its count): measure what shows now
            const before = (row.isConnected ? row : wrap.querySelector('.diff-gap') ?? wrap).getBoundingClientRect().top
            st[g.key] = next()
            fillGap(wrap, g)
            paintRevealed(wrap)
            // keep the pressed row (or what replaced it) where it was on the screen
            const anchor = wrap.querySelector('.diff-gap') ?? wrap
            const d = anchor.getBoundingClientRect().top - before
            if (sc && Math.abs(d) > 0.5) sc.scrollTop += d
            input.onGaps?.({ ...st })
            input.onRendered?.()
            ;(wrap.querySelector<HTMLElement>('.diff-gap-btn') ?? null)?.focus({ preventScroll: true })
          }
          row.appendChild(b)
        }
        const n = Math.min(REVEAL, left)
        if (g.before > 0) btn(`↓ ${n}`, `Show ${n} more lines below the hunk above`, () => ({ top: top + n, bottom }), 'gap-down')
        if (!g.trailing) btn(`↑ ${n}`, `Show ${n} more lines above the hunk below`, () => ({ top, bottom: bottom + n }), 'gap-up')
        // the gap's count is read when pressed: after the full answer it is known even for the lines after the last hunk
        btn('All', left === Infinity ? 'Show all the lines below' : `Show all ${left} unchanged lines`, () => ({ top: g.count, bottom: 0 }), 'gap-all')
      }
      wrap.appendChild(row)
    }
    if (full && bottom) add(revealLines(g, g.count - bottom, bottom, full))
  }

  // the gaps with revealed context need the full answer before they can show it: fetch it first, then build
  const needFull = canExpand && gapList.some(g => (st[g.key]?.top ?? 0) + (st[g.key]?.bottom ?? 0) > 0)

  async function build(): Promise<void> {
    if (needFull) await ensureFull()
    if (!alive) return
    let shown = 0
    let since = 0
    let t0 = performance.now()
    let cut = false
    for (let hi = 0; hi < input.hunks.length; hi++) {
      const h = input.hunks[hi]!
      const g = gapBefore.get(hi)
      if (g) { const w = el('div', 'diff-gap-wrap'); w.dataset.gap = g.key; fillGap(w, g); root.appendChild(w) }
      const box = el('div', 'diff-hunk')
      box.dataset.h = String(hi)
      // all of them, also when the row limit cuts what shows: quick copy reads it (cursor-copy-annotate D9)
      ;(box as HTMLElement & { newLines?: () => string }).newLines = () => copyNewLines(h)
      box.appendChild(hunkHead(h, input.located, hi))
      const lines = hunkLines(h, hi, input.located)
      const t = table(input.mode, `Hunk ${hi + 1} of ${input.hunks.length}${input.located ? `, ${hunkHeader(h)}` : ', position in file not known'}`)
      const sc = el('div', 'diff-scroll')
      sc.appendChild(t.table)
      box.appendChild(sc)
      root.appendChild(box)
      for (let k = 0; k < lines.length; k += 50) {
        let part = lines.slice(k, k + 50)
        if (shown + part.length > input.rows) { part = part.slice(0, Math.max(0, input.rows - shown)); cut = true }
        const frag = document.createDocumentFragment()
        for (const r of buildRows(part, input.mode, cells, input.located)) frag.appendChild(r)
        t.body.appendChild(frag)
        shown += part.length
        since += part.length
        if (cut) break
        if (since >= SLICE || performance.now() - t0 > BUDGET) { since = 0; await nextFrame(); if (!alive) return; t0 = performance.now() }
      }
      if (cut) break
    }
    const tail = gapBefore.get(input.hunks.length)
    if (tail && !cut) { const w = el('div', 'diff-gap-wrap'); w.dataset.gap = tail.key; fillGap(w, tail); root.appendChild(w) }
    if (cut) {
      const total = input.hunks.reduce((s, h) => s + h.lines.length, 0)
      const more = el('button', 'diff-more', `Show ${Math.min(ROW_STEP, total - shown).toLocaleString('en-US')} more lines`)
      more.type = 'button'
      more.dataset.testid = 'diff-more'
      more.onclick = () => input.onMore?.()
      root.appendChild(more)
    }
    input.onRendered?.()
    testHook(root, 'built')
    void highlight()
  }

  async function highlight(): Promise<void> {
    const lang = langOf(input.path)
    const key = input.sig ? `${input.sig}|${lang ?? ''}` : undefined
    let rows = key ? hlCache.get(key) : undefined
    if (!rows) {
      try { rows = await highlightDiffRows(input.hunks, lang, HL_MAX) } catch { return }
      if (key) remember(key, rows)
    }
    if (!alive) return
    const todo: [HTMLElement[], string][] = []
    rows.forEach((hr, hi) => hr.forEach((html, i) => {
      if (html === null) return
      const c = cells.get(`${hi}:${i}`)
      if (c) todo.push([c, html])
    }))
    let t0 = performance.now()
    for (const [cs, html] of todo) {
      const clean = sanitizeHtml(html)
      for (const c of cs) { c.innerHTML = clean; c.dataset.hl = '1' }
      if (performance.now() - t0 > BUDGET) { await nextFrame(); if (!alive) return; t0 = performance.now() }
    }
    root.dataset.hl = '1'
    input.onRendered?.()
    testHook(root, 'highlighted')
  }

  void build()
  return () => { alive = false }
}

/** The selected text of the code cells under `root` (one line per cell), on one side in the split view. */
function selectedCode(root: HTMLElement): string | null {
  const sel = getSelection()
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer) && !range.intersectsNode(root)) return null
  const side = root.dataset.sel
  const out: string[] = []
  for (const t of root.querySelectorAll<HTMLElement>('.dt')) {
    if (!range.intersectsNode(t)) continue
    if (side && root.dataset.mode === 'split' && !t.closest(side === 'l' ? '.dl-l' : '.dl-r')) continue
    const r = document.createRange()
    r.selectNodeContents(t)
    if (range.compareBoundaryPoints(Range.START_TO_START, r) > 0) r.setStart(range.startContainer, range.startOffset)
    if (range.compareBoundaryPoints(Range.END_TO_END, r) < 0) r.setEnd(range.endContainer, range.endOffset)
    out.push(r.toString())
  }
  return out.length ? out.join('\n') : null
}

/** The diff rows as a Solid component: rebuilt when its input changes. */
export function DiffBody(p: { input: DiffInput; class?: string }) {
  let root!: HTMLDivElement
  let stop = () => {}
  createEffect(() => {
    const input = p.input
    stop()
    stop = renderDiff(root, input)
  })
  onCleanup(() => stop())
  const onCopy = (e: ClipboardEvent) => {
    const text = selectedCode(root)
    if (text === null || !e.clipboardData) return
    e.clipboardData.setData('text/plain', text)
    e.preventDefault()
  }
  // a selection in the split view stays on the side it started on (the other side's cells are not selectable meanwhile)
  const onDown = (e: MouseEvent) => {
    const c = (e.target as HTMLElement).closest?.('.dl-l, .dl-r')
    if (c) root.dataset.sel = c.classList.contains('dl-l') ? 'l' : 'r'
    else delete root.dataset.sel
  }
  return <div ref={root} class={`diff-body ${p.class ?? ''}`} data-testid="diff-body" onCopy={onCopy} onMouseDown={onDown} />
}
