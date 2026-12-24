// Where cursor mode, the labels and the notes meet (cursor-copy-annotate D9, D10): the hooks of state.ts, installed by
// CursorMode and so on the desktop layout only.
import { confirmOpen } from '../agents/state'
import { formOpen } from '../asks/state'
import { controlsOpen } from '../controls/state'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { stopScrolling } from '../keys'
import { annotateRange, annotateSpan, annotateThing } from '../notes/actions'
import { activateNoteAt } from '../notes/Marks'
import { cancelStep } from '../steps'
import { overlayOpen } from '../ui'
import { writeClipboard } from './clipboard'
import { frontId } from './front'
import { closeLabels, disposeLabels, isLabelKey, labelKey, labelsOpen, openLabels } from './label-session'
import { flash, frontSurface, keepPlace, places, say, setHook, type Hooks, type Selection } from './state'
import { findTargets, type Target, type TargetKind } from './targets'

/** what the confirmation says was copied */
const COPIED: Record<TargetKind, string> = {
  code: 'code', diagram: 'diagram source', 'inline-code': 'code', link: 'link address', paragraph: 'paragraph', heading: 'heading',
  item: 'list item', row: 'table row', prompt: 'prompt', tool: 'tool call', agent: 'agent call', path: 'path', hunk: 'new lines',
}

/** the thing as a range: its whole element, a list item without its nested list */
function rangeOf(t: Target): Range {
  const r = document.createRange()
  r.selectNodeContents(t.el)
  const nested = t.kind === 'item' ? t.el.querySelector('ul, ol') : null
  if (nested) r.setEndBefore(nested)
  return r
}

export function installWire(session: Session, transport: Transport): () => void {
  let alive = true
  /** bumped by every showing of the labels: a text still being fetched for an older one is dropped */
  let showing = 0
  /** the labels stand beside a pending `y`: a key that is no label goes on to the grammar */
  let beside = false
  let typed = false

  const copy = (t: Target) => {
    const range = rangeOf(t)
    // called inside the key event, with the text still on its way: WebKit refuses a clipboard write after a wait
    void writeClipboard(t.copy()).then(ok => {
      if (!alive) return
      if (!ok) return say('Could not copy', true)
      say(`Copied ${COPIED[t.kind]}`)
      flash(range)
    })
  }

  const annotateTarget = (t: Target) => {
    const my = showing
    const surface = frontId()
    const open = (quote: string) => {
      // the reader went elsewhere while the text was fetched
      if (!alive || my !== showing || frontId() !== surface || overlayOpen() || formOpen() || controlsOpen() || confirmOpen() || !t.el.isConnected) return
      const restore = keepPlace()
      const o = { surface, quote, onDone: () => restore() }
      const ok = t.kind === 'diagram' || t.kind === 'path' ? annotateThing(t.kind, t.el, o) : annotateRange(rangeOf(t), o)
      if (!ok) say('Could not add a note here', true)
    }
    const quote = t.quote()
    if (typeof quote === 'string') open(quote)
    else quote.then(open, () => { if (alive && my === showing) say('Could not load the text', true) })
  }

  const labels: NonNullable<Hooks['labels']> = (kind, inCursor) => {
    const f = frontSurface()
    const root = f?.surface.root()
    if (!f || !root) return
    stopScrolling()
    cancelStep()
    showing++
    beside = inCursor && kind === 'copy'
    typed = false
    const targets = findTargets(root, f.surface.band(), f.view(), { session, transport })
    const shown = openLabels({ purpose: kind, alphabet: beside ? 'cursor' : 'page', targets, onPick: kind === 'copy' ? copy : annotateTarget })
    // beside `y` the motions still work, so there is nothing to tell
    if (!shown && !beside) say(kind === 'copy' ? 'Nothing to copy' : 'Nothing to annotate')
  }

  const intercept: NonNullable<Hooks['intercept']> = e => {
    if (!labelsOpen() || /^(Shift|Control|Alt|Meta|CapsLock|AltGraph)$/.test(e.key)) return false
    // `yy`, `yiw`, `yf(`, `yM` and Esc: the labels go and the grammar has the key (D9)
    if (beside && !typed && !isLabelKey(e.key)) { closeLabels('key'); return false }
    if (isLabelKey(e.key)) typed = true
    return labelKey(e) !== 'passed'
  }

  const annotate = (s: Selection) => {
    const restore = keepPlace()
    const range = s.range.cloneRange()
    annotateSpan(s.view, s.from, s.to, {
      surface: s.surface,
      onDone: saved => {
        // an unsaved note leaves the selection, to try again or copy
        restore({ keepSelection: !saved })
        if (s.source !== 'mouse') return
        const sel = document.getSelection()
        sel?.removeAllRanges()
        if (!saved) sel?.addRange(range)
      },
    })
  }

  const activate: NonNullable<Hooks['activateNote']> = node => {
    const at = places.now?.cursor
    const restore = keepPlace()
    return activateNoteAt(node, at?.node === node ? at.offset : undefined, () => restore())
  }

  const off = [setHook('labels', labels), setHook('intercept', intercept), setHook('annotate', annotate), setHook('activateNote', activate)]
  return () => {
    alive = false
    for (const f of off) f()
    disposeLabels()
  }
}
