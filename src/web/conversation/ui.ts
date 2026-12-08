// Page-level UI state shared by the header and the list. Panels arrive in later groups
// (turns list 8.3, search 10.3, files 11.1); until then these only hold the toggle state.
import { createSignal } from 'solid-js'

export const [turnsOpen, setTurnsOpen] = createSignal(false)
export const [toolsOpen, setToolsOpen] = createSignal(false)
export const [follow, setFollow] = createSignal(true)
export const [filesOpen, setFilesOpen] = createSignal(false)
export const [searchOpen, setSearchOpen] = createSignal(false)
