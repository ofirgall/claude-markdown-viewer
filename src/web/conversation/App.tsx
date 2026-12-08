import type { Session } from './data/session'
import { Header } from './Header'
import { ConversationList } from './ConversationList'

export function App(p: { session: Session }) {
  return (
    <>
      <Header session={p.session} />
      <ConversationList session={p.session} />
    </>
  )
}
