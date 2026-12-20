// Agent pushes for the page tests (subagent-view 9.2): `POST /ingest/agent` on the scratch daemon's socket, as the mod sends them (D4).
// The main session must be pushed first (the daemon refuses an agent of a session it has never seen). Each agent keeps the seq the
// daemon acknowledged (the next `base`) and the number of messages sent (the next `from`), as the mod does.
import path from 'node:path'
import type { SessionMessage } from '../src/shared/messages'
import type { AgentInfoPush, AgentPushBody } from '../src/shared/messages'
import { socketPost, type DaemonHandle } from './daemon'
import { asst, tool, user } from './fixtures'

/** A main-transcript Agent call linked to its agent (the mod's spawn map, D2). */
export const agentCall = (id: string, agent: string, input: Record<string, unknown> = { description: 'd', subagent_type: 'Explore', prompt: 'task' }, text = 'Report: done.') =>
  ({ ...tool(id, 'Agent', input, text), agentId: agent })
/** A SendMessage call that resumed `agent`. */
export const resumeCall = (id: string, agent: string, text = 'sent') => ({ ...tool(id, 'SendMessage', { to: agent, message: 'continue' }, text), agentId: agent })
/** An Agent call still in flight (no result yet), linked. */
export const agentCallRunning = (id: string, agent: string, input: Record<string, unknown> = { description: 'd' }) => ({ ...tool(id, 'Agent', input), agentId: agent })

export const info = (over: AgentInfoPush = {}): AgentInfoPush => ({
  type: 'Explore', description: 'find usages', background: false, kind: 'subagent', status: 'running', startedAt: Date.now() - 5000, model: 'claude-haiku-5-5', ...over,
})
/** The info that seals an agent's last run (`ended` goes with it). */
export const done = (over: AgentInfoPush = {}): AgentInfoPush => ({ status: 'completed', endedAt: Date.now(), durationMs: 123_000, runStartedAt: null, ...over })

export class AgentPusher {
  private seqs = new Map<string, number>()
  private lens = new Map<string, number>()
  /** each agent's pushed startedAt: `end` puts its end `durationMs` after it, so the page's time (end − start) is that duration */
  private started = new Map<string, number>()
  readonly sock: string
  constructor(readonly d: DaemonHandle, readonly session: string) { this.sock = path.join(d.runDir, 'ingest.sock') }

  /** Push `messages` after those already sent for `agent`, with optional info and `ended`. Throws on anything but 200. */
  async push(agent: string, messages: SessionMessage[], extra: Partial<Pick<AgentPushBody, 'info' | 'ended'>> = {}): Promise<number> {
    if (typeof extra.info?.startedAt === 'number') this.started.set(agent, extra.info.startedAt)
    const body: AgentPushBody = { session: this.session, agent, base: this.seqs.get(agent) ?? 0, from: this.lens.get(agent) ?? 0, messages, ...extra }
    const r = await socketPost(this.sock, '/ingest/agent', body)
    if (r.status !== 200 || r.body?.status !== 200) throw new Error(`ingest/agent ${agent} ${r.status}: ${JSON.stringify(r.body)}`)
    this.seqs.set(agent, r.body.seq)
    this.lens.set(agent, (this.lens.get(agent) ?? 0) + messages.length)
    return r.body.seq
  }
  /** Register an agent with its info and first messages. */
  start(agent: string, call: string, messages: SessionMessage[], over: AgentInfoPush = {}) {
    return this.push(agent, messages, { info: info({ call, ...over }) })
  }
  /** Seal the agent's last run with a final status. */
  end(agent: string, messages: SessionMessage[] = [], over: AgentInfoPush = {}) {
    const st = this.started.get(agent)
    const at = st !== undefined && over.endedAt === undefined ? { endedAt: st + (over.durationMs ?? 123_000) } : {}
    return this.push(agent, messages, { ended: true, info: done({ ...at, ...over }) })
  }
  /** Status only (info without messages): e.g. `{status: 'stopped'}`. */
  info(agent: string, over: AgentInfoPush) { return this.push(agent, [], { info: over }) }
}

