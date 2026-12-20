// A small registry so ToolCalls.tsx has no static import of the agents folder (design "Changes to existing files"): the agents UI
// registers its row here, and the slots of the action bar (`Changes`, `Stop`) are filled the same way by the parts that own them.
import { createSignal, type Component } from 'solid-js'
import type { Attachment, Call } from '../../../shared/model'
import type { Session } from '../data/session'
import type { InlineCtx } from '../review/InlineDiff'
import type { AgentSummary } from '../../../shared/model'

export interface AgentCallProps { session: Session; call: Call; depth: number; attachments?: Attachment[]; review?: InlineCtx }
const [agentCall, setAgentCall] = createSignal<Component<AgentCallProps> | undefined>()
export { agentCall }
export const registerAgentCall = (c: Component<AgentCallProps>): void => { setAgentCall(() => c) }

/** Where an action bar is: an opened row, the agent view's bar, a list entry. */
export type ActionPlace = 'row' | 'view' | 'list'
export interface AgentActionProps { session: Session; summary: AgentSummary; place: ActionPlace }
/**
 * The action bar's slots, filled by their owners (group 11): `changes` renders `Changes · N` when the agent edited files and the review is
 * there, `stop` the Stop control. Each renders nothing when it does not apply.
 */
const [changesSlot, setChangesSlot] = createSignal<Component<AgentActionProps> | undefined>()
const [stopSlot, setStopSlot] = createSignal<Component<AgentActionProps> | undefined>()
export { changesSlot, stopSlot }
export const registerChangesAction = (c: Component<AgentActionProps> | undefined): void => { setChangesSlot(() => c) }
export const registerStopAction = (c: Component<AgentActionProps> | undefined): void => { setStopSlot(() => c) }
