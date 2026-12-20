// Page-level UI state shared by the header, the list and the panels. The signals are read-only to
// most code: the list controller (list/controller.ts) owns `follow`, `currentTurn`, `turnCount` and
// `newCount`; navigate through nav.ts (scrollToTurn, scrollToEnd, setFollow).
import { batch, createSignal } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'

export const [turnsOpen, setTurnsOpen] = createSignal(false)
/** Tool calls: whether "expand all" is on. A group or call the reader opened or closed by itself keeps its own state in `toolOpenOverride` until the next expand/collapse all. */
export const [toolsOpen, setToolsOpen] = createSignal(false)
/** Per-item open state set by the reader, keyed `g:<first call id>` (group) or `c:<call id>`; survives remounts and live updates. */
export const [toolOpenOverride, setToolOpenOverride] = createStore<Record<string, boolean>>({})
export const isToolOpen = (key: string): boolean => toolOpenOverride[key] ?? toolsOpen()
export function setToolOpen(key: string, open: boolean): void {
  if (isToolOpen(key) !== open) setToolOpenOverride(key, open)
}
/** Expand (true) or collapse (false) every tool group and call, including those in turns not mounted right now. */
export function setAllTools(open: boolean): void {
  batch(() => { setToolsOpen(open); setToolOpenOverride(reconcile({})) })
}
/** For the `e` key and the header button. */
export const toggleAllTools = (): void => setAllTools(!toolsOpen())
/** A diagram is full screen: it owns ←/→/Esc, so the page keymap (group 10) must yield while this is true. */
export const [overlayOpen, setOverlayOpen] = createSignal(false)
/** The files panel is pinned open (`F` or the header button); otherwise it only peeks while the pointer is over its edge or the header button. */
export const [filesPinned, setFilesPinned] = createSignal(false)
export const toggleFilesPinned = (): void => { setFilesPinned(!filesPinned()) }
export const [searchOpen, setSearchOpen] = createSignal(false)

/** Follow mode: the end of the newest turn stays in view as output arrives. */
export const [follow, setFollowSignal] = createSignal(true)
/** The current turn number (1-based): the last turn whose prompt is stuck; 0 until there are turns. Drives the address, counter, turns list and files panel. */
export const [currentTurn, setCurrentTurn] = createSignal(0)
export const [turnCount, setTurnCount] = createSignal(0)
/** Messages and tool calls that arrived while follow was off (the "↓ N new" pill). */
export const [newCount, setNewCount] = createSignal(0)
/** The edited file shown in place of the conversation (the path), or null (files/state.ts). */
export const [openFile, setOpenFile] = createSignal<string | null>(null)
/** The status details are open (session-status 7.3): the desktop popover or the phone's sheet. */
export const [statusOpen, setStatusOpen] = createSignal(false)

/** A model picker the status line's model label opens (session-status "Coexistence"): composer-controls registers its own.
 * `open` returns false when it can't act now (no controls), and the label opens the status details instead. */
export interface ModelPickerHook {
  open(anchor?: HTMLElement): boolean
  /** whether `open` would act now (the label's accessible name says "Change…" then) */
  available?(): boolean
  /** whether the picker is open now (the label's aria-expanded; a second activation closes it) */
  isOpen?(): boolean
  close?(): void
}
const [modelPicker, setModelPicker] = createSignal<ModelPickerHook | undefined>(undefined)
export { modelPicker }
/** Register the picker the model label calls; returns its unregistration. */
export function registerModelPicker(p: ModelPickerHook): () => void {
  setModelPicker(() => p)
  return () => { if (modelPicker() === p) setModelPicker(undefined) }
}

/** The agent view shows (subagent-view U5): set by agents/state.ts. The file view, the review and the list read it here, so they need no
 * import of the agents folder: one overlay at a time shares one history entry over the conversation. */
export const [agentViewOpen, setAgentViewOpen] = createSignal(false)
let dropAgentView: (() => void) | undefined
/** agents/state.ts registers how to close the agent view without touching the history (another overlay takes over its entry). */
export const registerAgentViewDrop = (fn: () => void): void => { dropAgentView = fn }
export const dropAgentViewNow = (): void => { if (agentViewOpen()) dropAgentView?.() }

/** When the reader last came back from a file view (performance.now()): the list ignores the hashchange that Back may cause. */
export const fileNav = { backAt: -1e9 }

/** The element that carries the app's state classes (`turns-open`, `file-open`, `layout-phone`): the page's body, or the element the embed is mounted into. */
let rootEl: HTMLElement | undefined
export const appRoot = (): HTMLElement => rootEl ?? document.body
/** True inside the embed: the host application owns the URL, so the conversation never reads or writes `location.hash` or the history. */
let embeddedFlag = false
export const embedded = (): boolean => embeddedFlag
export const setEmbedded = (v: boolean): void => { embeddedFlag = v }
export const setAppRoot = (el: HTMLElement | undefined): void => { rootEl = el }

const resetFns: (() => void)[] = []
/** Register state of a module of its own (the review's store) to be cleared by `resetUi`. */
export const onResetUi = (fn: () => void): void => { resetFns.push(fn) }

/** Back to a fresh page's state (the embed is mounted and unmounted many times in one document). */
export function resetUi(): void {
  batch(() => {
    for (const f of resetFns) f()
    setTurnsOpen(false); setToolsOpen(false); setOverlayOpen(false); setFilesPinned(false); setSearchOpen(false)
    setFollowSignal(true); setCurrentTurn(0); setTurnCount(0); setNewCount(0); setOpenFile(null); setStatusOpen(false); setAgentViewOpen(false)
    setToolOpenOverride(reconcile({}))
  })
}
