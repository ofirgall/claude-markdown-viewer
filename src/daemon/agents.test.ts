// Agent state and the store's agent layer (subagent-view 4.1, 4.3, 4.4, 4.5, 6.1, 6.2): runs under the ingest rules, own seq, links, served status, edits.
import { mkdtemp, readFile, readdir, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, test } from 'vitest'
import type { AgentInfoPush, AgentPushBody, AgentPushResult, SessionMessage, ToolUseSummary } from '../shared/messages'
import { applyAgentPush, parseInfo, type AgentTable } from './agents'
import { SessionStore } from './store'
import { asst, tool, user } from './test-fixtures'
import { editCall } from './changes-fixtures'

let root: string
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), 'mdp-agents-')) })

const INFO: AgentInfoPush = { call: 'toolu_A', type: 'Explore', description: 'find usages', background: false, kind: 'subagent', status: 'running', startedAt: 1000 }
const link = (t: ToolUseSummary, agentId: string): ToolUseSummary => ({ ...t, agentId })
const agentCall = (id: string, agent: string) => link(tool(id, 'Agent', { description: 'find usages', prompt: 'p' }, 'done'), agent)

/** a main session with one turn that started agent `a1` */
async function session(s: SessionStore, extra: SessionMessage[] = []) {
  const r = await s.ingest({ session: 's1', base: 0, from: 0, messages: [user('go'), asst('delegating', agentCall('toolu_A', 'a1')), ...extra] })
  if (r.status !== 200) throw new Error('main push refused')
  return r.seq
}
const ap = (agent: string, over: Partial<AgentPushBody> = {}): AgentPushBody => ({ session: 's1', agent, base: 0, from: 0, messages: [], ...over })
const seqOf = (r: { result: AgentPushResult }) => (r.result.status === 200 ? r.result.seq : -1)
const task = (): SessionMessage[] => [
  user('find every usage'), asst('', tool('c1', 'Bash', { command: 'ls' }, 'out1'), tool('c2', 'Read', { file_path: '/f' }, 'out2'), tool('c3', 'Grep', { pattern: 'x' }, 'out3')), asst('Found 14 usages'),
]

