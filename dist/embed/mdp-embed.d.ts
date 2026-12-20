// Types of dist/embed/mdp-embed.js (copied there by the embed build). Hand-written: the bundle exports a few functions and these shapes.

export type Layout = 'desktop' | 'phone'
export type TransportState = 'connecting' | 'live' | 'offline'
export interface Protocol { major: number; minor: number }

export interface Transport {
  /** `path` is relative to the session API: `index`, `t/3?rev=2`, `blob/<hash>`, `draft`, `submit`, `file?path=…`, `asks/<id>/answer`, … */
  fetch(path: string, init?: RequestInit): Promise<Response>
  /**
   * Open ONE event stream at `path` (`events?since=12`). `on` gets each event's name, its data text and its `id`.
   * `onState('live')` once connected, `onState('offline')` when the stream broke or ended (after which it is closed).
   * Returns a function that closes the stream and silences it.
   */
  events(path: string, on: (type: string, data: string, id?: string) => void, onState: (s: TransportState) => void): () => void
  /**
   * Optional: POST `body` unchanged to `path` (`attachments?name=<encoded name>`) with the blob's type as `Content-Type`,
   * calling `onProgress` as bytes go out and stopping on `signal`. Resolve with the daemon's answer (any status); reject with a
   * `TypeError` on a network error and an `AbortError` on abort. Without it the conversation offers no attaching.
   * Attachments are read back through `fetch` (`attachments/<id>`).
   */
  upload?(path: string, body: Blob, o?: UploadOptions): Promise<Response>
}

export interface UploadOptions {
  signal?: AbortSignal
  onProgress?(sent: number, total: number): void
}

export interface HeaderAction {
  id: string
  label: string
  title?: string
  /** `start` goes before the title (Back), `end` (default) after the viewer's buttons */
  placement?: 'start' | 'end'
  onClick: () => void
}

export interface PendingAsk { id: string; kind: 'question' | 'plan' | 'permission' | 'elicitation'; answerable: boolean; title: string }
export type AgentState = 'reachable' | 'unavailable' | 'ended'

export interface MountOptions {
  session: string
  transport: Transport
  /** default `phone` */
  layout?: Layout
  actions?: HeaderAction[]
  theme?: 'dark' | 'light'
  on?: {
    turn?(n: number, total: number): void
    ask?(asks: PendingAsk[]): void
    agent?(state: AgentState): void
    status?(state: TransportState | 'missing'): void
    update?(info: { daemon: Protocol | null; supported: number }): void
  }
}

export type Unmount = (() => void) & {
  unmount(): void
  /** Open the ask form (desktop dialog or phone sheet) on the open ask with this id, stepping to it when several are open. Returns false when no open ask has that id. */
  openAsk(id: string): boolean
}

export const SUPPORTED_PROTOCOL_MAJOR: number
export const SSE_NAMES: readonly string[]
export function mountConversation(el: HTMLElement, options: MountOptions): Unmount
/** Build `Transport.events` on a fetch that adds the host's URL and credentials (for hosts that cannot use EventSource). */
export function fetchEvents(doFetch: Transport['fetch']): Transport['events']
