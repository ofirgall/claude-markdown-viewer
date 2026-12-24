// Which view is in front, and where its text is (D2): the one place cursor mode, labels and notes ask. The order is the one the
// keymaps use (keys.ts): the review, the agent view, an open file, then the conversation.
import { agentOpen } from '../agents/state'
import { reviewOpen } from '../review/state'
import { openFile } from '../ui'

export type SurfaceId = 'conversation' | 'review' | 'file' | 'agent'

export const frontId = (): SurfaceId => (reviewOpen() ? 'review' : agentOpen() ? 'agent' : openFile() ? 'file' : 'conversation')

/** what scrolls the view's text; the conversation scrolls the page itself */
const BOX: Record<SurfaceId, string> = { conversation: '#content', review: '.review-view', file: '.file-view', agent: '.agent-view' }
export const boxOf = (id: SurfaceId): HTMLElement | null => document.querySelector<HTMLElement>(BOX[id])
