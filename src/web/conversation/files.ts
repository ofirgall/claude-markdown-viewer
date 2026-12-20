// The edited-files panel's and file view's state (design D14): hover peeks the panel, the header button and `F` pin it;
// a file opens over the conversation (FileView.tsx) as a history entry, so Back, Esc and the button all return.
import { createSignal } from 'solid-js'
import type { SessionIndex } from '../../shared/model'
import { isPhone } from './layout'
import { agentViewOpen, dropAgentViewNow, embedded, fileNav, filesPinned, openFile, setOpenFile } from './ui'

// ---- peek: the pointer over the edge strip, the header button or the panel opens it; leaving closes it after a moment
const [peek, setPeek] = createSignal(false)
let leaveTimer: ReturnType<typeof setTimeout> | undefined
export const peekIn = (): void => { clearTimeout(leaveTimer); setPeek(true) }
export const peekOut = (): void => { clearTimeout(leaveTimer); leaveTimer = setTimeout(() => setPeek(false), 250) }
export const filesVisible = (): boolean => filesPinned() || (!isPhone() && peek())
/** all turns' files instead of the current turn's */
export const [filesAll, setFilesAll] = createSignal(false)
/** The review scope of the list a file was opened from (the file view's `Diff`): its turn, or the session for the all-turns list. */
export const [fileScope, setFileScope] = createSignal<'s' | `t:${number}`>('s')

// ---- paths
/** The path relative to the session's workspace when it lies below it. */
export function relPath(workspace: string | undefined, path: string): string {
  const ws = (workspace ?? '').replace(/\/+$/, '')
  return ws && path.startsWith(ws + '/') ? path.slice(ws.length + 1) : path
}

/** Files edited in turn `n` (0: none), or all of them. */
export function filesOf(idx: SessionIndex | null, n: number, all: boolean) {
  const files = idx?.files ?? []
  return all ? files : files.filter(f => f.turns.includes(n))
}

export const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])
/** The path in a tool input's JSON text (the blob may be cut off, so a regex on the start rather than a parse). */
export function inputPath(text: string): string | undefined {
  const m = /"(?:file_path|notebook_path)"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(text)
  if (!m) return undefined
  try { return JSON.parse(m[1]!) as string } catch { return undefined }
}

// ---- the file view and the history
interface FileState { mdpFile?: string }

/** Show a file over the conversation. The first one pushes a history entry; switching files replaces it. */
export function showFile(path: string): void {
  if (embedded()) { dropAgentViewNow(); setOpenFile(path); return } // the host owns the history
  // the agent view's entry becomes the file's (one overlay at a time, one entry over the conversation)
  const replace = agentViewOpen()
  dropAgentViewNow()
  if (openFile() === null && !replace) history.pushState({ mdpFile: path } satisfies FileState, '', location.href)
  else history.replaceState({ mdpFile: path } satisfies FileState, '', location.href)
  setOpenFile(path)
}
/** Back to the conversation (button, Esc): through the history when the file view has an entry there. */
export function closeFile(): void {
  if (openFile() === null) return
  if (!embedded() && (history.state as FileState | null)?.mdpFile) history.back() // popstate closes the view
  else { fileNav.backAt = performance.now(); setOpenFile(null) }
}
/** Browser Back/Forward move between the conversation and the file entry. Returns the disposer. */
export function installFileHistory(): () => void {
  if (embedded()) return () => {}
  const onPop = () => {
    const p = (history.state as FileState | null)?.mdpFile ?? null
    if (p === null) fileNav.backAt = performance.now()
    setOpenFile(p)
  }
  addEventListener('popstate', onPop)
  return () => removeEventListener('popstate', onPop)
}
