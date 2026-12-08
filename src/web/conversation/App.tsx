import { createEffect } from 'solid-js'
import type { Session } from './data/session'
import { Header } from './Header'
import { ConversationList } from './ConversationList'
import { TurnsPanel } from './TurnsPanel'
import { turnsOpen } from './ui'

export function App(p: { session: Session }) {
  createEffect(() => { document.body.classList.toggle('turns-open', turnsOpen()) })
  return (
    <>
      <Header session={p.session} />
      <TurnsPanel session={p.session} />
      <ConversationList session={p.session} />
    </>
  )
}
