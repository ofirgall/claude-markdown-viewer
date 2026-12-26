// The virtual list's controller (design D7-D9). No scroll handler reads layout: mounting, stuck prompts,
// the current turn and "back at the end" come from IntersectionObservers; height changes from
// ResizeObservers. The scroll listener only compares scrollY with its last value.
import { batch } from 'solid-js'
import type { IndexTurn } from '../../../shared/model'
import type { Session } from '../data/session'
import { registerList, type ListNav, type ScrollOpts, type TurnScrollOpts } from '../nav'
import { yieldTask } from '../viewport'
import { agentViewOpen, appRoot, currentTurn, embedded, fileNav, follow, openFile, setCurrentTurn, setFollowSignal, setNewCount, setTurnCount } from '../ui'
import { createHeights, type Heights } from './heights'
import { reviewOpen } from '../review/state'

/** px between the top line (`--bar-top`) and a section's top when the list scrolls a turn to its start: the prompt is in the flow, not stuck. */
export const START_GAP = 6
/** A prompt counts as stuck once its section's top is this far under the top line, i.e. where its bar takes over in place. */
export const STUCK_LINE = -1
/** the current turn flips when a prompt is this far under the top line: past the start position, short of nothing */
const CURRENT_LINE = 44

export interface SectionHandle {
  n: number
  el: HTMLElement
  sentinel: HTMLElement
  entry(): IndexTurn
  mounted(): boolean
  mount(): void
  /** drop the body; `h` is the section's last measured height, which becomes its reserved height */
  unmount(h: number): void
  /** the height currently reserved (what the section has before its body is measured) */
  height(): number
}

