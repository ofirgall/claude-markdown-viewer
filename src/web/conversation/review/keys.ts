// The review's keymap (change-review U11), installed while the review shows; the conversation keymap (keys.ts) yields to
// it except for `w`. Keys yield to text fields and modifier keys, and to an open ask form, control picker or diagram.
import { formOpen } from '../asks/state'
import { controlsOpen } from '../controls/state'
import { overlayOpen } from '../ui'

export interface ReviewKeyApi {
  close(): void
  file(dir: 1 | -1): void
  hunk(dir: 1 | -1): void
  scrollBy(dy: number): void
  top(): void
  bottom(): void
  page(): number
  toggleSplit(): void
  collapseCurrent(): void
  toggleAll(): void
  markViewed(): void
  toggleList(): void
  switchBase(): void
  refresh(): void
  /** the reader's own scrolling: a pending anchor restore must not pull the view back */
  userMoved(): void
}

const isTextField = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) ||
    (t.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset)$/.test((t as HTMLInputElement).type)))

export function installReviewKeys(api: ReviewKeyApi): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing || overlayOpen() || formOpen() || controlsOpen()) return
    if (isTextField(e.target)) return
    if (e.key === 'Escape') {
      // a hunk menu or the file list dropdown closes itself first (they stop the event)
      e.preventDefault(); api.close(); return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const t = e.target as HTMLElement | null
    if (e.key === ' ' && t && /^(BUTTON|SUMMARY|A|INPUT)$/.test(t.tagName)) return
    const once = !e.repeat
    const eat = () => e.preventDefault()
    switch (e.key) {
      case 'l': case 'ArrowRight': eat(); api.userMoved(); api.file(1); break
      case 'h': case 'ArrowLeft': eat(); api.userMoved(); api.file(-1); break
      case ']': eat(); if (once) { api.userMoved(); api.hunk(1) } break
      case '[': eat(); if (once) { api.userMoved(); api.hunk(-1) } break
      case 'j': eat(); api.userMoved(); api.scrollBy(84); break
      case 'k': eat(); api.userMoved(); api.scrollBy(-84); break
      case 'd': eat(); api.userMoved(); api.scrollBy(api.page() / 2); break
      case 'u': eat(); api.userMoved(); api.scrollBy(-api.page() / 2); break
      case ' ': eat(); api.userMoved(); api.scrollBy(e.shiftKey ? -api.page() : api.page()); break
      case 'g': if (once) { eat(); api.userMoved(); api.top() } break
      case 'G': if (once) { eat(); api.userMoved(); api.bottom() } break
      case 's': if (once) { eat(); api.toggleSplit() } break
      case 'x': if (once) { eat(); api.collapseCurrent() } break
      case 'e': if (once) { eat(); api.toggleAll() } break
      case 'v': if (once) { eat(); api.markViewed() } break
      case 't': if (once) { eat(); api.toggleList() } break
      case 'b': if (once) { eat(); api.switchBase() } break
      case 'r': if (once) { eat(); api.refresh() } break
    }
  }
  addEventListener('keydown', onKey)
  return () => removeEventListener('keydown', onKey)
}
