// The PromptBackend over the agents-bridge client (design D3, D4). The page addresses a session; the bridge addresses an
// agent. A session's draft requests go to the `session:<id>` alias (SPEC 5.3), which the bridge resolves, and its events
// carry the canonical key (`app:T`, `herdr:p1`), so this keeps the session-to-agent map to find the pages an event is for.
// The map is filled from the agent key in the mod's push (`IngestBody.agent`) and from the canonical `agent` of draft.get;
// it lives in memory, as the mod pushes again after a daemon restart and draft.get refreshes it. Ops are cached by agent
// from draft.get and draft.changed, and dropped when the connection drops (the bridge may come back with other ones).
import type { BridgeClient } from './bridge-client.ts'
import { parseAgentKey, sessionKey, type AgentKey, type DraftChanged, type DraftGetResult, type DraftState, type OpsInfo } from '../shared/prompt-protocol.ts'
import type { PromptBackend, PromptDraftEvent } from './routes.ts'

export class BridgeBackend implements PromptBackend {
  private client: BridgeClient
  private agents = new Map<string, AgentKey>() // session id -> canonical agent key
  private opsBy = new Map<AgentKey, OpsInfo>()
  private warmed = new Set<string>()
  private subs = new Set<(e: PromptDraftEvent) => void>()
  private stateFns = new Set<(connected: boolean) => void>()
  private offs: (() => void)[] = []

  constructor(client: BridgeClient) {
    this.client = client
    this.offs.push(
      client.onEvent(e => { if (e.ev === 'draft.changed') this.changed(e.agent, e.data as DraftChanged) }),
      client.onChange(up => {
        if (!up) { this.opsBy.clear(); this.warmed.clear() }
        for (const f of [...this.stateFns]) { try { f(up) } catch { /* a listener must not break the others */ } }
      }),
    )
  }

  dispose(): void { for (const o of this.offs) o(); this.offs = [] }

  connected(): boolean { return this.client.connected }
  subscribe(fn: (e: PromptDraftEvent) => void): () => void { this.subs.add(fn); return () => { this.subs.delete(fn) } }
  onState(fn: (connected: boolean) => void): () => void { this.stateFns.add(fn); return () => { this.stateFns.delete(fn) } }

  /** The agent a session's events come under: what a push or draft.get said, else the alias itself. */
  agentOf(session: string): AgentKey { return this.agents.get(session) ?? sessionKey(session) }

  noteAgent(session: string, agent: string): boolean {
    if (!parseAgentKey(agent) || this.agents.get(session) === agent) return false
    this.agents.set(session, agent)
    return true
  }

  ops(session: string): OpsInfo | undefined {
    if (!this.client.connected) return undefined
    return this.opsBy.get(this.agentOf(session)) ?? this.opsBy.get(sessionKey(session))
  }

  async warm(session: string): Promise<void> {
    if (!this.client.connected || this.warmed.has(session)) return
    this.warmed.add(session)
    await this.draftGet(session).catch(() => {})
  }

  async draftGet(session: string): Promise<DraftGetResult> {
    const r = await this.client.draftGet(sessionKey(session))
    this.learn(session, r.agent, r.ops)
    return r
  }
  draftPut(session: string, text: string, base: number, force?: boolean): Promise<DraftState> { return this.client.draftPut(sessionKey(session), text, base, force) }
  submit(session: string, text?: string): Promise<DraftState> { return this.client.submit(sessionKey(session), text) }
  steer(session: string, text?: string): Promise<DraftState> { return this.client.steer(sessionKey(session), text) }

  private learn(session: string, agent: AgentKey, ops: OpsInfo): void {
    this.warmed.add(session)
    if (agent !== sessionKey(session)) this.agents.set(session, agent)
    this.opsBy.set(agent, ops)
  }

  /** Fan a draft.changed out to every session of that agent. */
  private changed(agent: AgentKey, data: DraftChanged): void {
    if (data.ops) this.opsBy.set(agent, data.ops)
    const sessions = new Set<string>()
    for (const [s, a] of this.agents) if (a === agent) sessions.add(s)
    const p = parseAgentKey(agent)
    if (p?.host === 'session' && !p.scope) sessions.add(p.id)
    const ops = data.ops ?? this.opsBy.get(agent)
    for (const session of sessions) {
      const e: PromptDraftEvent = { session, data: { ...data, ...(ops ? { ops } : {}) } }
      for (const f of [...this.subs]) { try { f(e) } catch { /* a listener must not break the others */ } }
    }
  }
}
