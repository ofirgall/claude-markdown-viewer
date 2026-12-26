// What a command does in cursor mode (D4, D5, D7, D8): moves the cursor and the selection over the front surface's text, keeps them
// in view and on the same text, and copies. Keys are keys.ts's; the views are surface.ts's.
import { askKeyOff, setAskKeyOff } from '../asks/state'
import { focusComposer } from '../draft'
import { stopScrolling } from '../keys'
import { holdTurns, releaseTurns, setFollow, turnTotal } from '../nav'
import { currentMatchAt, openSearch, settle, step as searchStep } from '../search/state'
import { cancelStep } from '../steps'
import { searchOpen } from '../ui'
import { sectionEl, waitFor } from '../viewport'
import type { Pos, TextView } from './buffer'
import { writeClipboard } from './clipboard'
import { createBox } from './draw'
import type { Command, RowMotion } from './grammar'
import { comparePos, firstNonBlank, lastCol, motion, motionKind, motionSpan, nextCol, prevCol, selectionSpan, span, wholeLines, type Motion, type MotionSpec, type Span } from './motions'
import { textObject } from './objects'
import { atPoint, charRect, elementAt, firstRow, lastRow, rowDown, rowOf, rowUp, colAt } from './rows'
import {
  currentSelection, flash, frontSurface, hooks, markAt, mode, places, resolve, say, setMode, setPendingKeys, type Front, type Place,
} from './state'
import type { SurfaceId } from './front'
import { renderTurn, turnReady } from './surface'
import { textOf } from './text'

/** a selection in the conversation holds at most this many turns (D7) */
export const MAX_TURNS = 30
const MARGIN = 4
/** a selection over more lines than this is handed to the browser after the key, not during it */
const LONG_SELECTION = 300
/** without a key let go, how long the keys rest before a long selection is painted again (a held key repeats every 30 to 50 ms, with gaps) */
const LONG_SELECTION_WAIT = 400
/** motions that can run into text that is not rendered */
const CROSSING: ReadonlySet<Motion> = new Set(['w', 'b', 'e', 'ge', 'W', 'B', 'E', '{', '}'])
const BACKWARD: ReadonlySet<Motion> = new Set(['b', 'B', 'ge', '{'])

interface Here { f: Front; v: TextView; pos: Pos; anchor: Pos | null }

export interface Engine {
  /** false: there is no text to put a cursor on */
  enter(): boolean
  leave(): void
  run(c: Command): Promise<void>
  /** draw again: the layout or the text changed */
  refresh(): void
  /** the reader's own scroll or another input: a motion on its way is dropped */
  cancel(): void
  copy(text: string, range: Range): Promise<boolean>
  /** the clipboard is being written by us: the page's copy handler stays out */
  writing(): boolean
  mouseDown(e: MouseEvent): void
  mouseUp(e: MouseEvent): void
  searchEnter(): Promise<void>
  dispose(): void
}

const turnOfLine = (v: TextView, line: number): number => {
  const k = v.container(line)
  return k.startsWith('t:') ? Number(k.slice(2)) : 0
}
const isWhole = (f: Front) => f.surface.id === 'conversation'
const visual = () => mode() === 'visual' || mode() === 'line'
/** the last character a span takes: where the cursor sits on it */
function lastOf(v: TextView, s: Span): Pos {
  if (s.to.col > 0) return { line: s.to.line, col: prevCol(v.text(s.to.line), s.to.col) }
  if (s.to.line > s.from.line) return { line: s.to.line - 1, col: lastCol(v.text(s.to.line - 1)) }
  return s.from
}