describe('4.1 agent state and store', () => {
  test("a foreground agent's three calls and reply become run 1", async () => {
    const s = new SessionStore({ root })
    await session(s)
    const r = await s.ingestAgent(ap('a1', { messages: task(), info: INFO }))
    expect(r.result).toMatchObject({ status: 200 })
    const idx = (await s.agentIndex('s1', 'a1'))!
    expect(idx).toMatchObject({ id: 'a1', call: 'toolu_A', type: 'Explore', description: 'find usages', status: 'running', runs: 1, background: false, kind: 'subagent' })
    expect(idx.runList).toHaveLength(1)
    expect(idx.runList[0]).toMatchObject({ n: 1, sealed: false, prompt: 'find every usage', items: 2 })
    expect(idx.live).toEqual({ k: 1, rev: idx.runList[0]!.rev })
    const run = (await s.agentRun('s1', 'a1', 1))!
    expect(run.prompt).toBe('find every usage')
    expect(run.items.map(i => i.kind)).toEqual(['tools', 'text'])
    expect(run.items[0]!.kind === 'tools' && run.items[0]!.calls.map(c => [c.name, c.status])).toEqual([['Bash', 'done'], ['Read', 'done'], ['Grep', 'done']])
    expect(run.items[1]).toEqual({ kind: 'text', md: 'Found 14 usages' })
    // the end seals it
    const e = await s.ingestAgent(ap('a1', { base: seqOf(r), from: 3, ended: true, info: { status: 'completed', endedAt: 5000, durationMs: 4000, runStartedAt: null } }))
    expect(e.result.status).toBe(200)
    const done = (await s.agentIndex('s1', 'a1'))!
    expect(done).toMatchObject({ status: 'completed', sealed: true, durationMs: 4000, endedAt: 5000 })
    expect(done.live).toBeUndefined()
    expect((await s.agentRun('s1', 'a1', 1))!.sealed).toBe(true)
  })

  test('a resume adds run 2 and leaves run 1 byte-identical on disk', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const r1 = await s.ingestAgent(ap('a1', { messages: task(), info: INFO }))
    const r2 = await s.ingestAgent(ap('a1', { base: seqOf(r1), from: 3, ended: true, info: { status: 'completed', endedAt: 5000, durationMs: 4000 } }))
    const dir = join(root, 's1', 'agents', 'a1', 't')
    const run1 = (await readdir(dir)).filter(n => /^1\.\d+\.json$/.test(n))
    expect(run1).toHaveLength(1)
    const bytes = await readFile(join(dir, run1[0]!))
    const m1 = (await stat(join(dir, run1[0]!))).mtimeMs
    await new Promise(r => setTimeout(r, 15))
    const r3 = await s.ingestAgent(ap('a1', { base: seqOf(r2), from: 3, messages: [user('The coordinator sent a message: more'), asst('second run')], info: { status: 'running', endedAt: null, runStartedAt: 6000 } }))
    expect(r3.result.status).toBe(200)
    const idx = (await s.agentIndex('s1', 'a1'))!
    expect(idx).toMatchObject({ runs: 2, status: 'running', runStartedAt: 6000, sealed: false })
    expect(idx.endedAt).toBeUndefined()
    expect(idx.runList.map(r => [r.n, r.sealed])).toEqual([[1, true], [2, false]])
    expect(await readFile(join(dir, run1[0]!))).toEqual(bytes)
    expect((await stat(join(dir, run1[0]!))).mtimeMs).toBe(m1)
    expect((await s.agentRun('s1', 'a1', 2))!.prompt).toBe('The coordinator sent a message: more')
  })

  test('a repeated push changes nothing', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const body = ap('a1', { messages: task(), info: INFO })
    const a = await s.ingestAgent(body)
    const before = JSON.stringify(await s.agentIndex('s1', 'a1'))
    const b = await s.ingestAgent(body)
    expect(b.result).toEqual(a.result)
    expect(b.summaryChanged).toBeUndefined()
    expect(JSON.stringify(await s.agentIndex('s1', 'a1'))).toBe(before)
    // the same tail at the current base too
    const c = await s.ingestAgent(ap('a1', { base: seqOf(a), from: 1, messages: task().slice(1) }))
    expect(c.result).toEqual(a.result)
  })

  test('a delta for an unknown agent answers 409; a bad id 400; an unknown session 404 with the exact body', async () => {
    const s = new SessionStore({ root })
    await session(s)
    expect((await s.ingestAgent(ap('nope', { base: 2, from: 3, messages: [asst('x')] }))).result).toEqual({ status: 409, resync: true })
    expect(await s.agentIndex('s1', 'nope')).toBeUndefined()
    for (const bad of ['../x', 'a/b', '', '-x', 'x'.repeat(200), 'a b']) {
      expect((await s.ingestAgent(ap(bad, { messages: task() }))).result.status).toBe(400)
    }
    expect((await s.ingestAgent({ ...ap('a1'), session: 'never-seen', info: INFO })).result).toEqual({ status: 404, error: 'unknown session' })
    expect((await s.ingestAgent({ ...ap('a1'), session: '../x' })).result.status).toBe(400)
    expect((await s.ingestAgent(ap('a1', { info: { status: 'unknown' } as unknown as AgentInfoPush }))).result.status).toBe(400)
    expect(await s.has('never-seen')).toBe(false)
  })

  test('base 0, from 0 and info create the agent with no messages; a teammate address with @ is an id', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const r = await s.ingestAgent(ap('helper@session-1a2b3c4d', { info: { ...INFO, kind: 'teammate', type: 'teammate', name: 'helper' } }))
    expect(r.result).toEqual({ status: 200, seq: 1 })
    expect(await s.agentIndex('s1', 'helper@session-1a2b3c4d')).toMatchObject({ runs: 0, kind: 'teammate', name: 'helper', status: 'running' })
    expect((await readdir(join(root, 's1', 'agents'))).sort()).toEqual(['helper@session-1a2b3c4d'])
  })

  test('info merges: only changed fields are sent, null clears, and a change of info alone moves the rev', async () => {
    const s = new SessionStore({ root })
    await session(s)
    await s.ingestAgent(ap('a1', { info: INFO }))
    const r0 = (await s.agentIndex('s1', 'a1'))!.rev
    const r = await s.ingestAgent(ap('a1', { base: r0, from: 0, info: { model: 'claude-haiku-5-5', runStartedAt: 2000 } }))
    expect(r.summaryChanged).toBe(true)
    const a = (await s.agentIndex('s1', 'a1'))!
    expect(a).toMatchObject({ model: 'claude-haiku-5-5', runStartedAt: 2000, description: 'find usages', rev: r0 + 1 })
    await s.ingestAgent(ap('a1', { base: r0 + 1, from: 0, info: { runStartedAt: null } }))
    expect((await s.agentIndex('s1', 'a1'))!.runStartedAt).toBeUndefined()
  })

  test('the session seq never moves with agent pushes, and state survives a restart', async () => {
    const s = new SessionStore({ root })
    const seq = await session(s)
    for (let i = 0; i < 3; i++) await s.ingestAgent(ap(`a${i}`, { messages: task(), info: { ...INFO, call: `c${i}` } }))
    expect((await s.index('s1'))!.seq).toBe(seq)
    const before = await s.agents('s1')
    const t = new SessionStore({ root })
    const after = await t.agents('s1')
    // restarted: the active ones are served as unknown (4.4); everything else is the same
    expect(after.map(a => ({ ...a, status: 'running' }))).toEqual(before.map(a => ({ ...a, status: 'running' })))
    expect(await t.agentRun('s1', 'a0', 1)).toEqual(await s.agentRun('s1', 'a0', 1))
    // an agent push continues at the stored seq
    const r = await t.ingestAgent(ap('a0', { base: before[0]!.rev, from: 3, messages: [asst('more')] }))
    expect(r.result).toMatchObject({ status: 200, seq: before[0]!.rev + 1 })
  })

  test("an agent's blobs are the session's: outputs are served through the session blob route's store", async () => {
    const s = new SessionStore({ root })
    await session(s)
    await s.ingestAgent(ap('a1', { messages: task(), info: INFO }))
    const run = (await s.agentRun('s1', 'a1', 1))!
    const call = run.items[0]!.kind === 'tools' ? run.items[0]!.calls[0]! : undefined
    expect((await s.blob('s1', call!.outRef!))?.toString()).toBe('out1')
    expect((await readdir(join(root, 's1', 'blobs'))).length).toBeGreaterThan(2)
  })
})

