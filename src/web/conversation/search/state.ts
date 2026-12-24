// Search (design D11): the query, scope and filters, the hits per turn from the daemon (all turns, nothing rendered
// to count them) and the stepping through them. Only mounted turns have DOM to mark: stepping into a turn that is not
// mounted scrolls there, waits for it to render (and opens the tool calls that hold the match), and marks it.
import { createEffect, createSignal, on, onCleanup } from 'solid-js'
import type { SearchHit, SearchKind, SearchResult } from '../../../shared/model'
import { fetchBlob } from '../data/blobs'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { scrollToTurn, userScroll } from '../nav'
import { prefs } from '../prefs'
import { currentTurn, openFile, searchOpen, setSearchOpen, setToolOpen } from '../ui'
import { barBottom, headerH, sectionEl, stable, START_GAP, waitFor } from '../viewport'
import { clearFallbackMarks, clearMarks, findMatches, hasHighlights, paint, rectOf, type Match } from './matches'
import { setRawOpen, setRowOpen } from '../agents/state'

export type Scope = 'turn' | 'all'
export const KINDS: SearchKind[] = ['prompts', 'responses', 'tools', 'code', 'diagrams']

function loadKinds(): Record<SearchKind, boolean> {
  const k = Object.fromEntries(KINDS.map(x => [x, true])) as Record<SearchKind, boolean>
  try { Object.assign(k, JSON.parse(prefs.get('cp-search-in') || '{}')) } catch { /* ignore */ }
  return k
}

export const [query, setQuery] = createSignal('')
export const [scope, setScopeSignal] = createSignal<Scope>(prefs.get('cp-search-all') === '1' ? 'all' : 'turn')
export const [kinds, setKindsSignal] = createSignal<Record<SearchKind, boolean>>(loadKinds())
export const [info, setInfo] = createSignal({ cur: 0, total: 0, turns: 0, busy: false, error: false })
/** Bumped by openSearch: the bar focuses and selects its field. */
export const [focusTick, setFocusTick] = createSignal(0)

export function setScope(s: Scope): void { prefs.set('cp-search-all', s === 'all' ? '1' : '0'); setScopeSignal(s) }
export function toggleKind(k: SearchKind): void {
  const next = { ...kinds(), [k]: !kinds()[k] }
  prefs.set('cp-search-in', JSON.stringify(next))
  setKindsSignal(next)
}

/** The session has agents: the bar says that their own steps are not searched (subagent-view U11). */
export const hasAgents = (): boolean => (session?.state.index?.agents?.total ?? 0) > 0

export function openSearch(): void { if (openFile()) return; /* off while a file shows */ setSearchOpen(true); setFocusTick(t => t + 1) }
export function closeSearch(): void { setSearchOpen(false) }
export const toggleSearch = (): void => (searchOpen() ? closeSearch() : openSearch())

// ---- engine
let session: Session | undefined
let transport: Transport | undefined
let runGen = 0 // a search (query, scope or filter change)
let stepGen = 0 // a step or the jump that follows a search
let refreshGen = 0 // a marking pass
let hits: SearchHit[] = [] // turns with matches, ascending ('turn' scope: just that turn)
let scopeTurn = 0
let cursor: { turn: number; i: number } | null = null
let lists = new Map<number, Match[]>() // DOM matches of the mounted turns, from the last marking pass
let running: Promise<void> = Promise.resolve()
let abort: AbortController | undefined
let mo: MutationObserver | undefined

const needle = (): string => query().toLowerCase()
const wanted = (): Set<SearchKind> => new Set(KINDS.filter(k => kinds()[k]))
const active = (): boolean => searchOpen() && !!query().trim() && wanted().size > 0
const order = (): number[] => hits.map(h => h.turn)

function updateInfo(busy = false, error = false): void {
  if (!active()) { setInfo({ cur: 0, total: 0, turns: 0, busy: false, error: false }); return }
  // the daemon's count, except for a turn that is on the page and was searched there (its own count is what stepping goes through)
  const eff = (h: SearchHit): number =>
    scope() === 'turn' ? (lists.get(h.turn)?.length ?? 0) : cursor?.turn === h.turn && lists.has(h.turn) ? lists.get(h.turn)!.length : h.count
  let total = 0
  let before = 0
  for (const h of hits) {
    if (cursor && h.turn < cursor.turn) before += eff(h)
    total += eff(h)
  }
  setInfo({ cur: cursor ? before + cursor.i + 1 : 0, total, turns: hits.length, busy, error })
}

const currentMatch = (): Match | undefined => (cursor ? lists.get(cursor.turn)?.[cursor.i] : undefined)
/** Where the current match is, for the cursor (cursor mode's `Enter`, `n`, `N`): a text range, or the diagram. */
export const currentMatchAt = (): Range | Element | null => currentMatch()?.range ?? currentMatch()?.block ?? null

/** Run the search that was waiting and land on a match, without stepping past the one already shown. */
export async function settle(): Promise<void> {
  if (pendingRun) return step(1)
  await running
  if (!cursor) await step(1)
}

