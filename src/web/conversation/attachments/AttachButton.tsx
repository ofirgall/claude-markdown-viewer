// The attach button (prompt-attachments UI U1, U2): it opens the system chooser through one hidden
// <input type=file multiple>. The composer shows it only where uploads can be carried (state.ts canAttach).
import { AttachIcon } from '../icons'
import { addFiles } from './state'
import './composer.css'

const keep = (e: MouseEvent) => e.preventDefault()

/** The phone's chooser list (U1): the camera entry is photo-only and the library shows images; no `capture` (it would skip the library). */
export const PHONE_ACCEPT = 'image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch'

export function AttachButton(p: { phone: boolean }) {
  let input!: HTMLInputElement
  return (
    <span class="atc-wrap">
      <button type="button" class="atc-btn" data-testid="attach-button" aria-label="Attach files" title="Attach files" onMouseDown={keep} onClick={() => input.click()}>
        <AttachIcon size={p.phone ? 20 : 16} />
      </button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        tabindex="-1"
        aria-hidden="true"
        data-testid="attach-input"
        accept={p.phone ? PHONE_ACCEPT : undefined}
        onChange={e => { const fs = [...(e.currentTarget.files ?? [])]; e.currentTarget.value = ''; if (fs.length) addFiles(fs) }}
      />
    </span>
  )
}