describe('4.3 links and turn attribution', () => {
  test('a main Agent call links to its agent; the summary names the turn', async () => {
    const s = new SessionStore({ root })
    await s.ingest({ session: 's1', base: 0, from: 0, messages: [user('one'), asst('x'), user('two'), asst('delegating', agentCall('toolu_A', 'a1'), tool('r', 'Agent', { description: 'd' }, 'refused', true))] })
    await s.ingestAgent(ap('a1', { messages: task(), info: INFO }))
    expect((await s.agentSummary('s1', 'a1'))!.turn).toBe(2)
    const t = (await s.turn('s1', 2))!
    const calls = t.items[1]!.kind === 'tools' ? t.items[1]!.calls : []
    expect(calls.map(c => [c.id, c.agent])).toEqual([['toolu_A', 'a1'], ['r', undefined]]) // a refused call has no link
    expect(calls[1]).not.toHaveProperty('agent')
  })

  test("a nested agent's turn is the outer agent's: its call sits in the outer agent's run, its parent is set", async () => {
    const s = new SessionStore({ root })
    await s.ingest({ session: 's1', base: 0, from: 0, messages: [user('one'), asst('x'), user('two'), asst('delegating', agentCall('toolu_A', 'a1'))] })
    await s.ingestAgent(ap('a1', { messages: [user('task'), asst('', link(tool('toolu_B', 'Agent', { description: 'inner' }, 'ok'), 'a2'))], info: INFO }))
    await s.ingestAgent(ap('a2', { messages: [user('inner task'), asst('done')], info: { ...INFO, call: 'toolu_B', parent: 'a1', type: 'general-purpose' } }))
    const [a1, a2] = [(await s.agentSummary('s1', 'a1'))!, (await s.agentSummary('s1', 'a2'))!]
    expect(a1).toMatchObject({ turn: 2 })
    expect(a1.parent).toBeUndefined()
    expect(a2).toMatchObject({ parent: 'a1', turn: 2 })
    // the inner Agent call in the outer agent's run links too
    const run = (await s.agentRun('s1', 'a1', 1))!
    expect(run.items[0]!.kind === 'tools' && run.items[0]!.calls[0]!.agent).toBe('a2')
  })

  test('the turn is absent until a main call names the agent, and a workflow agent is found by its Workflow call', async () => {
    const s = new SessionStore({ root })
    await s.ingest({ session: 's1', base: 0, from: 0, messages: [user('one'), asst('x'), user('two'), asst('running a workflow', tool('toolu_W', 'Workflow', { scriptPath: '/w.js' }, 'async_launched'))] })
    await s.ingestAgent(ap('orphan', { info: INFO }))
    expect((await s.agentSummary('s1', 'orphan'))!.turn).toBeUndefined()
    await s.ingestAgent(ap('wf1', { info: { kind: 'workflow', statusOnly: true, call: 'toolu_W', type: 'workflow-subagent', description: 'step', status: 'running', startedAt: 1 } }))
    await s.ingestAgent(ap('wf2', { info: { kind: 'workflow', statusOnly: true, call: 'toolu_W', type: 'workflow-subagent', description: 'step 2', status: 'running', startedAt: 2 } }))
    expect((await s.agents('s1')).filter(a => a.kind === 'workflow').map(a => a.turn)).toEqual([2, 2])
  })
})

