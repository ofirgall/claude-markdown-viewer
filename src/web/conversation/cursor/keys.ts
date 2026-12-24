// The one key owner of cursor mode (D1): in the capture phase, so what it takes never reaches the views' keymaps. With cursor
// mode off it takes `v`, and `y`/`a` through the hooks.
import { confirmOpen } from '../agents/state'
import { formOpen, takesEnter } from '../asks/state'
import { controlsOpen } from '../controls/state'
import { noteFieldOpen } from '../notes/NoteField'
import { overlayOpen } from '../ui'
import type { Engine } from './engine'
import { createGrammar } from './grammar'
import { closeLabels, labelsOpen } from './label-session'
import { currentSelection, hooks, mode, setPendingKeys } from './state'

/** lists, menus and dialogs of the page that have the focus keep their own keys */
const OWN_KEYS = '.notes-row, .agents-panel, .rv-dropdown, .diff-hunk-menu, .status-pop, [role=dialog], [role=menu], [role=listbox]'
/** one press, one action: a held key must not repeat these */
const ONCE = new Set(['Enter', 'Escape', 'v', 'V', 'y', 'a', 'i', '/', ']', '['])

const isTextField = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) ||
    (t.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset)$/.test((t as HTMLInputElement).type)))

export function installCursorKeys(engine: Engine): () => void {
  const grammar = createGrammar()
  const drop = () => { grammar.reset(); setPendingKeys('') }
  const take = (e: KeyboardEvent) => { e.preventDefault(); e.stopImmediatePropagation() }

  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing || overlayOpen() || formOpen() || controlsOpen() || confirmOpen() || noteFieldOpen()) return
    if (isTextField(e.target) || (e.target as Element | null)?.closest?.(OWN_KEYS)) return
    // AltGr arrives as Ctrl+Alt on Windows and types ordinary characters
    const modified = !e.getModifierState?.('AltGraph') && (e.ctrlKey || e.metaKey || e.altKey)
    // a held key types one letter of a label, and leaves a pending `y` as it is
    if (!modified && e.repeat && labelsOpen()) { take(e); return }
    if (!modified && hooks.intercept?.(e)) { take(e); drop(); return }

    const m = mode()
    if (!m) {
      drop()
      if (modified || e.repeat) return
      if (e.key === 'v') { take(e); engine.enter(); return }
      if (e.key !== 'y' && e.key !== 'a') return
      const sel = currentSelection()
      if (e.key === 'a' && sel && hooks.annotate) { take(e); hooks.annotate(sel) }
      else if (e.key === 'y' && sel) { take(e); void engine.copy(sel.text, sel.range) }
      else if (!sel && hooks.labels) { take(e); hooks.labels(e.key === 'y' ? 'copy' : 'annotate', false) }
      return
    }

    // Ctrl+D/U/F/B are the only modified keys taken: copy, search, stop and the browser's own stay
    if (modified && !(e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && 'dufb'.includes(e.key.toLowerCase()))) return
    // Tab moves the focus and F-keys are the browser's; a focused control keeps its own press
    if (e.key === 'Tab' || /^F\d+$/.test(e.key) || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'AltGraph'].includes(e.key)) return
    if ((e.key === 'Enter' || e.key === ' ') && takesEnter(e.target) && !(e.target as Element).matches?.('input[type=checkbox]')) return
    take(e)
    if (e.repeat && ONCE.has(e.key)) return
    // `Ctrl+D` and the like while labels wait beside `y`
    closeLabels('key')
    const r = grammar.key(e, m)
    setPendingKeys(grammar.pending)
    if (r.type === 'pending' && e.key === 'y') hooks.labels?.('copy', true)
    else if (r.type === 'command') void engine.run(r.command)
    else if (r.type === 'pending') engine.cancel()
  }
  window.addEventListener('keydown', onKey, true)
  return () => window.removeEventListener('keydown', onKey, true)
}