/** Mark the matches of every mounted turn (of the scope turn only, in 'turn' scope). Resolves once the newest pass is done. */
let latest: Promise<void> = Promise.resolve()
function refresh(): Promise<void> {
  const my = ++refreshGen
  latest = pass(my)
  return latest.then(() => (my === refreshGen ? undefined : latest)) // superseded: wait for the newest
}
async function pass(my: number): Promise<void> {
  if (!active()) return
  const q = needle()
  const want = wanted()
  if (!hasHighlights()) clearFallbackMarks() // the Ranges of the last pass die with the marks
  const next = new Map<number, Match[]>()
  const secs = [...document.querySelectorAll<HTMLElement>('section.turn[data-mounted="true"]')]
    .filter(s => scope() === 'all' || Number(s.dataset.n) === scopeTurn)
  for (const s of secs) {
    const found = await findMatches(s, q, want, () => my !== refreshGen)
    if (my !== refreshGen) return
    next.set(Number(s.dataset.n), found)
  }
  lists = next
  const len = cursor ? lists.get(cursor.turn)?.length : undefined
  if (cursor && len !== undefined && cursor.i >= len) cursor.i = Math.max(0, len - 1)
  paint([...lists.values()].flat(), currentMatch())
  mo?.takeRecords()
  updateInfo()
}

let refreshTimer: ReturnType<typeof setTimeout> | undefined
const scheduleRefresh = () => { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => void refresh(), 150) }

/** Tool text only exists in the page while a call is open: open the calls of `t` that hold the query. */
async function openToolHits(t: number, q: string, my: number): Promise<void> {
  if (!kinds().tools || !session) return
  session.ensureLoaded(t)
  const rec = await waitFor(() => { const r = session!.state.turns[t]; return r?.state === 'data' ? r : null }, 5000, () => my !== stepGen)
  if (!rec || my !== stepGen) return
  const has = async (ref: string | undefined) => {
    if (!ref) return false
    try { return (await fetchBlob(transport!, session!.id, ref)).text.toLowerCase().includes(q) } catch { return false }
  }
  let opened = false
  // an Agent call is a row of its own when the daemon serves agents (subagent-view U1): a match in its task or report opens the row and
  // its raw part (U11); the agent's own steps are not searched
  const agentRows = !!session.state.index?.agents
  for (const it of rec.turn.items) {
    if (it.kind !== 'tools') continue
    const flags = await Promise.all(it.calls.map(async c => `${c.name} ${c.label}`.toLowerCase().includes(q) || (await has(c.inRef)) || (await has(c.outRef))))
    if (my !== stepGen) return
    const calls = it.calls.filter((_, i) => flags[i])
    if (!calls.length) continue
    for (const c of calls) {
      if (agentRows && c.agent) { setRowOpen(c.id, true); setRawOpen(c.id, true) }
      else { setToolOpen(`g:${it.calls[0]!.id}`, true); setToolOpen(`c:${c.id}`, true) }
    }
    opened = true
  }
  if (!opened) return
  await waitFor(() => {
    const s = sectionEl(t)
    return s && [...s.querySelectorAll('details.tool-call[open] .call-part, .ag-raw[open] .call-part')].every(p => p.querySelector('.md-block')) ? s : null
  }, 4000, () => my !== stepGen)
}

/** Make turn `t` ready to be searched on the page: mounted and rendered, its matching tool calls open. */
async function prepareTurn(t: number, my: number): Promise<Match[]> {
  let sec = sectionEl(t)
  if (!sec || sec.dataset.mounted !== 'true') scrollToTurn(t, { align: 'start' })
  sec = await waitFor(() => { const s = sectionEl(t); return s?.dataset.ready === 'true' ? s : null }, 8000, () => my !== stepGen)
  if (!sec || my !== stepGen) return []
  await openToolHits(t, needle(), my)
  if (my !== stepGen) return []
  await stable(sec, () => my !== stepGen) // sections around it are still taking their real heights; the page corrects for them
  if (my !== stepGen) return []
  await refresh()
  return lists.get(t) ?? []
}

/** Bring the match into view, clear of the header and stuck bar; again a few times while content around it settles.
 * `force` (a new turn): scroll even when it is visible, so the turn start lands in place when the match is near it. */
function reveal(my: number, force: boolean): void {
  const attempt = (force: boolean): boolean => {
    const m = currentMatch()
    if (!m) return false
    const el = m.range?.startContainer.parentElement ?? m.block
    const up = el?.closest('.user-prompt.collapsed')
    if (up) { up.querySelector<HTMLElement>('.prompt-more')?.click(); return true }
    const r = rectOf(m)
    const bb = barBottom()
    const H = window.innerHeight
    if (!force && r.top >= bb + 8 && r.bottom <= H - 8) return false
    // the match a third of the way down the free area; a match near its turn's top lands with the turn's start
    // under the header instead, so the turn counter and the stuck bar name the turn the match is in
    let d = r.top - (bb + (H - bb) * 0.3)
    const sec = el?.closest('section.turn')
    if (sec) d = Math.max(d, sec.getBoundingClientRect().top - headerH() - START_GAP)
    if (Math.abs(d) < 2) return false
    userScroll()
    window.scrollBy({ top: d, behavior: 'instant' })
    return true
  }
  let tries = 0
  const again = (f: boolean) => { if (my === stepGen && tries++ < 4 && attempt(f)) setTimeout(() => again(false), 120) }
  again(force)
}