describe('4.4 served status', () => {
  test('after a restart with no push a stored running agent is unknown and index.agents.running is 0; a push restores running', async () => {
    const a = new SessionStore({ root })
    await session(a)
    await a.ingestAgent(ap('a1', { messages: task(), info: INFO }))
    await a.ingestAgent(ap('a2', { info: { ...INFO, call: 'c2', status: 'waiting' } }))
    await a.ingestAgent(ap('a3', { info: { ...INFO, call: 'c3', status: 'idle', kind: 'teammate' } }))
    await a.ingestAgent(ap('a4', { info: { ...INFO, call: 'c4', status: 'completed', endedAt: 9, durationMs: 8 } }))
    expect(await a.agentCounts('s1')).toEqual({ total: 4, running: 2 }) // running and waiting
    const b = new SessionStore({ root })
    expect((await b.agents('s1')).map(x => [x.id, x.status])).toEqual([['a1', 'unknown'], ['a2', 'unknown'], ['a3', 'unknown'], ['a4', 'completed']])
    expect(await b.agentCounts('s1')).toEqual({ total: 4, running: 0 })
    expect((await b.agentIndex('s1', 'a1'))!.status).toBe('unknown')
    await b.ingestAgent(ap('a1', { base: (await b.agentSummary('s1', 'a1'))!.rev, from: 3, messages: [asst('still going')] }))
    expect((await b.agents('s1')).map(x => x.status)).toEqual(['running', 'waiting', 'idle', 'completed'])
    expect(await b.agentCounts('s1')).toEqual({ total: 4, running: 2 })
  })

  test('a main push of the session restores them too, and a session with no agent directory counts none', async () => {
    const a = new SessionStore({ root })
    await session(a)
    await a.ingestAgent(ap('a1', { info: INFO }))
    const b = new SessionStore({ root })
    expect(await b.agentCounts('s1')).toEqual({ total: 1, running: 0 })
    await b.ingest({ session: 's1', base: 1, from: 2, messages: [asst('more')] })
    expect(await b.agentCounts('s1')).toEqual({ total: 1, running: 1 })
    await b.ingest({ session: 'plain', base: 0, from: 0, messages: [user('x'), asst('y')] })
    expect(await b.agentCounts('plain')).toEqual({ total: 0, running: 0 })
  })
})

