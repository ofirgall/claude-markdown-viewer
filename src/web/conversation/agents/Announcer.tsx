// The agents' live region and the watcher of endings (U14): a status that goes from running, waiting or idle to completed, failed or
// stopped is announced once. Agents first seen already ended (the first `agents` event after load, a reconnect's list) say nothing.
import { createEffect } from 'solid-js'
import type { Session } from '../data/session'
import { agentWords, announce, announcement, endedWord } from './announce'

export function AgentsAnnouncer(p: { session: Session }) {
  const seen = new Map<string, string>()
  createEffect(() => {
    const st = p.session.agents.state
    const said: string[] = []
    for (const id of st.order) {
      const a = st.agents[id]
      if (!a) continue
      const was = seen.get(id)
      seen.set(id, a.status)
      if (was === undefined || was === a.status) continue
      const w = endedWord(a.status)
      if (w && !endedWord(was)) said.push(`${agentWords(a)}: ${w}`)
    }
    if (said.length) announce(said.join('. '))
  })
  return <div class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-testid="agents-live">{announcement()}</div>
}