export interface ListController extends ListNav {
  heights: Heights
  register(h: SectionHandle): () => void
  /** call once the sections of the first index are in the document */
  start(): void
  /** the address follows the current turn and follow mode (throttled); call when either changes */
  scheduleHash(): void
  /** for tests and debugging */
  mountedTurns(): number[]
  /** `fn` runs after each layout change has been measured and corrected (same frame, before paint): for tests and metrics */
  onLayout(fn: () => void): void
  /** true once the first position (end or #turn-N) has been applied */
  started(): boolean
  dispose(): void
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function createListController(session: Session): ListController {
  const doc = document.documentElement
  const scroller = () => (document.scrollingElement ?? doc) as HTMLElement
  const content = () => document.getElementById('content')
  const headerEl = () => document.querySelector('header') as HTMLElement | null
  let headerH = headerEl()?.offsetHeight || 50
  // the top line: where the stuck bar sits. A collapsed header is a strip over the page, so the line is the top of the screen.
  const topLine = (h: number) => (headerEl()?.classList.contains('pinned') ? h : 0)
  let barTop = topLine(headerH)
  // the width the ResizeObserver reports later (content box), so the cache key at start matches the one afterwards
  const contentWidth = (): number => {
    let el = content()
    // with the index in hand the list is made before its box is in the page: an empty one tells the width, since a guess
    // would look the kept heights up under another width
    const probe = el ? null : appRoot().appendChild(Object.assign(document.createElement('main'), { id: 'content' }))
    el ??= probe!
    const cs = getComputedStyle(el)
    const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    probe?.remove()
    return w
  }
  const heights = createHeights(session.id, contentWidth())

  const secs = new Map<number, SectionHandle>()
  const byEl = new Map<Element, SectionHandle>()
  const bySentinel = new Map<Element, SectionHandle>()
  const lastH = new Map<number, number>()

  let disposed = false
  let lastY = window.scrollY
  let progUntil = 0
  let armed = false // the reader scrolled since follow went off, so reaching the end turns it back on
  let endVisible = false
  let pending: { n: number; align: 'start' | 'end' } | null = null
  let pendingTimer: ReturnType<typeof setTimeout> | undefined
  let hashEnabled = false
  let started = false

  const now = () => performance.now()
  const markProgrammatic = (smooth: boolean) => { progUntil = now() + (smooth ? 2500 : 150) }

  // ---- follow
  const followOff = () => { if (follow()) setFollowSignal(false) }
  const followOn = () => {
    batch(() => { setFollowSignal(true); setNewCount(0) })
  }

  function pin(smooth = false): void {
    const el = scroller()
    const top = el.scrollHeight - el.clientHeight
    if (top - el.scrollTop <= 0.5 && !smooth) return
    markProgrammatic(smooth)
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
    if (!smooth) lastY = window.scrollY
  }

  // ---- mount / unmount (IntersectionObserver, hysteresis between 2 and 4 screens)
  // turns a selection spans stay in the DOM, its ends and the text between (cursor-copy-annotate D7); capped by the caller
  let held: { lo: number; hi: number } | null = null
  const isHeld = (n: number) => !!held && n >= held.lo && n <= held.hi
  /** let the normal rule take turns that are no longer held: observing again reports where they are now */
  function recheck(was: { lo: number; hi: number } | null) {
    for (let n = was?.lo ?? 1; was && n <= was.hi; n++) {
      const s = secs.get(n)
      if (s && !isHeld(n)) { ioUnmount.unobserve(s.el); ioUnmount.observe(s.el) }
    }
  }
  async function hold(from: number, to: number): Promise<void> {
    const next = { lo: Math.min(from, to), hi: Math.max(from, to) }
    const was = held
    held = next
    recheck(was)
    // one turn per task: thirty turns at once would be one long task
    for (let n = next.lo; n <= next.hi; n++) {
      const s = secs.get(n)
      if (!s || s.mounted()) continue
      mountSection(s)
      await yieldTask()
      if (held !== next || disposed) return
    }
  }
  function release(): void {
    const was = held
    held = null
    recheck(was)
  }
  function mountSection(s: SectionHandle) {
    lastH.set(s.n, s.height())
    s.mount()
    roSections.observe(s.el)
  }
  function unmountSection(s: SectionHandle, h: number) {
    roSections.unobserve(s.el)
    heights.set(s.entry(), h)
    lastH.set(s.n, h)
    s.unmount(h)
  }
  const ioMount = new IntersectionObserver(es => {
    for (const e of es) {
      const s = byEl.get(e.target)
      if (s && e.isIntersecting && !s.mounted()) mountSection(s)
    }
  }, { rootMargin: '200% 0px' })
  const ioUnmount = new IntersectionObserver(es => {
    // jumps close together put an old and a new entry for a section in one batch: only the last one is true
    const latest = new Map(es.map(e => [e.target, e]))
    for (const e of latest.values()) {
      const s = byEl.get(e.target)
      if (s && !e.isIntersecting && s.mounted() && !isHeld(s.n)) unmountSection(s, e.boundingClientRect.height)
    }
  }, { rootMargin: '400% 0px' })

  // ---- sticky and current turn: sentinels above a line at the top
  const above = new Set<number>()
  let maxAbove = 0
  const setCurrent = () => {
    const c = maxAbove || (secs.size ? 1 : 0)
    if (c !== currentTurn()) setCurrent_(c)
  }
  const setCurrent_ = (c: number) => {
    secs.get(currentTurn())?.el.classList.remove('reading')
    secs.get(c)?.el.classList.add('reading') // its stuck bar casts the shadow
    setCurrentTurn(c)
    scheduleHash()
  }
  let ioStuck: IntersectionObserver
  let ioCurrent: IntersectionObserver
  // An IntersectionObserver only reports when an element enters or leaves the root, so a sentinel that jumps from far
  // below the line to far above it (a turn jump, a scrollbar drag) would never be reported by a "crossed the line" test.
  // Instead the root is the band from far above the page down to the line: a sentinel is "above the line" exactly while
  // it intersects, and every flip of that, jump or not, is reported.
  function buildLineObservers() {
    ioStuck?.disconnect()
    ioCurrent?.disconnect()
    const band = (line: number) => ({ rootMargin: `100000px 0px -${Math.max(0, Math.round(window.innerHeight - line))}px 0px` })
    ioStuck = new IntersectionObserver(es => {
      for (const e of es) bySentinel.get(e.target)?.el.classList.toggle('stuck', e.isIntersecting)
    }, band(barTop + STUCK_LINE))
    ioCurrent = new IntersectionObserver(es => {
      let changed = false
      for (const e of es) {
        const s = bySentinel.get(e.target)
        if (!s) continue
        if (e.isIntersecting) {
          if (!above.has(s.n)) { above.add(s.n); changed = true; if (s.n > maxAbove) maxAbove = s.n }
        } else if (above.delete(s.n)) {
          changed = true
          if (s.n === maxAbove) { maxAbove = 0; for (const k of above) if (k > maxAbove) maxAbove = k }
        }
      }
      if (changed) setCurrent()
    }, band(barTop + CURRENT_LINE))
    for (const s of secs.values()) { ioStuck.observe(s.sentinel); ioCurrent.observe(s.sentinel) }
  }
  let resizeTimer: ReturnType<typeof setTimeout> | undefined
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(buildLineObservers, 150) }
  window.addEventListener('resize', onResize)
  buildLineObservers()

