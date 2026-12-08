// Page-level UI state shared by the header, the list and the panels. The signals are read-only to
// most code: the list controller (list/controller.ts) owns `follow`, `currentTurn`, `turnCount` and
// `newCount`; navigate through nav.ts (scrollToTurn, scrollToEnd, setFollow).
import { createSignal } from 'solid-js'

export const [turnsOpen, setTurnsOpen] = createSignal(false)
export const [toolsOpen, setToolsOpen] = createSignal(false)
export const [filesOpen, setFilesOpen] = createSignal(false)
export const [searchOpen, setSearchOpen] = createSignal(false)

/** Follow mode: the end of the newest turn stays in view as output arrives. */
export const [follow, setFollowSignal] = createSignal(true)
/** The current turn number (1-based): the last turn whose prompt is stuck; 0 until there are turns. Drives the address, counter, turns list and files panel. */
export const [currentTurn, setCurrentTurn] = createSignal(0)
export const [turnCount, setTurnCount] = createSignal(0)
/** Messages and tool calls that arrived while follow was off (the "↓ N new" pill). */
export const [newCount, setNewCount] = createSignal(0)
