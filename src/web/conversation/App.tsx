import { Show, createEffect, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { useTransport } from './data/transport'
import { Header } from './Header'
import { ConversationList } from './ConversationList'
import { TurnsPanel } from './TurnsPanel'
import { SearchBar } from './search/SearchBar'
import { initSearch } from './search/state'
import { installKeys } from './keys'
import { Composer } from './Composer'
import { FilesPanel } from './FilesPanel'
import { FileView } from './FileView'
import { ReviewView } from './review/ReviewView'
import { ReviewPhone } from './review/phone/ReviewPhone'
import { AskLayer } from './asks/AskLayer'
import { StatusStrip } from './status/StatusStrip'
import { AttachmentViewer } from './attachments/Viewer'
import { DropTarget } from './attachments/DropTarget'
import { resetMedia } from './attachments/media'
import { closeSearch } from './search/state'
import { useLayout } from './layout'
import { PhoneHeader } from './phone/PhoneHeader'
import { installSwipe } from './phone/swipe'
import { appRoot, filesPinned, openFile, setFilesPinned, setTurnsOpen, turnsOpen } from './ui'

export function App(p: { session: Session }) {
  const layout = useLayout()
  const phone = () => layout() === 'phone'
  createEffect(() => { appRoot().classList.toggle('turns-open', turnsOpen()) })
  createEffect(() => { appRoot().classList.toggle('files-pinned', filesPinned()) })
  createEffect(() => { appRoot().classList.toggle('file-open', !!openFile()); if (openFile()) closeSearch() })
  onCleanup(() => appRoot().classList.remove('turns-open', 'files-pinned', 'file-open'))
  onCleanup(resetMedia) // every attachment object URL goes with the conversation (U11, U17)
  initSearch(p.session, useTransport())
  // the desktop's keymap is not installed on the phone; its touch counterpart is the swipe handler
  onMount(() => onCleanup(phone() ? installSwipe() : installKeys(p.session)))
  // a phone's sheets sit over each other and the file: opening a file closes the files sheet, so Back returns to the conversation
  createEffect(() => { if (phone() && openFile()) { setFilesPinned(false); setTurnsOpen(false) } })
  return (
    <>
      <Show when={phone()} fallback={<Header session={p.session} />}><PhoneHeader session={p.session} /></Show>
      <TurnsPanel session={p.session} />
      <Show when={phone() && (turnsOpen() || filesPinned())}>
        <div class="sheet-backdrop" data-testid="sheet-backdrop" onClick={() => { setTurnsOpen(false); setFilesPinned(false) }} />
      </Show>
      <SearchBar />
      <FilesPanel session={p.session} />
      <FileView session={p.session} />
      <Show when={phone()} fallback={<ReviewView session={p.session} />}><ReviewPhone session={p.session} /></Show>
      <ConversationList session={p.session} />
      <StatusStrip session={p.session} />
      <Composer session={p.session} />
      <AskLayer session={p.session} />
      <AttachmentViewer />
      {/* file drags over the page attach to the composer (desktop only, U7) */}
      <Show when={!phone()}><DropTarget /></Show>
    </>
  )
}
