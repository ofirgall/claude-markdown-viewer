// The page keymap (design D10): one table, the input-focus check and the full-screen diagram handled once, before it.
import type { Session } from './data/session'
import { scrollToEnd, scrollToTurn, toggleFollow, turnTotal, userScroll } from './nav'
import { focusComposer } from './draft'
import { askKeyOff, formOpen, openForm, pending, takesEnter } from './asks/state'
import { cycleWidth, toggleHeaderPinned } from './prefs'
import { cancelStep, stepBlock } from './steps'
import { closeSearch, openSearch } from './search/state'
import { appRoot, currentTurn, openFile, overlayOpen, searchOpen, setStatusOpen, setTurnsOpen, statusOpen, toggleAllTools, toggleFilesPinned, turnsOpen } from './ui'
import { barBottom, headerH, LINE, sectionEl, START_GAP } from './viewport'
import { canControl, controlsOpen, openControl, showStop, stop } from './controls/state'
import { canReview, openReview, reviewOpen } from './review/state'
import { agentOpen, agentsListOpen, closeAgentsList, confirmOpen, setAgentsListOpen } from './agents/state'
import { focusFirstEntry } from './agents/AgentsPanel'

/** Stop Claude's turn: Cmd+. (Mac) or Ctrl+. (composer-controls U3; one place to change it). */
export const isStopKey = (e: KeyboardEvent): boolean => e.key === '.' && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey

// ---- the scroller: one rAF loop for held j/k (velocity grows while held) and eased glides for d/u/Space
const V0 = 520 // px/s at the first frame
const VMAX = 1700
const ACC = 2400 // px/s²
const MIN_TAP = 84 // a tap on j/k scrolls at least this far (about three lines)

let holdDir = 0 // 1 down, -1 up, 0 none
let holding = false // the key is still down
let speed = 0
let minLeft = 0
let goal: number | null = null
let carry = 0
let raf = 0
let last = 0
const heldKeys: string[] = []

const maxY = (): number => document.documentElement.scrollHeight - window.innerHeight

/** Scroll by `dy` (fractions are carried to the next frame, so slow speeds stay smooth). */
function move(dy: number): void {
  const total = dy + carry
  const px = Math.round(total)
  carry = total - px
  if (px === 0) return
  userScroll()
  window.scrollBy({ top: px, behavior: 'instant' })
}

function frame(t: number): void {
  raf = 0
  const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000))
  last = t
  if (holdDir) {
    speed = Math.min(VMAX, speed + ACC * dt)
    let d = speed * dt
    if (!holding) d = Math.min(d, minLeft) // released: finish the tap distance only
    minLeft = Math.max(0, minLeft - d)
    move(holdDir * d)
    if (!holding && minLeft <= 0) { holdDir = 0; speed = 0 }
  }
  if (goal !== null) {
    const rem = goal - window.scrollY
    const d = Math.abs(rem) < 1.5 ? rem : rem * (1 - Math.exp(-dt * 14))
    move(d)
    if (Math.abs(goal - window.scrollY) < 1) goal = null
  }
  if (holdDir || goal !== null) raf = requestAnimationFrame(frame)
}
function loop(): void {
  if (raf) return
  last = performance.now()
  raf = requestAnimationFrame(frame)
}
export function stopScrolling(): void {
  holdDir = 0; holding = false; speed = 0; minLeft = 0; goal = null; carry = 0
  heldKeys.length = 0
  cancelAnimationFrame(raf)
  raf = 0
}
function startHold(key: string, dir: 1 | -1): void {
  if (!heldKeys.includes(key)) heldKeys.push(key)
  if (holdDir !== dir || !holding) { speed = 0; carry = 0 }
  holdDir = dir
  holding = true
  minLeft = MIN_TAP
  goal = null
  loop()
}
function releaseHold(key: string): void {
  const i = heldKeys.indexOf(key)
  if (i < 0) return
  heldKeys.splice(i, 1)
  const k = heldKeys.at(-1)
  if (k) { holdDir = k === 'j' ? 1 : -1; return } // the other direction is still down
  holding = false
}
/** Glide by `dy` px (adds to a glide in flight). */
function glide(dy: number): void {
  holdDir = 0; holding = false
  goal = Math.min(Math.max(0, (goal ?? window.scrollY) + dy), Math.max(0, maxY()))
  loop()
}

