import { createEffect, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { Header } from './Header'
import { ConversationList } from './ConversationList'
import { TurnsPanel } from './TurnsPanel'
import { SearchBar } from './search/SearchBar'
import { initSearch } from './search/state'
import { installKeys } from './keys'
import { filesPinned, turnsOpen } from './ui'

export function App(p: { session: Session }) {
  createEffect(() => { document.body.classList.toggle('turns-open', turnsOpen()) })
  createEffect(() => { document.body.classList.toggle('files-pinned', filesPinned()) }) // F; the files panel (group 11) hangs off this
  initSearch(p.session)
  onMount(() => onCleanup(installKeys(p.session)))
  return (
    <>
      <Header session={p.session} />
      <TurnsPanel session={p.session} />
      <SearchBar />
      <ConversationList session={p.session} />
    </>
  )
}