  // ---- end of the conversation: back in view turns follow on (after the reader scrolled)
  const endSentinel = document.createElement('div')
  endSentinel.className = 'end-sentinel'
  endSentinel.setAttribute('aria-hidden', 'true')
  const ioEnd = new IntersectionObserver(es => {
    for (const e of es) {
      // measured again: an entry can describe the page from before a jump that has happened since
      endVisible = e.isIntersecting && endSentinel.getBoundingClientRect().top <= window.innerHeight + 1
      if (endVisible && armed && !follow()) followOn()
    }
  })

  // ---- height changes: measure, keep the visible content still, pin to the end in follow mode.
  // Native scroll anchoring is off (overflow-anchor: none in conversation.css): it lands a frame after the layout
  // change in Chromium, is applied inconsistently around our own corrections in WebKit, and does not exist in Safari.
  // The list anchors to the content at the top of the screen itself: an element picked under the header, with where it
  // was. Whenever layout changes (a section above renders taller than its stand-in, a diagram draws, a block is
  // measured) and follow is off, the element's drift from where it should be, given how far the page scrolled, is
  // scrolled away in the same frame. Reads happen in observer callbacks and, while the page moves, once per frame from a requestAnimationFrame, never inside a scroll handler.
  interface Anchor { el: Element; top: number; y: number }
  let anchor: Anchor | null = null
  let anchorSection: Anchor | null = null // fallback when the precise element was replaced (a skeleton gives way to the body)
  const STABLE = '.user-prompt, .assistant-msg, details.tool-group, .turn-items'
  function captureAnchor(): void {
    const x = Math.round(window.innerWidth / 2)
    let pick: Element | null = null
    let standIn: Element | null = null // a section whose body is not mounted: all there is to anchor to
    for (const dy of [3, 18, 40, 72, 120, 180]) {
      let el = document.elementFromPoint(x, headerH + dy)
      if (!el || !el.closest('#content') || el.closest('.sticky-prompt') || el.id === 'content') continue
      if (el.classList.contains('turn')) { standIn = el; continue } // the last one: the section filling the screen, not the previous one's padding
      // rendered Markdown blocks persist (keyed); skeletons and plain fallbacks do not: anchor to their stable parent
      if (!el.closest('.md')) el = el.closest(STABLE)
      if (!el) continue
      if (!pick) pick = el
      if (el.getBoundingClientRect().height < 500) { pick = el; break }
    }
    pick ??= standIn
    if (navTarget) pick = navTarget.el // just navigated there: that turn is what to keep still
    const y = window.scrollY
    anchor = pick ? { el: pick, top: pick.getBoundingClientRect().top, y } : null
    const sec = pick?.closest('section.turn')
    anchorSection = sec ? { el: sec, top: sec.getBoundingClientRect().top, y } : null
  }
  function correct(): void {
    const a = anchor?.el.isConnected ? anchor : anchorSection
    if (!a) return
    const drift = a.el.getBoundingClientRect().top - (a.top - (window.scrollY - a.y))
    if (Math.abs(drift) < 0.5) return
    markProgrammatic(false)
    window.scrollBy({ top: drift, behavior: 'auto' })
    lastY = window.scrollY
  }
  let navTarget: SectionHandle | null = null
  let navTimer: ReturnType<typeof setTimeout> | undefined
  const layoutFns: (() => void)[] = []
  // Re-pick the anchor once per frame while the page moves, from a rAF (not the scroll handler): after a jump or a long
  // scroll the old anchor is far from the screen and could not see a change next to the content being read.
  let captureQueued = false
  const captureSoon = () => {
    if (captureQueued) return
    captureQueued = true
    requestAnimationFrame(() => { captureQueued = false; if (!follow() && !keepAnchor()) captureAnchor() })
  }
  /**
   * While the page moves a little at a time (a cursor going down line by line), the anchor picked last is still where a new
   * pick would look: read where it is now and keep it. Picking hit-tests the page, which after each scroll repaints all of
   * a long selection first (about 17 ms over thirty big turns, cursor-copy-annotate 3.9).
   */
  function keepAnchor(): boolean {
    const a = anchor
    if (navTarget || !a || !a.el.isConnected || a.el.classList.contains('turn')) return false
    const r = a.el.getBoundingClientRect()
    // as a pick would choose: under the header within its reach, and not a block taller than it settles for
    if (r.height >= 500 || r.bottom < headerH + 3 || r.top > headerH + 180) return false
    const y = window.scrollY
    anchor = { el: a.el, top: r.top, y }
    const sec = a.el.closest('section.turn')
    anchorSection = sec ? { el: sec, top: sec.getBoundingClientRect().top, y } : null
    return true
  }

