import { createEffect, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { Header } from './Header'
import { ConversationList } from './ConversationList'
import { TurnsPanel } from './TurnsPanel'
import { SearchBar } from './search/SearchBar'
import { initSearch } from './search/state'
import { installKeys } from './keys'
import { Composer } from './Composer'
import { FilesPanel } from './FilesPanel'
import { FileView } from './FileView'
import { closeSearch } from './search/state'
import { filesPinned, openFile, turnsOpen } from './ui'

export function App(p: { session: Session }) {
  createEffect(() => { document.body.classList.toggle('turns-open', turnsOpen()) })
  createEffect(() => { document.body.classList.toggle('files-pinned', filesPinned()) })
  createEffect(() => { document.body.classList.toggle('file-open', !!openFile()); if (openFile()) closeSearch() })
  initSearch(p.session)
  onMount(() => onCleanup(installKeys(p.session)))
  return (
    <>
      <Header session={p.session} />
      <TurnsPanel session={p.session} />
      <SearchBar />
      <FilesPanel session={p.session} />
      <FileView session={p.session} />
      <ConversationList session={p.session} />
      <Composer session={p.session} />
    </>
  )
}
