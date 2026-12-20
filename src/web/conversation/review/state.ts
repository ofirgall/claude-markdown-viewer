// The review's page state (change-review U1, U2, U9): whether it is open and on what, its history entry, the protocol gate,
// and the per-scope and per-file store that outlives the view (closing and reopening restores it), cleared by resetUi().
//
// Entry points (the turn summary, edit calls, the files panel, the header, `c`) only call `openReview(target)`.
import { batch, createSignal } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import { CHANGES_MINOR, PROTOCOL } from '../../../shared/ask-protocol'
import type { SessionState } from '../data/session'
import { agentViewOpen, dropAgentViewNow, embedded, onResetUi, openFile, setOpenFile } from '../ui'
import { closeSearch } from '../search/state'

/**
 * `t:<n>` one turn, `s` the session, `g:head` the working tree, `g:branch` the branch. `a:<agent id>` is not a scope the reader picks: it
 * keys one agent's part of a turn's review (subagent-view U16), so its files' view state is apart from Claude's own files of the turn.
 */
export type ScopeKey = `t:${number}` | 's' | 'g:head' | 'g:branch' | `a:${string}`
export interface ReviewTarget {
  scope: ScopeKey
  /** the file to bring into view */
  path?: string
  /** an edit call (tool_use_id) to show among the file's edits */
  call?: string
  /** opened from the file view's `Rendered | Diff` switch: the review offers the way back to the rendered file */
  fromFile?: true
  /** an agent of the turn (subagent-view U16): its part of the turn's review is brought into view (`path`, when given, is one of its files) */
  agent?: string
}

export const isScope = (s: string): s is ScopeKey => s === 's' || s === 'g:head' || s === 'g:branch' || /^t:\d+$/.test(s)
/** The agent an agent part's key names, or null. */
export const agentOfKey = (s: ScopeKey): string | null => (s.startsWith('a:') ? s.slice(2) : null)
export const turnOf = (s: ScopeKey): number | null => (s.startsWith('t:') ? Number(s.slice(2)) : null)
export const gitBase = (s: ScopeKey): 'head' | 'branch' | null => (s === 'g:head' ? 'head' : s === 'g:branch' ? 'branch' : null)

/** The review is shown on this target, or null. */
export const [reviewOpen, setReviewOpenSignal] = createSignal<ReviewTarget | null>(null)
/** The scope `c` and the header open: the last one shown on this page, the working tree the first time. */
let lastScope: ScopeKey = 'g:head'
export const lastReviewScope = (): ScopeKey => lastScope
/** Where focus was when the review opened (focus returns there on close). */
let opener: HTMLElement | null = null

/** The daemon serves the change routes (U5): its protocol names a minor from CHANGES_MINOR on, in our major. */
export const canReview = (s: Pick<SessionState, 'protocol'>): boolean =>
  !!s.protocol && s.protocol.major === PROTOCOL.major && s.protocol.minor >= CHANGES_MINOR

interface ReviewHistory { mdpReview?: ReviewTarget }

/**
 * Show the review over the conversation (U1). The first open pushes one history entry on the desktop page; changing the
 * scope or file replaces it; nothing in the embed (the host owns the history). Opening closes the file view and search.
 */
export function openReview(t: Partial<ReviewTarget> = {}): void {
  const target: ReviewTarget = {
    scope: t.scope ?? lastScope, ...(t.path ? { path: t.path } : {}), ...(t.call ? { call: t.call } : {}), ...(t.fromFile && t.path ? { fromFile: true } : {}),
    ...(t.agent && (t.scope ?? lastScope).startsWith('t:') ? { agent: t.agent } : {}),
  }
  lastScope = target.scope
  const was = reviewOpen()
  if (!was) {
    const a = document.activeElement
    opener = a instanceof HTMLElement && a !== document.body ? a : null
  }
  closeSearch()
  if (!embedded()) {
    const st: ReviewHistory = { mdpReview: target }
    // the file view's entry becomes the review's (one entry over the conversation, so Back returns to it)
    if (was || openFile() !== null || agentViewOpen()) history.replaceState(st, '', location.href)
    else history.pushState(st, '', location.href)
  }
  batch(() => { dropAgentViewNow(); if (openFile() !== null) setOpenFile(null); setReviewOpenSignal(target) })
}