// ---- ready-made agents (call `start` on the main transcript first: the Agent calls must be in a main turn)

/** A foreground agent with three tool calls and a reply, sealed. */
export async function foreground(ap: AgentPusher, agent: string, call: string, over: AgentInfoPush = {}) {
  await ap.start(agent, call, [
    user('Find every usage of the old API'),
    asst('Looking.', tool(`${agent}-r`, 'Read', { file_path: '/w/a.ts' }, 'const a = 1'), tool(`${agent}-g`, 'Grep', { pattern: 'old' }, 'a.ts:1'), tool(`${agent}-b`, 'Bash', { command: 'echo nested-output' }, 'nested-output')),
    asst(`Found 14 usages (${agent}).`),
  ], over)
  await ap.end(agent)
}

/** A running agent whose steps grow on demand: `step(i)` appends one text and one Bash call. */
export function grower(ap: AgentPusher, agent: string, call: string, over: AgentInfoPush = {}) {
  let i = 0
  return {
    start: () => ap.start(agent, call, [user('Watch the build'), asst('Starting.')], over),
    step: () => { i++; return ap.push(agent, [asst(`Step ${i} text.`, tool(`${agent}-s${i}`, 'Bash', { command: `echo ${i}` }, `out ${i}`))]) },
    end: () => ap.end(agent, [asst('All steps done.')]),
  }
}

/** A run of `n` text items (a long run for the 40-item window). */
export const manySteps = (n: number, tag = 'Long step'): SessionMessage[] => Array.from({ length: n }, (_, i) => asst(`${tag} ${i + 1}.`))

/** A nested chain of three: a1 (main call) → a2 (call in a1's run) → a3 (call in a2's run); the inner ones are linked by their calls. */
export async function chain(ap: AgentPusher, ids: [string, string, string], mainCall: string, over: { sealed?: boolean } = {}) {
  const [a, b, c] = ids
  await ap.start(a, mainCall, [user('Outer task'), asst('Delegating.', agentCall(`${a}-call`, b, { description: 'middle work' }, 'middle done'))], { description: 'outer work' })
  await ap.start(b, `${a}-call`, [user('Middle task'), asst('Delegating again.', agentCall(`${b}-call`, c, { description: 'inner work' }, 'inner done'))], { description: 'middle work', parent: a })
  await ap.start(c, `${b}-call`, [user('Inner task'), asst('Inner reply text.')], { description: 'inner work', parent: b, type: 'general-purpose' })
  if (over.sealed !== false) { await ap.end(c); await ap.end(b); await ap.end(a) }
}

/** An agent that ran its task and was resumed by a message: two runs, the second running. */
export async function resumed(ap: AgentPusher, agent: string, call: string) {
  await ap.start(agent, call, [user('First task'), asst('First reply.')], { description: 'resumable' })
  await ap.end(agent)
  await ap.push(agent, [user('The coordinator sent a message: continue'), asst('Second run reply.')], { info: { status: 'running', endedAt: null, runStartedAt: Date.now() - 2000 } })
}

/** A status-only agent (a pane teammate): info only, no runs. */
export const statusOnly = (ap: AgentPusher, agent: string, call: string, over: AgentInfoPush = {}) =>
  ap.push(agent, [], { info: info({ call, kind: 'teammate', type: 'teammate', name: 'pane', statusOnly: true, background: true, description: 'pane helper', ...over }) })

/** An agent with one Edit (its result carries the structured patch, as the mod attaches it, D9). */
export async function editor(ap: AgentPusher, agent: string, call: string, file = '/home/me/projects/fixture-repo/src/x.ts') {
  const edit = tool(`${agent}-e`, 'Edit', { file_path: file, old_string: 'a', new_string: 'b' }, 'ok')
  await ap.start(agent, call, [user('Edit the file'), asst('Editing.', edit), asst('Edited.')], { description: 'edits a file' })
  await ap.end(agent)
}