  const roSections = new ResizeObserver(entries => {
    let realign = false
    for (const e of entries) {
      const s = byEl.get(e.target)
      if (!s) continue
      const h = e.borderBoxSize?.[0]?.blockSize ?? e.contentRect.height
      lastH.set(s.n, h)
      heights.set(s.entry(), h)
      if (pending && pending.n === s.n) realign = true
    }
    if (!follow()) correct()
    if (realign && pending) alignTo(pending.n, pending.align, false)
    if (!follow()) captureAnchor()
    for (const f of layoutFns) f()
  })

  const roContent = new ResizeObserver(entries => {
    const e = entries[entries.length - 1]
    if (e) heights.setWidth(e.contentRect.width)
    const sh = scroller().scrollHeight
    if (sh < pageH - 0.5) shrankAt = now()
    pageH = sh
    if (follow()) pin()
  })
  const setHeader = (h: number) => {
    const top = topLine(h)
    doc.style.setProperty('--header-h', `${h}px`)
    doc.style.setProperty('--bar-top', `${top}px`)
    headerH = h
    if (Math.abs(top - barTop) >= 1) { barTop = top; buildLineObservers() }
  }
  const roHeader = new ResizeObserver(entries => {
    const e = entries[entries.length - 1]
    setHeader(e?.borderBoxSize?.[0]?.blockSize ?? headerEl()?.offsetHeight ?? headerH)
  })