// ---- turns
export function prevTurn(): void {
  const n = currentTurn()
  if (!n) return
  const top = sectionEl(n)?.getBoundingClientRect().top ?? 0
  if (top < headerH() + START_GAP - 4) scrollToTurn(n, { align: 'start' }) // inside it: its start first
  else if (n > 1) scrollToTurn(n - 1, { align: 'start' })
}
export function nextTurn(): void {
  const n = currentTurn()
  if (!n) return
  if (n >= turnTotal()) scrollToEnd()
  else scrollToTurn(n + 1, { align: 'start' })
}

const isTextField = (t: EventTarget | null): boolean => {
  if (!(t instanceof HTMLElement)) return false
  if (t.isContentEditable) return true
  if (t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return true
  if (t.tagName !== 'INPUT') return false
  return !/^(checkbox|radio|button|submit|reset)$/.test((t as HTMLInputElement).type)
}
const isButtonLike = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (/^(BUTTON|SUMMARY|A)$/.test(t.tagName) || (t.tagName === 'INPUT' && /^(checkbox|radio)$/.test((t as HTMLInputElement).type)))

/** `A`: the agents list, with the focus moved into it when it opens (subagent-view "Keys"). */
function toggleAgentsByKey(): void {
  if (agentsListOpen()) return closeAgentsList()
  setAgentsListOpen(true)
  focusFirstEntry()
}

/** Installs the keymap; returns its disposer. */
export function installKeys(session: Session): () => void {
  const onDown = (e: KeyboardEvent) => {
    if (e.isComposing || overlayOpen()) return // the full-screen diagram owns ←/→/Esc
    if (formOpen()) return // an ask form is open: it owns the keys (asks/AskLayer.tsx)
    if (controlsOpen()) return // a control picker or the mode confirmation is open: it owns the keys (controls/Surface.tsx)
    if (confirmOpen()) return // the agent stop confirmation owns the keys (agents/StopAgent.tsx)
    // Cmd/Ctrl+. stops the turn from anywhere on the page (the composer handles its own, keeping its focus); nothing when no Stop shows
    if (isStopKey(e)) { e.preventDefault(); if (showStop()) void stop(); return }
    if (reviewOpen()) { // the review (review/keys.ts) owns its keys; only the content width stays the page's
      if (e.ctrlKey || e.metaKey || e.altKey || isTextField(e.target)) return
      if (e.key === 'w' && !e.repeat) { e.preventDefault(); cycleWidth() }
      return
    }
    if (agentOpen()) { // the agent view (agents/AgentView.tsx) owns Esc and the scrolling keys; only the width and the agents list stay the page's
      if (e.ctrlKey || e.metaKey || e.altKey || isTextField(e.target)) return
      if (e.key === 'w' && !e.repeat) { e.preventDefault(); cycleWidth() } else if (e.key === 'A' && !e.repeat && session.agents.on()) { e.preventDefault(); toggleAgentsByKey() }
      return
    }
    if (openFile()) { // the file view (FileView.tsx) owns Esc and the scrolling keys; the conversation keymap and search are off
      if (e.ctrlKey || e.metaKey || e.altKey || isTextField(e.target)) return
      if (e.key === 'w' && !e.repeat) { e.preventDefault(); cycleWidth() } else if (e.key === 'F' && !e.repeat) { e.preventDefault(); toggleFilesPinned() }
      return
    }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      openSearch()
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey || isTextField(e.target)) return
    if (e.key === ' ' && isButtonLike(e.target)) return // Space presses the focused button
    const once = !e.repeat
    const eat = () => e.preventDefault()
    const key = e.key
    if (key === 'Shift' || key === 'CapsLock') return
    // anything but a step key ends a step in flight
    if (!'[]{}'.includes(key) || key.length !== 1) cancelStep()
    switch (key) {
      case 'h': case 'ArrowLeft': eat(); stopScrolling(); prevTurn(); break
      case 'l': case 'ArrowRight': eat(); stopScrolling(); nextTurn(); break
      case 'j': eat(); startHold('j', 1); break
      case 'k': eat(); startHold('k', -1); break
      case 'd': eat(); glide(window.innerHeight / 2); break
      case 'u': eat(); glide(-window.innerHeight / 2); break
      case ' ': {
        eat()
        const page = Math.max(80, window.innerHeight - barBottom() - LINE)
        glide(e.shiftKey ? -page : page)
        break
      }
      case 'g': if (once) { eat(); stopScrolling(); scrollToTurn(1, { align: 'start' }) } break
      case 'G': if (once) { eat(); stopScrolling(); scrollToEnd() } break
      case 't': if (once) { eat(); setTurnsOpen(!turnsOpen()) } break
      case 'f': if (once) { eat(); stopScrolling(); toggleFollow() } break
      case 'e': if (once) { eat(); toggleAllTools() } break
      case 'w': if (once) { eat(); cycleWidth() } break
      case 'F': if (once) { eat(); toggleFilesPinned() } break
      case 'H': if (once) { eat(); toggleHeaderPinned() } break
      // a held key never opens it, and a focused button or link keeps its own Enter (D12)
      case 'Enter': if (once && !e.shiftKey && !e.defaultPrevented && pending().length && !askKeyOff() && !takesEnter(e.target)) { eat(); openForm() } break
      case 'i': if (once) { eat(); focusComposer() } break
      case 'c': if (once && canReview(session.state)) { eat(); stopScrolling(); openReview() } break
      case 'm': if (once && canControl()) { eat(); openControl('mode', appRoot().querySelector<HTMLElement>('[data-testid=mode-chip]') ?? undefined) } break
      case 'M': if (once && canControl()) { eat(); openControl('model', appRoot().querySelector<HTMLElement>('[data-testid=model-chip]') ?? undefined) } break
      case '/': if (once) { eat(); openSearch() } break
      case 'r': if (once) { eat(); location.reload() } break
      case ']': eat(); if (once) void stepBlock(session.state.index?.turns ?? [], 'code', 1); break
      case '[': eat(); if (once) void stepBlock(session.state.index?.turns ?? [], 'code', -1); break
      case '}': eat(); if (once) void stepBlock(session.state.index?.turns ?? [], 'diagram', 1); break
      case '{': eat(); if (once) void stepBlock(session.state.index?.turns ?? [], 'diagram', -1); break
      case 'A': if (once && session.agents.on()) { eat(); toggleAgentsByKey() } break
      case 's': if (once && session.state.sessionStatus) { eat(); setStatusOpen(!statusOpen()) } break
      // the status details close before the search does (the panel handles its own Escape while it has the focus)
      case 'Escape': if (statusOpen()) { eat(); setStatusOpen(false) } else if (searchOpen()) { eat(); closeSearch() } else if (agentsListOpen()) { eat(); closeAgentsList() } break
    }
  }
  const onUp = (e: KeyboardEvent) => { if (e.key === 'j' || e.key === 'k') releaseHold(e.key) }
  // the reader's own wheel or touch takes over from a glide or a step in flight
  const onWheel = () => { goal = null; cancelStep() }
  window.addEventListener('keydown', onDown)
  window.addEventListener('keyup', onUp)
  window.addEventListener('blur', stopScrolling)
  window.addEventListener('wheel', onWheel, { passive: true })
  window.addEventListener('touchstart', onWheel, { passive: true })
  document.addEventListener('visibilitychange', stopScrolling)
  return () => {
    stopScrolling()
    window.removeEventListener('keydown', onDown)
    window.removeEventListener('keyup', onUp)
    window.removeEventListener('blur', stopScrolling)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onWheel)
    document.removeEventListener('visibilitychange', stopScrolling)
  }
}