async function show(my: number, force = false): Promise<void> {
  if (hasHighlights()) paint([...lists.values()].flat(), currentMatch())
  else await refresh()
  if (my !== stepGen) return
  updateInfo()
  reveal(my, force)
}

async function activate(t: number, which: 'first' | 'last', my: number, left = order().length): Promise<void> {
  const list = await prepareTurn(t, my)
  if (my !== stepGen) return
  if (!list.length) {
    // the daemon counted text the page does not show (markup between words, a cut-off blob): the next turn instead
    const o = order()
    const next = o[(o.indexOf(t) + (which === 'first' ? 1 : -1) + o.length) % o.length]
    if (left > 1 && next !== undefined && next !== t) return activate(next, which, my, left - 1)
    cursor = null
    updateInfo()
    return
  }
  cursor = { turn: t, i: which === 'first' ? 0 : list.length - 1 }
  await show(my, true)
}

/** The first turn with a hit at or after the one on screen (or the first). */
function startTurn(): number | undefined {
  const o = order()
  return o.find(t => t >= currentTurn()) ?? o[0]
}

export async function step(dir: 1 | -1): Promise<void> {
  if (!active()) return
  if (pendingRun) { // Enter right after typing: the search that was waiting runs now and lands on its first match
    clearTimeout(timer)
    pendingRun = false
    running = search(true)
    await running
    return
  }
  await running
  if (pendingRun) return // typing went on while waiting
  const my = ++stepGen
  const o = order()
  if (!o.length) return
  if (!cursor) { const t = startTurn(); if (t !== undefined) await activate(t, dir > 0 ? 'first' : 'last', my); return }
  const list = lists.get(cursor.turn) ?? []
  const j = cursor.i + dir
  if (j >= 0 && j < list.length) {
    cursor = { turn: cursor.turn, i: j }
    await show(my)
    return
  }
  const at = o.indexOf(cursor.turn)
  const next = at < 0 ? startTurn()! : o[(at + dir + o.length) % o.length]!
  await activate(next, dir > 0 ? 'first' : 'last', my)
}

async function search(jump: boolean): Promise<void> {
  const my = ++runGen
  ++stepGen
  ++refreshGen
  abort?.abort()
  cursor = null
  lists = new Map()
  hits = []
  if (!active()) { clearMarks(); updateInfo(); return }
  scopeTurn = currentTurn()
  updateInfo(true)
  if (scope() === 'turn') hits = [{ turn: scopeTurn, count: 0, kinds: {} }]
  else {
    abort = new AbortController()
    const kindsCsv = KINDS.filter(k => kinds()[k]).join(',')
    try {
      const r = await transport!.fetch(`search?q=${encodeURIComponent(query().slice(0, 200))}&in=${kindsCsv}`, { signal: abort.signal })
      if (!r.ok) throw new Error(String(r.status))
      const res = (await r.json()) as SearchResult
      if (my !== runGen) return
      hits = res.hits
    } catch (e) {
      if (my === runGen && (e as Error).name !== 'AbortError') { clearMarks(); updateInfo(false, true) }
      return
    }
  }
  if (my !== runGen) return
  await refresh()
  if (jump) {
    const t = scope() === 'turn' ? scopeTurn : startTurn()
    const s = ++stepGen
    if (t !== undefined && hits.length) await activate(t, 'first', s)
    else updateInfo()
  }
  updateInfo()
}

let timer: ReturnType<typeof setTimeout> | undefined
let pendingRun = false
function schedule(jump: boolean, ms = 180): void {
  clearTimeout(timer)
  pendingRun = jump
  timer = setTimeout(() => { pendingRun = false; running = search(jump) }, ms)
}

function reset(): void {
  clearTimeout(timer)
  runGen++; stepGen++; refreshGen++
  abort?.abort()
  cursor = null; lists = new Map(); hits = []
  clearMarks()
  setQuery('')
  updateInfo()
}

/** Wires the engine to the page; call once from the App. */
export function initSearch(s: Session, t: Transport): void {
  session = s
  transport = t
  createEffect(on([query, scope, kinds], () => { if (searchOpen()) schedule(true) }, { defer: true }))
  createEffect(on(currentTurn, () => { if (searchOpen() && scope() === 'turn' && query().trim()) schedule(false, 250) }, { defer: true }))
  createEffect(on(searchOpen, open => {
    if (!open) { mo?.disconnect(); mo = undefined; reset(); return }
    const main = document.getElementById('content')
    if (main && !mo) {
      mo = new MutationObserver(() => { if (active()) scheduleRefresh() })
      mo.observe(main, { childList: true, subtree: true, characterData: true })
    }
  }))
  onCleanup(() => { mo?.disconnect(); clearTimeout(timer); clearTimeout(refreshTimer) })
}
