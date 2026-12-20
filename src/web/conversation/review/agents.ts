// The turn scope's agent parts (subagent-view U16, spec "Per-agent changes", "Subagent changes are reachable from the agent"): under
// Claude's own files, one headed part per agent of the turn that edited files, each with its own scope model fed by `changes/a/<id>` (asked
// at the agent's rev once it is sealed, so immutable). The agents are those linked from the turn's calls and those the table places in the
// turn (nested agents are placed in their outermost agent's turn). Shared by the desktop and the phone review.
import { createEffect, createMemo, createSignal, on, onCleanup, type Accessor } from 'solid-js'
import type { AgentSummary } from '../../../shared/model'
import type { ChangesClient } from '../data/changes'
import type { Session } from '../data/session'
import { installLive } from './live'
import { createScope, type ListFile, type ScopeModel } from './scopes'
import { fileKey, isViewed, turnOf, type ScopeKey } from './state'

export interface AgentPart { id: string; model: ScopeModel }

/** The agents of turn `n` that edited files, by start. */
export function agentsOfTurn(session: Session, n: number): string[] {
  if (!session.agents.on()) return []
  const st = session.agents.state
  const ids = new Set<string>()
  const rec = session.state.turns[n]
  if (rec?.state === 'data') for (const it of rec.turn.items) if (it.kind === 'tools') for (const c of it.calls) if (c.agent) ids.add(c.agent)
  for (const id of st.order) if (st.agents[id]?.turn === n) ids.add(id)
  return [...ids].map(id => st.agents[id]).filter((a): a is AgentSummary => !!a && (a.edits ?? 0) > 0)
    .sort((x, y) => x.startedAt - y.startedAt).map(a => a.id)
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])

/** The parts of the scope shown (only a turn scope has any), their models made and disposed with them. */
export function useAgentParts(session: Session, scope: Accessor<ScopeKey | null>, client: ChangesClient, onChange?: (path: string) => void): Accessor<AgentPart[]> {
  const ids = createMemo(() => { const s = scope(); const n = s ? turnOf(s) : null; return n === null ? [] : agentsOfTurn(session, n) }, [], { equals: same })
  const models = new Map<string, { model: ScopeModel; stop: () => void }>()
  const [parts, setParts] = createSignal<AgentPart[]>([])
  createEffect(on(ids, list => {
    for (const [id, m] of models) if (!list.includes(id)) { m.stop(); models.delete(id) }
    for (const id of list) {
      if (models.has(id)) continue
      const model = createScope(`a:${id}`, { session, client, onChange })
      void model.refresh()
      const stopLive = installLive(model, session)
      models.set(id, { model, stop: () => { stopLive(); model.dispose() } })
    }
    setParts(list.map(id => ({ id, model: models.get(id)!.model })))
  }))
  onCleanup(() => { for (const m of models.values()) m.stop(); models.clear() })
  return parts
}

/** A part's heading: `Explore: find usages`. */
export const partTitle = (a: AgentSummary | undefined): string => (a ? `${a.type}${a.description ? `: ${a.description}` : ''}` : 'Agent')

/** The review bar's totals: how many file sections, their known +/− and how many are marked viewed. */
export interface ReviewTotals { files: number; add: number; del: number; known: number; viewed: number }

/**
 * The bar's totals over Claude's own files and every agent part's (live check bug 7): with only agents' edits in a turn the bar said
 * "0 files · 0 of 0 viewed" above an agent's file. Each part's file is one section with its own Viewed mark, so each counts once.
 */
export function reviewTotals(sets: readonly { model: ScopeModel | null | undefined; key: ScopeKey | null | undefined; files: readonly ListFile[] }[]): ReviewTotals {
  const t: ReviewTotals = { files: 0, add: 0, del: 0, known: 0, viewed: 0 }
  for (const s of sets) {
    for (const f of s.files) {
      t.files++
      const st = s.model?.file(f.path)
      const a = st?.state === 'ready' ? st.data.add : f.add
      const d = st?.state === 'ready' ? st.data.del : f.del
      if (a !== undefined && a >= 0) { t.add += a; t.del += d ?? 0; t.known++ }
      if (s.key && st?.state === 'ready' && isViewed(fileKey(s.key, f.path), st.data.sig)) t.viewed++
    }
  }
  return t
}

/** The sets `reviewTotals` reads: Claude's, then each agent part's. */
export const totalSets = (model: ScopeModel | null | undefined, key: ScopeKey | null | undefined, files: readonly ListFile[], parts: readonly AgentPart[]) =>
  [{ model, key, files }, ...parts.map(p => ({ model: p.model, key: p.model.key, files: p.model.list().files }))]
