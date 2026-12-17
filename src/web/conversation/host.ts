// What the host application adds to the conversation (the embed's `actions`): header buttons.
import { createSignal } from 'solid-js'

export interface HeaderAction {
  id: string
  /** the button's text (and its accessible name) */
  label: string
  title?: string
  /** `start` goes before the title (a Back button), `end` (default) after the viewer's own buttons */
  placement?: 'start' | 'end'
  onClick: () => void
}

export const [hostActions, setHostActions] = createSignal<HeaderAction[]>([])