/** Change what the open review shows (scope switch, turn step): replaces the history entry. */
export function retargetReview(t: ReviewTarget): void {
  if (!reviewOpen()) return openReview(t)
  lastScope = t.scope
  if (!embedded()) history.replaceState({ mdpReview: t } satisfies ReviewHistory, '', location.href)
  setReviewOpenSignal(t)
}

/** Back to the conversation (button, Esc): through the history when the review has an entry there. */
export function closeReview(): void {
  if (!reviewOpen()) return
  if (!embedded() && (history.state as ReviewHistory | null)?.mdpReview) history.back() // popstate closes it
  else finishClose()
}

/** The file view's `Rendered` switch, from a review opened by its `Diff`: the review's history entry becomes the file's again. */
export function backToFile(path: string): void {
  if (!reviewOpen()) return
  if (!embedded()) history.replaceState({ mdpFile: path }, '', location.href)
  opener = null
  batch(() => { setReviewOpenSignal(null); setOpenFile(path) })
}

function finishClose(): void {
  setReviewOpenSignal(null)
  const o = opener
  opener = null
  if (o?.isConnected) queueMicrotask(() => o.focus({ preventScroll: true }))
}

/** Browser Back/Forward move between the conversation and the review's entry. Returns the disposer. */
export function installReviewHistory(): () => void {
  if (embedded()) return () => {}
  const onPop = () => {
    const t = (history.state as ReviewHistory | null)?.mdpReview
    if (t && isScope(t.scope)) { lastScope = t.scope; setReviewOpenSignal(t) } else if (reviewOpen()) finishClose()
  }
  addEventListener('popstate', onPop)
  return () => removeEventListener('popstate', onPop)
}

// ---- the store that outlives the view (U9)

export interface ScopeUi {
  /** the review scroller's scrollTop */
  scroll: number
  /** the current file's path */
  current?: string
  /** phone: the file shown on the one-file screen (none: the list) */
  open?: string
}
export interface FileUi {
  collapsed?: boolean
  /** net change or the individual edits (turn and session scopes) */
  view?: 'net' | 'edits'
  /** the full diff was asked for ("show full") */
  full?: boolean
  /** rows shown, in 1,500 steps */
  rows?: number
  /** context revealed per diff part (net, an edit) and gap (keyed by its bounding hunk headers): lines shown from its top and bottom */
  gaps?: Record<string, Record<string, { top: number; bottom: number }>>
}

const [files, setFiles] = createStore<Record<string, FileUi>>({})
/** viewed marks, by `scope|path`: the file's signature when it was marked (U9: a changed diff drops the mark) */
const [viewed, setViewed] = createStore<Record<string, string>>({})
const scopes = new Map<ScopeKey, ScopeUi>()
/** the last answer per scope or file, so reopening paints at once (U5) */
const answers = new Map<string, unknown>()
/** the reader's view preferences that are not persisted (the file list shown) */
export const [listOpen, setListOpen] = createSignal(true)
/** phone: long lines wrap (the default) or scroll sideways */
export const [wrapLines, setWrapLines] = createSignal(true)

export const fileKey = (scope: ScopeKey, path: string): string => `${scope}|${path}`
export const fileUi = (key: string): FileUi => files[key] ?? {}
export function setFileUi(key: string, patch: Partial<FileUi>): void {
  if (!files[key]) setFiles(key, { ...patch })
  else setFiles(key, patch)
}
export const scopeUi = (s: ScopeKey): ScopeUi => {
  let v = scopes.get(s)
  if (!v) { v = { scroll: 0 }; scopes.set(s, v) }
  return v
}
export const isViewed = (key: string, sig: string | undefined): boolean => !!sig && viewed[key] === sig
export const viewedSig = (key: string): string | undefined => viewed[key]
export function setViewedMark(key: string, sig: string | null): void {
  setViewed(key, sig ?? undefined!)
}
export const lastAnswer = <T>(k: string): T | undefined => answers.get(k) as T | undefined
export const keepAnswer = (k: string, v: unknown): void => { answers.set(k, v); if (answers.size > 400) answers.delete(answers.keys().next().value!) }

/** A fresh page's state (also the embed's unmount through resetUi). */
export function resetReview(): void {
  setReviewOpenSignal(null)
  opener = null
  lastScope = 'g:head'
  setFiles(reconcile({}))
  setViewed(reconcile({}))
  scopes.clear()
  answers.clear()
  setListOpen(true)
  setWrapLines(true)
}
onResetUi(resetReview)