export function createEngine(): Engine {
  const box = createBox()
  const memory = new Map<SurfaceId, Place>()
  let previous: (Place & { mode: 'visual' | 'line' }) | null = null
  let token = 0
  /** vim's wanted column, in pixels (the text is proportional) */
  let wantX: number | null = null
  let held = ''
  let writes = 0
  /** motions on their way: they hold the turns they need themselves */
  let busy = 0
  let pressed = false
  /** the native selection is one we made */
  let ours = false
  let sided: Element | null = null
  let selecting: ReturnType<typeof setTimeout> | undefined
  /** a long selection waiting for the keys to rest (D5): painted when the key is let go, or after a pause */
  let painting: (() => void) | null = null
  const paintNow = () => { if (!painting) return; clearTimeout(selecting); const p = painting; painting = null; p() }
  // from a task of its own, as in select(): inside the key's event Chrome would read the whole selection out
  const onKeyUp = () => { if (painting) { clearTimeout(selecting); selecting = setTimeout(paintNow) } }
  window.addEventListener('keyup', onKeyUp, true)

  const here = (): Here | null => {
    const f = frontSurface(), at = places.now
    if (!f || !at || at.surface !== f.surface.id) return null
    const v = f.view(at.side)
    if (!v.count) return null
    const c = resolve(v, at.cursor)
    if (!c) return null
    return { f, v, pos: c.pos, anchor: at.anchor ? (resolve(v, at.anchor)?.pos ?? null) : null }
  }

  // ---- drawing
  function hold(h: Here): void {
    if (busy) return
    if (!isWhole(h.f) || !visual() || !h.anchor) {
      if (held) { held = ''; releaseTurns() }
      return
    }
    const a = turnOfLine(h.v, h.anchor.line), b = turnOfLine(h.v, h.pos.line)
    const key = `${Math.min(a, b)}-${Math.max(a, b)}`
    if (key !== held) { held = key; void holdTurns(a, b) }
  }
  function clearSelection(): void {
    clearTimeout(selecting)
    painting = null
    sided?.removeAttribute('data-sel')
    sided = null
    if (ours) document.getSelection()?.removeAllRanges()
    ours = false
  }
  function select(h: Here): void {
    if (!visual() || !h.anchor) return clearSelection()
    const s = selectionSpan(h.v, h.anchor, h.pos, mode() === 'line' ? 'line' : 'char')
    const r = h.v.range(s.from, s.to)
    // a split diff's other side must not be painted as selected (DiffBody does the same for the mouse)
    const body = elementAt(h.v, h.pos).closest('.diff-body')
    if (sided !== body) sided?.removeAttribute('data-sel')
    sided = body?.querySelector('.diff-table.split') ? body : null
    sided?.setAttribute('data-sel', h.v.side)
    const sel = document.getSelection()
    if (!sel) return
    const back = comparePos(h.pos, h.anchor) < 0
    const apply = () => {
      // replaced while it waited: the refresh after that change selects again
      if (!r.startContainer.isConnected || !r.endContainer.isConnected || !visual()) return
      if (back) sel.setBaseAndExtent(r.endContainer, r.endOffset, r.startContainer, r.startOffset)
      else sel.setBaseAndExtent(r.startContainer, r.startOffset, r.endContainer, r.endOffset)
    }
    clearTimeout(selecting)
    // set while a key is being handled, Chrome also reads the whole selected text out for the browser: over 50 ms for a
    // selection of many turns, on every repeat. Set from a task of its own it does not. And each change repaints all of
    // it (about 40 ms over thirty big turns): while a key repeats, the box moves and the selection follows once it stops.
    painting = null
    if (s.to.line - s.from.line > LONG_SELECTION) { painting = apply; selecting = setTimeout(paintNow, LONG_SELECTION_WAIT) }
    else apply()
    ours = true
  }
  function draw(h: Here): void {
    const root = h.f.surface.root()!
    const rect = charRect(h.v, h.pos)
    if (!rect) return box.hide()
    box.show(root, rect, elementAt(h.v, h.pos).closest('pre, .diff-body, .table-wrap, table'))
  }

  /** the nodes under the marks were replaced: find the same text again (D8) */
  function reanchor(): void {
    const f = frontSurface(), at = places.now
    if (!f || !at || at.surface !== f.surface.id) return
    const stale = (n: Node) => !n.isConnected
    if (!stale(at.cursor.node) && !(at.anchor && stale(at.anchor.node))) return
    const v = f.view(at.side)
    if (!v.count) return
    let ended = false
    const again = (m: Place['cursor']) => {
      if (!stale(m.node)) return m
      const found = resolve(v, m)
      if (!found) return m
      if (!found.exact) ended = true
      return markAt(v, found.pos)
    }
    at.cursor = again(at.cursor)
    if (at.anchor) at.anchor = again(at.anchor)
    if (ended && at.anchor) { at.anchor = null; if (visual()) setMode('cursor') }
  }

  function refresh(): void {
    if (!mode()) return
    reanchor()
    const h = here()
    if (!h) return box.hide()
    if (!pressed) { select(h); hold(h) }
    draw(h)
  }

  // ---- scrolling the cursor into view
  function scrollBy(f: Front, dy: number): void {
    f.surface.scrollBy(dy)
    // the reader's move, but not their choice to follow again (only `G` is)
    if (isWhole(f)) setFollow(false)
  }
  /** sideways too: a long code line scrolls its own block */
  function scrollSideways(el: Element, rect: () => DOMRect | null): void {
    for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
      if (p.scrollWidth <= p.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(p).overflowX)) continue
      const r = rect(), c = p.getBoundingClientRect()
      if (!r) return
      if (r.right > c.right - MARGIN) p.scrollLeft += r.right - c.right + 24
      else if (r.left < c.left + MARGIN) p.scrollLeft -= c.left - r.left + 24
    }
  }
  function reveal(f: Front, v: TextView, pos: Pos, follow = false): void {
    const el = elementAt(v, pos)
    let rect = charRect(v, pos)
    // not laid out yet (content-visibility): get there first
    if (!rect) { scrollBy(f, el.getBoundingClientRect().top - f.surface.band(el).top - MARGIN); rect = charRect(v, pos) }
    if (!rect) return
    const band = f.surface.band(el)
    const dy = rect.top < band.top + MARGIN ? rect.top - band.top - MARGIN : rect.bottom > band.bottom - MARGIN ? rect.bottom - band.bottom + MARGIN : 0
    if (dy) {
      if (follow) f.surface.scrollBy(dy)
      else scrollBy(f, dy)
    }
    scrollSideways(el, () => charRect(v, pos))
  }

  // ---- moving
  /** keep a selection within its turns */
  function capped(h: Here, v: TextView, pos: Pos): Pos {
    if (!isWhole(h.f) || !visual() || !h.anchor) return pos
    const a = turnOfLine(h.v, h.anchor.line), t = turnOfLine(v, pos.line)
    if (Math.abs(t - a) < MAX_TURNS) return pos
    const last = a + Math.sign(t - a) * (MAX_TURNS - 1)
    let line = pos.line
    while (line > 0 && line < v.count - 1 && (t > a ? turnOfLine(v, line) > last : turnOfLine(v, line) < last)) line += t > a ? -1 : 1
    say(`A selection holds at most ${MAX_TURNS} turns`)
    return { line, col: t > a ? lastCol(v.text(line)) : 0 }
  }

  function put(at: { surface: SurfaceId }, v: TextView, pos: Pos): void {
    const now = places.now!
    now.surface = at.surface
    now.side = v.side
    now.cursor = markAt(v, pos)
  }

  /** turns brought up above the cursor take their real heights a moment later and push it away: bring it back */
  let again: ReturnType<typeof setTimeout> | undefined
  function keepInView(my: number, tries = 0): void {
    clearTimeout(again)
    again = setTimeout(() => {
      const h = my === token && mode() ? here() : null
      if (!h) return
      reveal(h.f, h.v, h.pos)
      draw(h)
      if (tries < 3) keepInView(my, tries + 1)
    }, 120 * (tries + 1))
  }

  /** move the cursor to `pos` and bring it into view */
  function goTo(h: Here, v: TextView, pos: Pos, o: { keepX?: boolean; follow?: boolean } = {}): void {
    if (!o.keepX) wantX = null
    const to = capped(h, v, pos)
    // the marks of the anchor stay as they are; only the cursor moves
    put({ surface: h.f.surface.id }, v, to)
    reveal(h.f, v, to, o.follow)
    refresh()
    if (isWhole(h.f) && !o.follow) keepInView(token)
    ;(document.activeElement as HTMLElement | null)?.matches?.('a, button, summary, .img-chip') && (document.activeElement as HTMLElement).blur()
  }

  /**
   * `compute` over the mounted text, rendering the neighbouring turn (or file) and computing again while the answer lies at the
   * edge of what is rendered or across a gap. Null: no such place, or a newer key took over.
   */
  async function across(dir: 1 | -1, compute: (v: TextView, p: Pos) => Pos | null, from: Pos, cancelled: () => boolean): Promise<{ v: TextView; pos: Pos } | null> {
    let at = places.now!.cursor
    let p = from
    for (let guard = 0; guard < 80; guard++) {
      const f = frontSurface()!
      const v = f.view(places.now!.side)
      p = resolve(v, at)?.pos ?? p
      const r = compute(v, p)
      at = markAt(v, p)
      if (!isWhole(f)) {
        if (!r && f.surface.extend && await f.surface.extend(dir, cancelled)) continue
        return r && !cancelled() ? { v, pos: r } : null
      }
      const cur = turnOfLine(v, p.line)
      const edge = !r || (dir > 0 ? r.line === v.count - 1 : r.line === 0)
      const far = edge ? (dir > 0 ? turnTotal() : 1) : turnOfLine(v, r.line)
      let need = 0
      for (let t = cur + dir; dir > 0 ? t <= far : t >= far; t += dir) if (!turnReady(t)) { need = t; break }
      if (!need) return r ? { v, pos: r } : null
      if (!await renderTurn(need, dir > 0 ? 'start' : 'end', cancelled) || cancelled()) return null
      setFollow(false)
    }
    return null
  }

  const lineStep = (dir: 1 | -1) => (v: TextView, p: Pos): Pos | null => {
    const line = p.line + dir
    return line >= 0 && line < v.count ? { line, col: firstNonBlank(v.text(line)) } : null
  }

  /** `gg` `G` `5G`: the text's ends, or a turn (a line outside the conversation) */
  async function jump(h: Here, spec: MotionSpec, cancelled: () => boolean): Promise<{ v: TextView; pos: Pos } | null> {
    const which = spec.motion === 'gg' ? 'first' : 'last'
    const side = places.now!.side
    if (!isWhole(h.f)) {
      if (spec.count === undefined) await h.f.surface.ends?.(which, cancelled)
      if (cancelled()) return null
      const v = frontSurface()!.view(side)
      const line = spec.count !== undefined ? Math.min(spec.count, v.count) - 1 : which === 'first' ? 0 : v.count - 1
      return { v, pos: { line, col: firstNonBlank(v.text(line)) } }
    }
    const total = turnTotal()
    let n = spec.count !== undefined ? Math.min(spec.count, total) : which === 'first' ? 1 : total
    const start = h.anchor && visual() ? turnOfLine(h.v, h.anchor.line) : turnOfLine(h.v, h.pos.line)
    let cut = false
    if (visual() && Math.abs(n - start) >= MAX_TURNS) { n = start + Math.sign(n - start) * (MAX_TURNS - 1); cut = true; say(`A selection holds at most ${MAX_TURNS} turns`) }
    if (visual()) {
      // everything between must be in the page too
      held = `${Math.min(start, n)}-${Math.max(start, n)}`
      await holdTurns(start, n)
      for (let t = Math.min(start, n); t <= Math.max(start, n); t++) if (!await waitFor(() => turnReady(t), 6000, cancelled)) return null
    } else if (spec.count === undefined) await h.f.surface.ends!(which, cancelled)
    else await renderTurn(n, 'start', cancelled)
    if (cancelled()) return null
    if (visual() || which === 'first') setFollow(false)
    const v = frontSurface()!.view(side)
    const ofTurn = (i: number) => turnOfLine(v, i) === n
    let line = -1
    // `G` (and a cut `G`) ends on the turn's last line, the rest start on its first
    const end = spec.count === undefined && which === 'last' || cut && n > start
    for (let i = 0; i < v.count; i++) if (ofTurn(i)) { line = i; if (!end) break }
    return line < 0 ? null : { v, pos: { line, col: cut && end ? lastCol(v.text(line)) : firstNonBlank(v.text(line)) } }
  }

  /** where a motion goes from the cursor, rendering what it crosses */
  async function target(h: Here, spec: MotionSpec, cancelled: () => boolean): Promise<{ v: TextView; pos: Pos } | null> {
    if (spec.motion === 'gg' || spec.motion === 'G') return jump(h, spec, cancelled)
    if (!CROSSING.has(spec.motion)) {
      const r = motion(h.v, h.pos, spec)
      return r ? { v: h.v, pos: r } : null
    }
    const dir = BACKWARD.has(spec.motion) ? -1 : 1
    let out: { v: TextView; pos: Pos } | null = null
    let p = h.pos
    for (let i = 0; i < (spec.count ?? 1); i++) {
      const r = await across(dir, (v, at) => motion(v, at, { ...spec, count: 1 }), p, cancelled)
      if (cancelled()) return null
      if (!r) break
      out = r
      p = r.pos
      if (i + 1 < (spec.count ?? 1)) places.now!.cursor = markAt(r.v, r.pos)
    }
    return out
  }

  // ---- rows
  function goalX(h: Here): number {
    return wantX ??= charRect(h.v, h.pos)?.left ?? 0
  }
  async function rows(h: Here, m: RowMotion, count: number | undefined, cancelled: () => boolean): Promise<{ v: TextView; pos: Pos; keepX?: boolean } | null> {
    const { v, pos, f } = h
    const n = count ?? 1
    const down = async (from: Pos, dir: 1 | -1, x: number) => {
      let out: { v: TextView; pos: Pos } | null = null, p = from
      for (let i = 0; i < n; i++) {
        const r = await across(dir, (view, at) => (dir > 0 ? rowDown : rowUp)(view, at, x), p, cancelled)
        if (cancelled()) return null
        if (!r) break
        out = r
        p = r.pos
        if (i + 1 < n) places.now!.cursor = markAt(r.v, r.pos)
      }
      return out
    }
    switch (m) {
      case 'j': case 'k': {
        const x = goalX(h)
        // the row below a part not yet laid out has no geometry until it is near
        if (!charRect(v, pos)) reveal(f, v, pos)
        const r = await down(pos, m === 'j' ? 1 : -1, x)
        return r && { ...r, keepX: true }
      }
      case '0': return { v, pos: { line: pos.line, col: rowOf(v, pos)[0]! } }
      case '^': {
        const row = rowOf(v, pos), t = v.text(pos.line)
        return { v, pos: { line: pos.line, col: row.find(c => /\S/.test(t[c] ?? '')) ?? row[0]! } }
      }
      case '$': {
        let at = pos
        for (let i = 1; i < n; i++) at = rowDown(v, at, 0) ?? at
        wantX = Infinity
        return { v, pos: { line: at.line, col: rowOf(v, at).at(-1)! }, keepX: true }
      }
      case 'H': case 'M': case 'L': {
        const band = f.surface.band()
        let p = m === 'H' ? firstRow(v, band) : m === 'L' ? lastRow(v, band) : atPoint(v, 0, (band.top + Math.min(band.bottom, window.innerHeight)) / 2)
        for (let i = 1; p && i < n; i++) p = (m === 'H' ? rowDown(v, p, 0) : m === 'L' ? rowUp(v, p, 0) : p) ?? p
        return p && { v, pos: { line: p.line, col: m === 'M' ? rowOf(v, p)[0]! : p.col } }
      }
    }
  }

  /** `Ctrl+D/U/F/B`: the view moves and the cursor stays where it was on the screen */
  async function scroll(h: Here, size: 'half' | 'page', dir: 1 | -1, cancelled: () => boolean): Promise<void> {
    const { f, v, pos } = h
    if (!charRect(v, pos)) reveal(f, v, pos)
    const rect = charRect(v, pos)
    const band = f.surface.band()
    const height = band.bottom - band.top
    const dy = dir * Math.round(size === 'half' ? height / 2 : height - 40)
    const x = wantX ??= rect?.left ?? 0
    const before = f.surface.scrollTop()
    scrollBy(f, dy)
    const moved = f.surface.scrollTop() - before
    // at an end of the page the cursor covers what the view could not
    const y = (rect ? rect.top + rect.height / 2 : (band.top + band.bottom) / 2) + (dy - moved)
    // the cursor goes along at once, on the text already there: a held key whose frames take longer than its repeats would
    // otherwise be cancelled every time, and each press would first scroll back to where the cursor was left
    const first = atPoint(v, x, Math.max(band.top + 8, Math.min(band.bottom - 8, y)))
    if (first) { put({ surface: f.surface.id }, v, first); draw({ ...h, pos: first }) }
    // two frames: what scrolled near gets rendered
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
    if (cancelled()) return
    const now = frontSurface()!
    const view = now.view(places.now!.side)
    const free = now.surface.band()
    const p = atPoint(view, x, Math.max(free.top + 8, Math.min(free.bottom - 8, y)))
    goTo({ ...h, f: now, v: view, anchor: here()?.anchor ?? h.anchor }, view, p, { keepX: true })
  }

  // ---- yank
  async function copy(text: string, range: Range): Promise<boolean> {
    writes++
    const ok = await writeClipboard(text)
    writes--
    if (!ok) { say('Could not copy', true); return false }
    say('Copied')
    flash(range)
    return true
  }
  async function yank(h: Here, v: TextView, s: Span): Promise<void> {
    const text = textOf(v, s.from, s.to)
    if (!text) return refresh()
    const from = markAt(v, s.from)
    if (!await copy(text, v.range(s.from, s.to))) return refresh()
    const at = places.now
    if (!at || !mode()) return
    if (visual()) { remember(); at.anchor = null; setMode('cursor'); at.cursor = from }
    else {
      const c = resolve(v, at.cursor)
      if (!c || comparePos(s.from, c.pos) < 0) at.cursor = from
    }
    clearSelection()
    const now = here()
    if (now) reveal(now.f, now.v, now.pos)
    refresh()
  }

  const remember = () => {
    const at = places.now
    if (at?.anchor && visual()) previous = { ...at, mode: mode() as 'visual' | 'line' }
  }
  const endSelection = () => {
    remember()
    places.now!.anchor = null
    setMode('cursor')
    clearSelection()
    refresh()
  }
  function selectSpan(h: Here, s: Span): void {
    places.now!.anchor = markAt(h.v, s.from)
    setMode(s.linewise ? 'line' : 'visual')
    goTo({ ...h, anchor: s.from }, h.v, lastOf(h.v, s))
  }

  // ---- what is under the cursor
  function act(h: Here): void {
    const pt = h.v.at(h.pos)
    const el = elementAt(h.v, h.pos)
    const link = el.closest<HTMLElement>('a[href], .img-chip') // a chip opens its image (terminal-prompt-images D9)
    if (link) return link.click()
    const call = el.closest<HTMLElement>('summary, button.ag-row')
    if (call) return call.click()
    const more = el.closest('.user-prompt.collapsed, .ag-prompt.collapsed, .collapsed.expandable')?.querySelector<HTMLElement>('.prompt-more')
    if (more) return more.click()
    hooks.activateNote?.(pt.node)
  }

  /** `]` `[` */
  async function toBlock(h: Here, dir: 1 | -1, cancelled: () => boolean): Promise<void> {
    const el = elementAt(h.v, h.pos)
    if (h.f.surface.step) {
      const landed = await h.f.surface.step(dir, el)
      if (cancelled()) return
      if (h.f.surface.id === 'conversation') setFollow(false)
      if (!landed) return refresh()
      const f = frontSurface()!
      const side = places.now!.side
      // a turn that was just brought up: its code is rendered
      const v = f.view(side)
      const pos = v.posOf(landed, 0, 'start')
      if (pos) goTo({ ...h, f, v, anchor: here()?.anchor ?? null }, v, pos, { follow: true })
      return
    }
    // a file or an agent's steps: the text itself knows its code blocks
    const block = h.v.line(h.pos.line).block
    for (let i = h.pos.line + dir; i >= 0 && i < h.v.count; i += dir) {
      const l = h.v.line(i)
      if (l.kind !== 'code' || l.block === block) continue
      while (i > 0 && h.v.line(i - 1).block === l.block) i--
      return goTo(h, h.v, { line: i, col: firstNonBlank(h.v.text(i)) })
    }
  }

  function toMatch(): void {
    const m = currentMatchAt()
    const h = here() ?? startAt()
    if (!m || !h) return
    const v = frontSurface()!.view(places.now!.side)
    const [node, offset] = m instanceof Range ? [m.startContainer, m.startOffset] : [m.parentNode!, Array.prototype.indexOf.call(m.parentNode!.childNodes, m)]
    const pos = v.posOf(node, offset, 'start')
    if (pos) goTo({ ...h, v }, v, pos)
  }
  /** the cursor's turn left the page while the reader searched: start from what is in view */
  function startAt(): Here | null {
    const f = frontSurface(), at = places.now
    if (!f || !at) return null
    const v = f.view(at.side)
    const p = firstRow(v, f.surface.band())
    return p && { f, v, pos: p, anchor: at.anchor ? (resolve(v, at.anchor)?.pos ?? null) : null }
  }

  /** after a search step: the turns a selection crosses are held before the cursor goes there */
  async function afterSearch(cancelled: () => boolean): Promise<void> {
    setFollow(false)
    const m = currentMatchAt()
    const at = places.now
    if (!m || !at) return
    if (at.anchor) {
      const a = Number(at.anchor.durable.container.slice(2))
      const el = m instanceof Range ? m.startContainer.parentElement : m
      const t = Number(el?.closest<HTMLElement>('section.turn')?.dataset.n)
      if (a && t) {
        await holdTurns(a, a + Math.sign(t - a) * Math.min(Math.abs(t - a), MAX_TURNS - 1))
        if (cancelled()) return
      }
    }
    toMatch()
  }

  async function run(c: Command): Promise<void> {
    const my = ++token
    busy++
    try { await perform(c, my) } finally {
      busy--
      // what the selection spans now is what is held
      if (!busy) { const h = here(); if (h) hold(h) }
    }
  }
  async function perform(c: Command, my: number): Promise<void> {
    const cancelled = () => my !== token || !mode()
    if (c.type === 'escape') return visual() ? endSelection() : leave()
    if (c.type === 'cancel') return
    if (c.type === 'composer') return focusComposer()
    if (c.type === 'labels') return hooks.labels?.('annotate', true)
    if (c.type === 'annotate') { const s = currentSelection(); if (s) hooks.annotate?.(s); return }
    if (c.type === 'search') { if (frontSurface()?.surface.id === 'conversation') openSearch(); return }
    if (c.type === 'searchStep') {
      if (frontSurface()?.surface.id !== 'conversation' || !searchOpen()) return
      await searchStep(c.dir)
      return cancelled() ? undefined : afterSearch(cancelled)
    }
    let h = here()
    if (!h) {
      // the cursor's turn was scrolled far away: go back to it
      const t = places.now?.cursor.durable.container
      if (!t?.startsWith('t:') || !await renderTurn(Number(t.slice(2)), 'start', cancelled)) return
      setFollow(false)
      h = here()
      if (!h) return
    }
    switch (c.type) {
      case 'motion': {
        const spec: MotionSpec = { motion: c.motion, count: c.count, char: c.char, repeat: c.repeat }
        const start = places.now!.cursor
        const to = await target(h, spec, cancelled)
        if (cancelled()) return
        const now = here() ?? h
        if (!c.yank) {
          if (to) goTo(now, to.v, to.pos)
          else refresh()
          return
        }
        if (!to) { places.now!.cursor = start; return refresh() }
        return yankMotion(h, start, to, spec, cancelled)
      }
      case 'row': {
        const start = places.now!.cursor
        const to = await rows(h, c.motion, c.count, cancelled)
        if (cancelled()) return
        if (!to) { places.now!.cursor = start; return refresh() }
        if (!c.yank) return goTo(here() ?? h, to.v, to.pos, { keepX: to.keepX })
        places.now!.cursor = start
        const from = resolve(to.v, start)?.pos ?? h.pos
        const kind = c.motion === 'H' || c.motion === 'M' || c.motion === 'L' ? 'linewise' : c.motion === '$' ? 'inclusive' : 'exclusive'
        return yank(h, to.v, span(to.v, from, to.pos, kind))
      }
      case 'object': {
        const sel = visual() && h.anchor ? selectionSpan(h.v, h.anchor, h.pos, mode() === 'line' ? 'line' : 'char') : undefined
        const s = textObject(h.v, h.pos, c, sel)
        if (!s) return
        return c.yank ? yank(h, h.v, s) : selectSpan(h, s)
      }
      case 'yankLine': {
        const start = places.now!.cursor
        let p = h.pos, v = h.v
        for (let i = 1; i < c.count; i++) {
          const r = await across(1, lineStep(1), p, cancelled)
          if (cancelled()) return
          if (!r) break
          places.now!.cursor = markAt(r.v, r.pos)
          p = r.pos
          v = r.v
        }
        places.now!.cursor = start
        const from = resolve(v, start)?.pos ?? h.pos
        return yank(h, v, wholeLines(v, from.line, p.line))
      }
      case 'yank': {
        if (!h.anchor) return
        return yank(h, h.v, selectionSpan(h.v, h.anchor, h.pos, mode() === 'line' ? 'line' : 'char'))
      }
      case 'visual': {
        const kind = c.kind === 'line' ? 'line' : 'visual'
        if (mode() === kind) return endSelection()
        if (mode() === 'cursor') places.now!.anchor = markAt(h.v, h.pos)
        setMode(kind)
        return refresh()
      }
      case 'swap': {
        const at = places.now!
        if (!at.anchor) return
        ;[at.anchor, at.cursor] = [at.cursor, at.anchor]
        wantX = null
        const now = here()
        if (now) { reveal(now.f, now.v, now.pos); refresh() }
        return
      }
      case 'reselect': {
        if (!previous || previous.surface !== h.f.surface.id) return
        const v = h.f.view(previous.side)
        const a = previous.anchor && resolve(v, previous.anchor), b = resolve(v, previous.cursor)
        if (!a || !b) return
        places.now = { surface: previous.surface, side: previous.side, anchor: previous.anchor, cursor: previous.cursor }
        setMode(previous.mode)
        reveal(h.f, v, b.pos)
        return refresh()
      }
      case 'step': return toBlock(h, c.dir, cancelled)
      case 'enter': return act(h)
      case 'scroll': return scroll(h, c.size, c.dir, cancelled)
    }
  }

  async function yankMotion(h: Here, start: Place['cursor'], to: { v: TextView; pos: Pos }, spec: MotionSpec, cancelled: () => boolean): Promise<void> {
    let v = to.v, pos = to.pos
    let from = resolve(v, start)?.pos
    const origin = Number(start.durable.container.slice(2))
    const end = turnOfLine(v, pos.line)
    // a far motion: everything it takes must be in the page, within the selection's limit
    if (isWhole(h.f) && origin && end && origin !== end) {
      const last = origin + Math.sign(end - origin) * Math.min(Math.abs(end - origin), MAX_TURNS - 1)
      const mark = markAt(v, pos)
      await holdTurns(origin, last)
      held = 'yank'
      for (let t = Math.min(origin, last); t <= Math.max(origin, last); t++) if (!await waitFor(() => turnReady(t), 6000, cancelled)) return
      v = frontSurface()!.view(places.now!.side)
      from = resolve(v, start)?.pos
      pos = resolve(v, mark)?.pos ?? pos
      if (last !== end) {
        say(`A selection holds at most ${MAX_TURNS} turns`)
        const lines = [...Array(v.count).keys()].filter(i => turnOfLine(v, i) === last)
        const line = lines[end > origin ? lines.length - 1 : 0]!
        pos = { line, col: end > origin ? lastCol(v.text(line)) : 0 }
      }
    }
    if (!from) return
    places.now!.cursor = start
    const special = spec.motion === 'w' || spec.motion === 'W' || spec.motion === 'l' || spec.motion === '}'
    const s = special ? motionSpan(v, from, spec) : span(v, from, pos, motionKind(spec))
    if (s) await yank(h, v, s)
    else refresh()
  }

  // ---- in and out
  function enter(): boolean {
    const f = frontSurface()
    if (!f) return false
    const root = f.surface.root()!
    const chosen = currentSelection()
    let at: { v: TextView; pos: Pos; anchor: Pos | null } | null = null
    if (chosen) at = { v: chosen.view, pos: lastOf(chosen.view, chosen), anchor: chosen.from }
    else {
      const was = memory.get(f.surface.id)
      if (was) {
        const v = f.view(was.side)
        const r = v.count ? resolve(v, was.cursor) : null
        const rect = r && charRect(v, r.pos)
        const band = f.surface.band()
        if (r && rect && rect.top >= band.top - 1 && rect.bottom <= band.bottom + 1) at = { v, pos: r.pos, anchor: null }
      }
      if (!at) {
        const v = f.view('r')
        const pos = v.count ? firstRow(v, f.surface.band()) : null
        if (pos) at = { v, pos, anchor: null }
      }
    }
    if (!at) { say('No text in view'); return false }
    stopScrolling()
    cancelStep()
    setFollow(false)
    // a focused button would answer `Enter` in place of the text under the cursor
    const focused = document.activeElement as HTMLElement | null
    if (focused && root.ownerDocument.body !== focused && focused.matches('a, button, summary, input, .img-chip')) focused.blur()
    setAskKeyOff(true)
    wantX = null
    ours = !!chosen
    places.now = { surface: f.surface.id, side: at.v.side, cursor: markAt(at.v, at.pos), anchor: at.anchor ? markAt(at.v, at.anchor) : null }
    setMode(at.anchor ? 'visual' : 'cursor')
    refresh()
    return true
  }

  function leave(): void {
    token++
    clearTimeout(again)
    if (!mode()) return
    if (places.now) memory.set(places.now.surface, { ...places.now, anchor: null })
    remember()
    setMode(null)
    setPendingKeys('')
    clearSelection()
    box.hide()
    if (held) { held = ''; releaseTurns() }
    if (askKeyOff()) setAskKeyOff(false)
  }

  // ---- the mouse moves the cursor and selects
  const CONTROLS = 'a, button, input, select, textarea, label, .sticky-prompt, .img-chip'
  function mouseDown(e: MouseEvent): void {
    if (!mode() || e.button !== 0) return
    const t = e.target as Element
    if (!frontSurface()?.surface.root()?.contains(t) || t.closest(CONTROLS)) return
    pressed = true
    token++
    clearTimeout(selecting)
    // the native selection is the reader's while they drag
    ours = false
  }
  function mouseUp(e: MouseEvent): void {
    if (!pressed) return
    pressed = false
    const { clientX: x, clientY: y } = e
    // after the browser has updated its selection
    setTimeout(() => {
      const f = frontSurface()
      if (!f || !mode()) return
      const root = f.surface.root()!
      const sel = document.getSelection()
      const range = sel && sel.rangeCount && !sel.isCollapsed && sel.anchorNode && root.contains(sel.anchorNode) && root.contains(sel.focusNode) ? sel.getRangeAt(0) : null
      wantX = null
      if (range) {
        const v = f.view(f.buffer.sideOf(range.startContainer) ?? 'r')
        const from = v.posOf(range.startContainer, range.startOffset, 'start'), to = v.posOf(range.endContainer, range.endOffset, 'end')
        if (from && to && comparePos(from, to) < 0) {
          const back = sel!.anchorNode === range.endContainer && sel!.anchorOffset === range.endOffset
          const last = lastOf(v, { from, to, linewise: false })
          ours = true
          places.now = { surface: f.surface.id, side: v.side, anchor: markAt(v, back ? last : from), cursor: markAt(v, back ? from : last) }
          setMode('visual')
          return refresh()
        }
      }
      const doc = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null }
      const caret = doc.caretPositionFromPoint?.(x, y)
      const r = caret ? null : document.caretRangeFromPoint?.(x, y)
      const node = caret?.offsetNode ?? r?.startContainer
      if (!node || !root.contains(node)) return refresh()
      const v = f.view(f.buffer.sideOf(node) ?? 'r')
      let pos = v.posOf(node, caret?.offset ?? r!.startOffset, 'start')
      if (!pos) return refresh()
      pos = { line: pos.line, col: Math.min(pos.col, lastCol(v.text(pos.line))) }
      // the caret is between characters: take the one clicked
      const rect = charRect(v, pos)
      if (rect && x < rect.left && pos.col > 0) pos = { line: pos.line, col: colAt(v, pos.line, rowOf(v, pos), x) }
      remember()
      places.now = { surface: f.surface.id, side: v.side, anchor: null, cursor: markAt(v, pos) }
      setMode('cursor')
      refresh()
    })
  }

  async function searchEnter(): Promise<void> {
    const my = ++token
    await settle()
    if (my !== token || !mode()) return
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    await afterSearch(() => my !== token || !mode())
  }

  return {
    enter,
    leave,
    run,
    refresh,
    cancel: () => { token++ },
    copy,
    writing: () => writes > 0,
    mouseDown,
    mouseUp,
    searchEnter,
    dispose() {
      window.removeEventListener('keyup', onKeyUp, true)
      leave()
      memory.clear()
      previous = null
      box.hide()
    },
  }
}