describe('4.5 status-only agents', () => {
  const WF: AgentInfoPush = { kind: 'workflow', statusOnly: true, call: 'toolu_W', type: 'workflow-subagent', description: 'audit step', status: 'running', startedAt: 500 }
  test('a summary with statusOnly, no run files, an empty runList; a messages push is refused', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const r = await s.ingestAgent(ap('wf1', { info: WF }))
    expect(r.result.status).toBe(200)
    const idx = (await s.agentIndex('s1', 'wf1'))!
    expect(idx).toMatchObject({ statusOnly: true, kind: 'workflow', runs: 0, runList: [], status: 'running' })
    expect((await s.agentRun('s1', 'wf1', 1))).toBeUndefined()
    const bad = await s.ingestAgent(ap('wf1', { base: seqOf(r), from: 0, messages: [user('x'), asst('y')] }))
    expect(bad.result).toMatchObject({ status: 400 })
    expect(await readdir(join(root, 's1', 'agents', 'wf1', 't'))).toEqual([])
    // its status moves by info; the end seals it with no runs
    await s.ingestAgent(ap('wf1', { base: seqOf(r), from: 0, info: { status: 'completed', endedAt: 900, durationMs: 400 } }))
    expect(await s.agentIndex('s1', 'wf1')).toMatchObject({ status: 'completed', sealed: true, runs: 0 })
  })

  test('statusOnly can be set by a later push too, and refuses messages after', () => {
    const table: AgentTable = new Map()
    expect(applyAgentPush(table, ap('p@session-1', { info: { ...INFO, kind: 'teammate', statusOnly: true } }), 1).result.status).toBe(200)
    expect(applyAgentPush(table, ap('p@session-1', { messages: [user('x')] }), 1).result.status).toBe(400)
  })
})

describe('parseInfo', () => {
  test('accepts known fields, rejects wrong types and never an unknown status', () => {
    expect(parseInfo(undefined)).toEqual({})
    expect(parseInfo({ status: 'stopped', endedAt: null, name: 'n', extra: 1 })).toEqual({ status: 'stopped', endedAt: null, name: 'n' })
    for (const bad of [{ status: 'unknown' }, { status: 'x' }, { startedAt: 'now' }, { background: 1 }, { kind: 'x' }, { statusOnly: false }, [], 5]) expect(typeof parseInfo(bad)).toBe('string')
  })
})

describe('6.1 edited files', () => {
  const editRun = (): SessionMessage[] => [user('edit it'), asst('', editCall('e1', '/w/a.ts', 'a\n', 'b\n'), editCall('e2', '/w/b.md', null, 'x\n'))]
  test("a subagent's edit lists the path under the agent's turn and the agent; a sealed turn's file is untouched by a later background edit", async () => {
    const s = new SessionStore({ root })
    await s.ingest({ session: 's1', base: 0, from: 0, messages: [user('1'), asst('a'), user('2'), asst('b'), user('3'), asst('c'), user('4'), asst('delegating', agentCall('toolu_A', 'a1')), user('5'), asst('later')] })
    const dir = join(root, 's1', 't')
    const t4 = (await readdir(dir)).filter(n => /^4\.\d+\.json$/.test(n))
    expect(t4).toHaveLength(1)
    const bytes = await readFile(join(dir, t4[0]!))
    const files0 = (await s.index('s1'))!.files
    expect(files0).toEqual([])
    const bg = { ...INFO, background: true }
    const r = await s.ingestAgent(ap('a1', { messages: editRun(), info: bg }))
    expect(r.filesChanged).toBe(true)
    const files = (await s.index('s1'))!.files
    expect(files).toEqual([
      { path: '/w/a.ts', turns: [4], edits: 1, isMarkdown: false, agents: ['a1'] },
      { path: '/w/b.md', turns: [4], edits: 1, isMarkdown: true, agents: ['a1'] },
    ])
    expect((await s.agentSummary('s1', 'a1'))).toMatchObject({ edits: 2, turn: 4 })
    // the sealed turn 4 file is byte-identical, and a later edit of the same file counts without touching it
    expect(await readFile(join(dir, t4[0]!))).toEqual(bytes)
    await s.ingestAgent(ap('a1', { base: seqOf(r), from: 2, messages: [asst('', editCall('e3', '/w/a.ts', 'b\n', 'c\n'))] }))
    expect((await s.index('s1'))!.files[0]).toMatchObject({ path: '/w/a.ts', edits: 2, turns: [4], agents: ['a1'] })
    expect(await readFile(join(dir, t4[0]!))).toEqual(bytes)
    expect((await readdir(dir)).filter(n => /^4\.\d+\.json$/.test(n))).toEqual(t4)
    // survives a restart, and the main conversation's own edits come first within the turn, with no agents field
    const u = new SessionStore({ root })
    expect((await u.index('s1'))!.files.map(f => f.path)).toEqual(['/w/a.ts', '/w/b.md'])
  })

  test("main and agent edits of one file share an entry; agents lists each agent once", async () => {
    const s = new SessionStore({ root })
    await s.ingest({ session: 's1', base: 0, from: 0, messages: [user('go'), asst('', editCall('m1', '/w/a.ts', 'a\n', 'b\n'), agentCall('toolu_A', 'a1'))] })
    await s.ingestAgent(ap('a1', { messages: editRun(), info: INFO }))
    expect((await s.index('s1'))!.files).toEqual([
      { path: '/w/a.ts', turns: [1], edits: 2, isMarkdown: false, agents: ['a1'] },
      { path: '/w/b.md', turns: [1], edits: 1, isMarkdown: true, agents: ['a1'] },
    ])
  })
})

