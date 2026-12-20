// Queued sends (openspec prompt-composer "Queued sends are visible"). A prompt the page or phone sent is handed to
// the mod, which submits it detached: while Claude is busy it waits there. The mod reports each one to the daemon
// (POST /queue on the ingest socket); the daemon keeps the pending ones per session and tells the pages.
import type { Attachment } from './model.ts'

export type QueueState = 'queued' | 'entered' | 'dropped' | 'failed'

/** a send that has not entered Claude yet */
export interface QueuedSend {
  id: string
  /** the first ~120 characters, on one line */
  preview: string
  /** when the mod handed it to Claude (ms since epoch) */
  at: number
  /** how many attachments it carries; absent when none */
  attachments?: number
}

/** how a pending send ended; `text` (the whole prompt) comes only with `dropped` and `failed`, so a page can put it back */
export interface QueueEnded {
  id: string
  state: 'entered' | 'dropped' | 'failed'
  reason?: string
  /** the typed text, without the daemon's attachment block */
  text?: string
  /** with `dropped` and `failed`: the attachments it carried (their ids stay valid: they were sent), so a page can put them back */
  attachments?: Attachment[]
}

/** the SSE `queue` event: the session's pending sends now, oldest first, and the one that just ended (if any) */
export interface QueueEvent { pending: QueuedSend[]; ended?: QueueEnded }

export const QUEUE_PREVIEW = 120
export const QUEUE_ID = /^[A-Za-z0-9._:@-]{1,200}$/
