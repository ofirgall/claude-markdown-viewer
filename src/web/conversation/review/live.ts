// What makes an open review fetch again (change-review U9): per scope, from the session's own events. Nothing is fetched
// while the review is closed (the view installs this only while it shows a scope).
import { createEffect, createRoot, on } from 'solid-js'
import type { Session } from '../data/session'
import type { ScopeModel } from './scopes'
import { agentOfKey, gitBase, turnOf } from './state'

const LIVE_DEBOUNCE = 300

/** The live turn's change set: each done edit call with its change ref (a new one, or a call finishing, moves it). */
function changeSet(session: Session, n: number): string {
  const rec = session.state.turns[n]
  if (rec?.state !== 'data') return ''
  const out: string[] = []
  for (const it of rec.turn.items) if (it.kind === 'tools') for (const c of it.calls) if (c.change || c.status !== 'running') out.push(`${c.id}:${c.change?.ref ?? c.status}`)
  return out.join(',')
}
const liveTurn = (session: Session): number | null => {
  const last = session.state.index?.turns.at(-1)
  return last && !last.sealed ? last.n : null
}

export function installLive(model: ScopeModel, session: Session): () => void {
  return createRoot(dispose => {
    const n = turnOf(model.key)
    const base = gitBase(model.key)
    const agent = agentOfKey(model.key)
    let timer: ReturnType<typeof setTimeout> | undefined
    const soon = (f: () => void) => { clearTimeout(timer); timer = setTimeout(f, LIVE_DEBOUNCE) }

    if (n !== null) {
      // the live turn: refetch when its change set moves; when it seals, once more with its rev (then immutable)
      createEffect(on(() => (liveTurn(session) === n ? changeSet(session, n) : null), (v, prev) => {
        if (v !== null && prev !== undefined && v !== prev) soon(() => void model.refresh())
      }))
      createEffect(on(() => session.state.index?.turns[n - 1]?.sealed, (sealed, was) => {
        if (sealed && was === false) { clearTimeout(timer); void model.refresh() }
      }))
    } else if (agent) {
      // an agent's part (subagent-view U16): its edit count moving, or its sealing (then asked at its rev, immutable)
      createEffect(on(() => { const a = session.agents.state.agents[agent]; return a ? `${a.edits ?? 0}/${a.sealed}/${a.runs}` : '' }, (v, prev) => {
        if (prev !== undefined && v !== prev) soon(() => void model.refresh())
      }))
    } else if (model.key === 's') {
      // an edited-files entry changed (a new file, more edits), or the live turn's change set did
      createEffect(on(() => (session.state.index?.files ?? []).map(f => `${f.path}\n${f.edits}\n${f.turns.join(',')}`), (now, prev) => {
        if (!prev) return
        const before = new Set(prev)
        const changed = now.filter(x => !before.has(x)).map(x => x.split('\n')[0]!)
        if (changed.length || now.length !== prev.length) model.refreshFiles(changed)
      }))
      createEffect(on(() => { const k = liveTurn(session); return k === null ? null : changeSet(session, k) }, (v, prev) => {
        if (v !== null && prev !== undefined && prev !== null && v !== prev) soon(() => void model.refresh())
      }))
    } else if (base) {
      // the workspace hint, a reconnect, and the page becoming visible again
      const off = session.onWorktree(() => soon(() => void model.refresh()))
      createEffect(on(() => session.state.status, (s, was) => { if (s === 'live' && was && was !== 'live') void model.refresh() }))
      const onVis = () => { if (document.visibilityState === 'visible') void model.refresh() }
      document.addEventListener('visibilitychange', onVis)
      const stop = dispose
      dispose = () => { off(); document.removeEventListener('visibilitychange', onVis); stop() }
    }
    return () => { clearTimeout(timer); dispose() }
  })
}