describe('6.2 edit calls in an agent run carry Call.change', () => {
  test('a pushed subagent Edit with structuredPatch yields change.add/del; one without yields an unlocated change', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const plain = { ...tool('e2', 'Edit', { file_path: '/w/c.ts', old_string: 'x', new_string: 'y\nz' }, 'updated') } // the transcript's own form: text, no result
    await s.ingestAgent(ap('a1', { messages: [user('edit'), asst('', editCall('e1', '/w/a.ts', 'one\ntwo\n', 'one\nTWO\nthree\n'), plain)], info: INFO }))
    const run = (await s.agentRun('s1', 'a1', 1))!
    const calls = run.items[0]!.kind === 'tools' ? run.items[0]!.calls : []
    expect(calls[0]!.change).toMatchObject({ add: 2, del: 1 })
    expect(calls[1]!.change).toMatchObject({ add: 2, del: 1 })
    const loc = JSON.parse((await s.blob('s1', calls[0]!.change!.ref))!.toString())
    const unloc = JSON.parse((await s.blob('s1', calls[1]!.change!.ref))!.toString())
    expect([loc.located, unloc.located]).toEqual([true, false])
    expect(run.recorded).toBe(true)
  })
})

describe('live-check bugs (shapes from the 2.1.353 live check)', () => {
  const INTERRUPT = '[Request interrupted by user for tool use]'
  const NOTE = '<task-notification>\n<task-id>af69aba32ad748d6c</task-id>\n<tool-use-id>toolu_01Aq7LhFdRzsoXupkPEshSHH</tool-use-id>\n<output-file>/private/tmp/x/tasks/af69aba32ad748d6c.output</output-file>\n<status>completed</status>\n<summary>Agent "inner agent" finished</summary>\n<note>A task-notification fires each time this agent stops with no live background children of its own.</note>\n<result>INNER-DONE\n\nOUTER-DONE</result>\n<usage><subagent_tokens>30092</subagent_tokens><tool_uses>2</tool_uses><duration_ms>27216</duration_ms></usage>\n</task-notification>'
  const TM = (body: string) => `<teammate-message teammate_id="team-lead" summary="${body}">\n${body}\n</teammate-message>`

  test('bug 2: a trailing interruption marker ends the stopped agent\'s run, it does not start run 2', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const run1 = [user('Run sleep 90'), asst('', tool('c1', 'Bash', { command: 'sleep 90' }))]
    const r = await s.ingestAgent(ap('a1', { messages: [...run1, user(INTERRUPT)], info: INFO }))
    expect(r.result.status).toBe(200)
    await s.ingestAgent(ap('a1', { base: seqOf(r), from: 3, ended: true, info: { status: 'stopped', endedAt: 16000, runStartedAt: null } }))
    const idx = (await s.agentIndex('s1', 'a1'))!
    expect(idx.runs).toBe(1)
    expect(idx.runList).toHaveLength(1)
    expect(idx.runList[0]).toMatchObject({ n: 1, prompt: 'Run sleep 90', sealed: true })
    expect(idx).toMatchObject({ status: 'stopped', sealed: true })
  })

  test('bug 2: the marker pushed alone after the run (a delta) still joins run 1; a real resume after it is run 2', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const run1 = [user('Run sleep 90'), asst('', tool('c1', 'Bash', { command: 'sleep 90' }))]
    const r1 = await s.ingestAgent(ap('a1', { messages: run1, info: INFO }))
    const r2 = await s.ingestAgent(ap('a1', { base: seqOf(r1), from: 2, messages: [user(INTERRUPT)] }))
    expect((await s.agentIndex('s1', 'a1'))!.runs).toBe(1)
    await s.ingestAgent(ap('a1', { base: seqOf(r2), from: 3, messages: [user('The coordinator sent a message: go on'), asst('ok')] }))
    expect((await s.agentIndex('s1', 'a1'))!.runList.map(r => r.prompt)).toEqual(['Run sleep 90', 'The coordinator sent a message: go on'])
  })

  test('bug 3: a run woken by its child\'s task notification is a labelled notice', async () => {
    const s = new SessionStore({ root })
    await session(s)
    await s.ingestAgent(ap('child1', { messages: [user('inner task'), asst('INNER-DONE')], info: { ...INFO, call: 'toolu_C', parent: 'a1', description: 'inner agent' } }))
    // the child's id as the live check saw it
    await s.ingestAgent(ap('af69aba32ad748d6c', { messages: [user('inner task'), asst('INNER-DONE')], info: { ...INFO, call: 'toolu_D', parent: 'a1', description: 'inner agent', name: undefined } }))
    const msgs = [user('spawn inner'), asst('started', tool('toolu_D', 'Agent', { description: 'inner agent', prompt: 'p' }, 'launched')), user(NOTE), asst('OUTER-DONE')]
    await s.ingestAgent(ap('a1', { messages: msgs, info: INFO }))
    const idx = (await s.agentIndex('s1', 'a1'))!
    expect(idx.runList).toHaveLength(2)
    expect(idx.runList[1]).toMatchObject({ n: 2, prompt: 'Background agent "inner agent" finished', agent: 'af69aba32ad748d6c' })
    const run2 = (await s.agentRun('s1', 'a1', 2))!
    expect(run2.prompt).toBe('Background agent "inner agent" finished')
    expect(run2.notice).toMatchObject({ agent: 'af69aba32ad748d6c', status: 'completed', text: 'INNER-DONE\n\nOUTER-DONE' })
    expect(JSON.stringify(run2)).not.toContain('tasks/af69aba32ad748d6c.output')
  })

  test('bug 3: a notification for an id that is not an agent of the session stays raw', async () => {
    const s = new SessionStore({ root })
    await session(s)
    await s.ingestAgent(ap('a1', { messages: [user('go'), asst('x'), user(NOTE), asst('y')], info: INFO }))
    expect((await s.agentRun('s1', 'a1', 2))!.notice).toBeUndefined()
  })

  test('bug 4: a teammate run\'s prompt loses the <teammate-message> wrapper and keeps the sender', async () => {
    const s = new SessionStore({ root })
    await session(s)
    const task1 = 'Run the Bash command `sleep 10; echo wake` and reply WAKE-OK.'
    await s.ingestAgent(ap('ahelper-cc6ed619e978555c', { messages: [user(TM(task1)), asst('done'), user(TM('second job')), asst('ok')], info: { ...INFO, kind: 'teammate', name: 'helper' } }))
    const idx = (await s.agentIndex('s1', 'ahelper-cc6ed619e978555c'))!
    expect(idx.runList.map(r => r.prompt)).toEqual([`team-lead: ${task1}`, 'team-lead: second job'])
    expect((await s.agentRun('s1', 'ahelper-cc6ed619e978555c', 1))!.prompt).toBe(`team-lead: ${task1}`)
  })

  test('bug 4: the main conversation is not unwrapped (an agent run is)', async () => {
    const s = new SessionStore({ root })
    const w = TM('hello')
    await s.ingest({ session: 's9', base: 0, from: 0, messages: [user(`Another Claude session sent a message: ${w}`), asst('hi')] })
    expect((await s.turn('s9', 1))!.prompt).toContain('<teammate-message')
  })

  test('bug 5: an ended agent serves how long it lived, not the engine\'s sum of runs; a live one keeps the pushed value', async () => {
    const s = new SessionStore({ root })
    await session(s)
    // the live check's "outer agent": runs of ~3 s in total, alive 29 064 ms
    const r = await s.ingestAgent(ap('a1', { messages: [user('t'), asst('a')], info: { ...INFO, startedAt: 1000, durationMs: 1500 } }))
    expect((await s.agentIndex('s1', 'a1'))!.durationMs).toBe(1500)
    await s.ingestAgent(ap('a1', { base: seqOf(r), from: 2, ended: true, info: { status: 'completed', endedAt: 30064, durationMs: 3000, runStartedAt: null } }))
    expect((await s.agentIndex('s1', 'a1'))).toMatchObject({ durationMs: 29064, startedAt: 1000, endedAt: 30064 })
  })
})
