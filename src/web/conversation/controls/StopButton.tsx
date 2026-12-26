// Stop (composer-controls U1–U3): a round button next to Steer and Send on the desktop (its key is in the title), a round button at the end of the field's row on the phone.
// It reads "Stopping…" from the press until the turn ends or the request fails.
import { Show } from 'solid-js'
import { StopIcon } from '../icons'
import { showStop, stop, stopping } from './state'

export const STOP_KEY = (isMac: boolean): string => (isMac ? '⌘.' : 'Ctrl+.')

export function StopButton(p: { phone?: boolean; isMac: boolean }) {
  // mousedown/pointerdown are kept from taking the focus: the field keeps its caret and text, the keyboard stays open
  const keep = (e: Event) => e.preventDefault()
  return (
    <Show when={showStop()}>
    <Show when={p.phone} fallback={
      <button type="button" class="btn btn-text composer-btn composer-stop" data-testid="composer-stop" disabled={stopping()} aria-busy={stopping() ? 'true' : undefined}
        title={`Stop Claude's turn (${STOP_KEY(p.isMac)}). A subagent Claude is waiting for stops with it; background agents keep running.`} onMouseDown={keep} onClick={() => void stop()}>
        <StopIcon size={14} /><span class="stop-word">{stopping() ? 'Stopping…' : 'Stop'}</span>
      </button>
    }>
      <button type="button" class="ctl-stop-round" data-testid="composer-stop" disabled={stopping()} aria-busy={stopping() ? 'true' : undefined}
        aria-label={stopping() ? 'Stopping…' : "Stop Claude's turn"} onPointerDown={keep} onMouseDown={keep} onClick={() => void stop()}>
        <span class="ctl-stop-dot"><StopIcon size={14} /></span>
      </button>
    </Show>
    </Show>
  )
}
