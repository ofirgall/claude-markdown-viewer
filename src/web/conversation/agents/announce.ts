// The agents UI's one polite live region (U14): an agent's end ("Agent Explore, find usages: completed") and a stop's result are
// announced once each; nothing is said for steps or starts, and the first `agents` event after load says nothing. Agents.tsx mounts the
// region (`AgentsAnnouncer`) and watches the table for endings; StopAgent.tsx announces its results through `announce`.
import { createSignal } from 'solid-js'
import type { AgentSummary } from '../../../shared/model'
import { onResetUi } from '../ui'

const [text, setText] = createSignal('')
export const announcement = text
let clearTimer: ReturnType<typeof setTimeout> | undefined

/** Say `msg` once. The region is emptied first, so the same words said twice are read twice. */
export function announce(msg: string): void {
  clearTimeout(clearTimer)
  setText('')
  queueMicrotask(() => setText(msg))
  // emptied again a while later: a region that keeps old words would read them to a reader who moves into it
  clearTimer = setTimeout(() => setText(''), 7000)
}

/** The words for an agent in an announcement: "Agent Explore, find usages". */
export const agentWords = (s: Pick<AgentSummary, 'type' | 'description'> | undefined): string =>
  s ? [`Agent ${s.type}`.trim(), s.description].filter(Boolean).join(', ') : 'Agent'

const ENDED: Record<string, string> = { completed: 'completed', failed: 'failed', stopped: 'stopped' }
/** The ended status word of a summary, or null while it runs (or is idle or unknown). */
export const endedWord = (status: string): string | null => ENDED[status] ?? null

onResetUi(() => { clearTimeout(clearTimer); setText('') })