  // ---- scroll: user or programmatic?
  let pageH = scroller().scrollHeight // the page's height as last seen, to tell a clamp from a scroll
  let shrankAt = -1e9
  const onScroll = () => {
    const y = window.scrollY
    const dy = y - lastY
    lastY = y
    if (Math.abs(dy) < 0.5) return
    captureSoon()
    const sh = scroller().scrollHeight
    // a clamp lands exactly on the new end; under load its scroll event can come after the shrink window, so landing on
    // the end with no input behind the move counts too (a reader's scroll up leaves the end)
    const atEnd = y >= sh - scroller().clientHeight - 1
    const clamped = dy < 0 && follow() && !dragging && now() >= intentUntil && (sh < pageH - 0.5 || now() - shrankAt < 500 || atEnd)
    pageH = sh
    if (now() < progUntil) return
    // an unflagged move is the reader's (wheel, keys, scrollbar, touch, find)
    if (pending) { pending = null; clearTimeout(pendingTimer) }
    navTarget = null
    if (dy < 0) {
      // Upward with no input behind it (wheel, keys, touch and the scrollbar set the intent) while the page got shorter is
      // the browser clamping scrollTop (a turn re-rendering under load); the content grows back and the pin follows it.
      if (clamped) return
      // just asked to follow, and no input since: the tail of a smooth scroll the reader started before (a PageUp's
      // animation outlives the pin) is not the reader scrolling away; land on the end again
      if (follow() && now() < pinGuardUntil && now() >= intentUntil) { pin(); return }
      followOff()
      armed = false
    } else if (!follow() && (dragging || now() < intentUntil)) {
      // only the reader's own downward scroll counts: a pin's scroll event arriving late must not turn follow back on
      armed = true
      if (endVisible) followOn()
    }
  }
  // the reader's own input outranks a programmatic move still in flight (re-pinning while content settles)
  let intentUntil = 0
  let pinGuardUntil = 0 // after scrollToEnd: upward moves with no input behind them re-pin (see onScroll)
  let dragging = false
  const intent = () => { progUntil = 0; intentUntil = now() + 800 }
  const userMoves = intent
  const onWheel = (e: WheelEvent) => {
    if (openFile() || agentViewOpen()) return // over the file view or the agent view: not the conversation's scroll
    intent()
    navTarget = null
    if (e.deltaY < 0 && window.scrollY > 0 && !e.ctrlKey) { followOff(); armed = false; pending = null }
  }
  const onKey = (e: KeyboardEvent) => {
    if (openFile() || agentViewOpen()) return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const t = e.target as HTMLElement | null
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
    intent()
    if (window.scrollY > 0 && (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home' || (e.key === ' ' && e.shiftKey))) { followOff(); armed = false; pending = null }
  }
  window.addEventListener('wheel', onWheel, { passive: true })
  window.addEventListener('keydown', onKey, { passive: true })
  window.addEventListener('touchmove', userMoves, { passive: true })
  // a press on the page's own scrollbar targets the root element
  const onPointer = (e: PointerEvent) => { if (e.target === doc) { intent(); dragging = true } }
  const onPointerEnd = () => { dragging = false }
  window.addEventListener('pointerdown', onPointer, { passive: true })
  window.addEventListener('pointerup', onPointerEnd, { passive: true })
  window.addEventListener('pointercancel', onPointerEnd, { passive: true })
  const onScrollEnd = () => { progUntil = Math.min(progUntil, now() + 60) }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('scrollend', onScrollEnd, { passive: true })

  // ---- navigation
  function alignTo(n: number, align: 'start' | 'end', smooth: boolean): void {
    const s = secs.get(n)
    if (!s) return
    const r = s.el.getBoundingClientRect()
    const y = window.scrollY
    const top = align === 'end' ? r.bottom + y - window.innerHeight + 24 : r.top + y - barTop - START_GAP
    markProgrammatic(smooth)
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' })
    if (!smooth) { lastY = window.scrollY; requestAnimationFrame(captureAnchor) }
    captureSoon()
  }

  function goTo(n: number, o: TurnScrollOpts, arm: boolean): void {
    const align = o.align ?? 'start'
    const smooth = o.behavior === 'smooth'
    followOff()
    armed = arm
    clearTimeout(pendingTimer)
    // an end-aligned turn may be a stand-in whose body renders taller or shorter: hold the alignment while it settles
    pending = !smooth && align === 'end' ? { n, align } : null
    if (pending) pendingTimer = setTimeout(() => { pending = null }, 1500)
    clearTimeout(navTimer)
    navTarget = secs.get(n) ?? null
    navTimer = setTimeout(() => { navTarget = null }, 2000)
    alignTo(n, align, smooth)
    if (arm) {
      // landing with the end already in view counts as reaching it
      // (measured now: the observer's flag can still be from before the jump and would put follow back on right after `g`)
      requestAnimationFrame(() => requestAnimationFrame(() => { if (armed && !follow() && endSentinel.getBoundingClientRect().top <= window.innerHeight + 1) followOn() }))
    }
  }

  const api: ListController = {
    heights,
    register(s) {
      secs.set(s.n, s)
      byEl.set(s.el, s)
      bySentinel.set(s.sentinel, s)
      lastH.set(s.n, s.height())
      setTurnCount(secs.size)
      ioMount.observe(s.el)
      ioUnmount.observe(s.el)
      ioStuck.observe(s.sentinel)
      ioCurrent.observe(s.sentinel)
      if (!currentTurn()) setCurrent()
      return () => {
        ioMount.unobserve(s.el)
        ioUnmount.unobserve(s.el)
        ioStuck.unobserve(s.sentinel)
        ioCurrent.unobserve(s.sentinel)
        roSections.unobserve(s.el)
        secs.delete(s.n)
        byEl.delete(s.el)
        bySentinel.delete(s.sentinel)
        lastH.delete(s.n)
        if (above.delete(s.n) && s.n === maxAbove) { maxAbove = 0; for (const k of above) if (k > maxAbove) maxAbove = k }
        setTurnCount(secs.size)
        setCurrent()
      }
    },
    start() {
      history.scrollRestoration = 'manual'
      started = true
      const main = content()
      if (main) {
        main.append(endSentinel)
        ioEnd.observe(endSentinel)
        roContent.observe(main)
      }
      const h = headerEl()
      // measured now, not at the observer's first report: the first position below depends on it
      if (h) { setHeader(h.getBoundingClientRect().height); roHeader.observe(h) }
      const m = embedded() ? null : /^#turn-(\d+)$/.exec(location.hash)
      const n = m ? Number(m[1]) : 0
      if (n >= 1 && n <= secs.size) {
        goTo(n, { align: 'start' }, false)
      } else {
        followOn()
        pin()
      }
      requestAnimationFrame(() => requestAnimationFrame(() => { hashEnabled = true; scheduleHash() }))
    },
    scrollToTurn: (n, o = {}) => goTo(n, o, true),
    scrollToEnd(o = {}) {
      pending = null
      // asking to follow outranks a key or wheel just before it: while its intent window ran, the page settling shorter
      // (a clamp) read as the reader scrolling up and turned follow straight back off
      intentUntil = 0
      pinGuardUntil = now() + 600
      followOn()
      pin(o.behavior === 'smooth')
    },
    scrollToTop(o: ScrollOpts = {}) {
      followOff()
      armed = true
      pending = null
      const smooth = o.behavior === 'smooth'
      markProgrammatic(smooth)
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
      if (!smooth) lastY = window.scrollY
    },
    scheduleHash,
    count: () => secs.size,
    userScroll: intent,
    hold,
    release,
    // disarmed, and the click that asked is no scroll of the reader: the page settling (turns re-measured, the anchor
    // correcting, the end coming back into view) must not turn follow back on
    stopFollow() { followOff(); armed = false; pending = null; intentUntil = 0 },
    onLayout: fn => void layoutFns.push(fn),
    started: () => started,
    mountedTurns: () => [...secs.values()].filter(s => s.mounted()).map(s => s.n),
    dispose() {
      disposed = true
      for (const o of [ioMount, ioUnmount, ioStuck, ioCurrent, ioEnd, roSections, roContent, roHeader]) o.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', onScrollEnd)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchmove', userMoves)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('pointerup', onPointerEnd)
      window.removeEventListener('pointercancel', onPointerEnd)
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('resize', onResize)
      registerList(undefined)
    },
  }

  // ---- the address follows the current turn (not while following: a reload then opens at the end)
  let hashTimer: ReturnType<typeof setTimeout> | undefined
  function scheduleHash() {
    if (embedded() || !hashEnabled || hashTimer) return
    hashTimer = setTimeout(() => {
      hashTimer = undefined
      if (disposed || openFile() || agentViewOpen() || reviewOpen()) return // an overlay covers the list: its current turn is not the reader's
      const want = follow() || !currentTurn() ? '' : `#turn-${currentTurn()}`
      if (location.hash !== want) history.replaceState(history.state, '', location.pathname + location.search + want)
    }, 200)
  }

  const onHash = () => {
    if (performance.now() - fileNav.backAt < 400) return // Back from a file view: the entry's address may be a stale #turn-N; the page has not moved
    const m = /^#turn-(\d+)$/.exec(location.hash)
    if (m && Number(m[1]) !== currentTurn()) goTo(clamp(Number(m[1]), 1, secs.size), { align: 'start' }, true)
  }
  if (!embedded()) window.addEventListener('hashchange', onHash)

  registerList(api)
  return api
}
