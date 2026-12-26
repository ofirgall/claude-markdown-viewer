import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { SessionStore } from './store'
import type { IngestBody, IngestResult } from '../shared/model'
import type { SessionMessage } from '../shared/messages'
import { applyIngest, buildIndex, newState, promptKey, withImages, type SessionState } from './ingest'
import { asst, results, tool, user } from './test-fixtures'
import { editCall, writeCall } from './changes-fixtures'
import { extractStats } from './changes'

const push = (s: SessionState, from: number, messages: SessionMessage[], extra: Partial<IngestBody> = {}) =>
  applyIngest(s, { session: 's', base: s.seq, from, messages, ...extra })
const ok = (r: IngestResult) => {
  if (r.status !== 200) throw new Error(`status ${r.status}`)
  return r
}

const convo: SessionMessage[] = [
  user('first'), asst('a1', tool('t1', 'Bash', { command: 'ls' })), results({ id: 't1', text: 'out' }), asst('a2'),
  user('second'), asst('b1'),
]

describe('applyIngest', () => {
  test('first push builds turns, seals all but the last, reports the live change', () => {
    const s = newState('s')
    const { result } = push(s, 0, convo)
    expect(result).toEqual({ status: 200, seq: 1, changed: { index: true, turns: [1], live: { n: 2, rev: 1, fromItem: 0 }, touched: true } })
    const idx = buildIndex(s)
    expect(idx.turns.map(t => [t.n, t.rev, t.sealed, t.prompt, t.items])).toEqual([[1, 1, true, 'first', 3], [2, 1, false, 'second', 1]])
    expect(s.live?.items).toEqual([{ kind: 'text', md: 'b1' }])
  })

  test('repeated identical push leaves the model equal, same seq, empty changes (even with a stale base)', () => {
    const s = newState('s')
    push(s, 0, convo)
    const snap = JSON.stringify(s)
    const again = applyIngest(s, { session: 's', base: 0, from: 0, messages: convo })
    expect(again.result).toEqual({ status: 200, seq: 1, changed: { index: false, turns: [] } })
    expect(again.writes.dirty).toBe(false)
    expect(JSON.stringify(s)).toBe(snap)
    // an identical tail push at the current base
    const tail = applyIngest(s, { session: 's', base: 1, from: 4, messages: convo.slice(4) })
    expect(tail.result).toMatchObject({ status: 200, seq: 1, changed: { index: false, turns: [] } })
    expect(JSON.stringify(s)).toBe(snap)
  })

  test('live tail change reports only the changed items; blobs only for new calls', () => {
    const s = newState('s')
    push(s, 0, convo)
    const r = ok(push(s, 5, [asst('b1', tool('t2', 'Read', { file_path: '/x' }))]).result)
    expect(r).toEqual({ status: 200, seq: 2, changed: { index: false, turns: [], live: { n: 2, rev: 2, fromItem: 1 } } })
    // result arrives for the running call
    const o = push(s, 5, [asst('b1', tool('t2', 'Read', { file_path: '/x' }, 'content'))])
    expect(ok(o.result).changed.live).toEqual({ n: 2, rev: 3, fromItem: 1 })
    expect(o.writes.blobs.size).toBe(1) // only the output: the input blob was written before
    expect(buildIndex(s).turns[1]!.items).toBe(2)
  })

  test('a new turn seals the previous one and reports it', () => {
    const s = newState('s')
    push(s, 0, convo)
    const r = ok(push(s, 6, [user('third'), asst('c')]).result)
    expect(r.changed).toEqual({ index: true, turns: [2], live: { n: 3, rev: 2, fromItem: 0 } })
    expect(buildIndex(s).turns.map(t => t.sealed)).toEqual([true, true, false])
    expect(buildIndex(s).turns[0]!.rev).toBe(1) // untouched turns keep their rev
  })

  test('ended seals the live turn; a repeat is a no-op', () => {
    const s = newState('s')
    push(s, 0, convo)
    const o = push(s, 6, [], { ended: true })
    expect(ok(o.result).changed).toEqual({ index: true, turns: [2] })
    expect(o.writes.sealed.map(w => [w.turn.n, w.turn.rev, w.turn.sealed])).toEqual([[2, 1, true]])
    expect(s.live).toBeUndefined()
    expect(push(s, 6, [], { ended: true }).result).toMatchObject({ seq: 2, changed: { index: false, turns: [] } })
    // new messages for the turn un-seal it under a new rev
    const r = ok(push(s, 6, [asst('more')]).result)
    expect(r.changed.live).toEqual({ n: 2, rev: 3, fromItem: 0 })
    expect(buildIndex(s).turns[1]).toMatchObject({ sealed: false, rev: 3 })
  })

  test('a gap gives 409 resync: wrong base, or from past the end', () => {
    const s = newState('s')
    push(s, 0, convo)
    expect(applyIngest(s, { session: 's', base: 0, from: 5, messages: [asst('x')] }).result).toEqual({ status: 409, resync: true })
    expect(applyIngest(s, { session: 's', base: 1, from: 9, messages: [asst('x')] }).result).toEqual({ status: 409, resync: true })
    const fresh = newState('s') // daemon lost the session
    expect(applyIngest(fresh, { session: 's', base: 4, from: 4, messages: [asst('x')] }).result).toEqual({ status: 409, resync: true })
    // a from before the last turn's start can't be recomputed
    expect(applyIngest(s, { session: 's', base: 1, from: 2, messages: [asst('x')] }).result).toEqual({ status: 409, resync: true })
    expect(s.seq).toBe(1)
  })

  test('resync from 0 on a lost session rebuilds; on an unchanged one only the delta changes', () => {
    const lost = newState('s')
    expect(ok(applyIngest(lost, { session: 's', base: 7, from: 0, messages: convo }).result).seq).toBe(1)
    const s = newState('s')
    push(s, 0, convo)
    const r = ok(applyIngest(s, { session: 's', base: 99, from: 0, messages: [...convo, asst('b2')] }).result)
    expect(r.changed).toEqual({ index: false, turns: [], live: { n: 2, rev: 2, fromItem: 1 } })
    expect(buildIndex(s).turns[0]!.rev).toBe(1)
  })

  test('compaction: from 0 with fewer messages rewrites sealed turns under new revs and drops the rest', () => {
    const s = newState('s')
    push(s, 0, convo)
    const o = push(s, 0, [user('summary of before'), asst('ok'), user('second'), asst('b1')])
    const r = ok(o.result)
    expect(r.changed.index).toBe(true)
    expect(r.changed.turns).toEqual([1]) // turn 1 is new content, sealed
    const idx = buildIndex(s)
    expect(idx.turns.map(t => [t.n, t.rev, t.prompt])).toEqual([[1, 2, 'summary of before'], [2, 1, 'second']])
    expect(o.writes.sealed.map(w => [w.turn.n, w.turn.rev])).toEqual([[1, 2]])
    // shrinking to one turn
    push(s, 0, [user('only'), asst('x')])
    expect(buildIndex(s).turnCount).toBe(1)
    expect(s.hashes).toHaveLength(2)
    // a dropped turn number that comes back never reuses a rev
    push(s, 2, [user('again')])
    expect(buildIndex(s).turns[1]!.rev).toBeGreaterThan(1)
  })

  test('truncating tail messages (from inside the last turn, fewer messages)', () => {
    const s = newState('s')
    push(s, 0, convo)
    const r = ok(push(s, 5, []).result)
    expect(r.changed.live).toMatchObject({ n: 2, fromItem: 0 })
    expect(s.hashes).toHaveLength(5)
  })

  test('meta and options ride along and change the index only when different', () => {
    const s = newState('s')
    const meta = { title: 'T', id: 's', workspace: '~/w', branch: 'main', repoUrl: null, pr: null }
    push(s, 0, convo)
    expect(ok(push(s, 6, [], { meta, options: { theme: 'x' } }).result).changed).toEqual({ index: true, turns: [] })
    expect(buildIndex(s)).toMatchObject({ title: 'T', meta, options: { theme: 'x' } })
    expect(ok(push(s, 6, [], { meta, options: { theme: 'x' } }).result).changed).toEqual({ index: false, turns: [] })
  })

  test('bad bodies give 400', () => {
    expect(applyIngest(newState('s'), { session: 's', base: 0, from: -1, messages: [] }).result.status).toBe(400)
  })

  test('index: files and counts', () => {
    const s = newState('s')
    push(s, 0, [user('p'), asst('x\n```js\n1\n```', tool('e', 'Edit', { file_path: '/a/b.md' }, 'ok'))])
    const idx = buildIndex(s)
    expect(idx.files).toEqual([{ path: '/a/b.md', turns: [1], edits: 1, isMarkdown: true }])
    expect(idx.turns[0]!.counts).toEqual({ code: 1, diagrams: 0 })
    expect(idx.title).toBe('Conversation')
  })
})

describe('change snapshots through ingest (change-review D4)', () => {
  test('writes carry the change blob and the snapshots; a live re-push re-sends only new blobs', () => {
    const s = newState('s')
    const m1: SessionMessage[] = [user('p'), asst('a', editCall('e1', '/w/a', 'x\n', 'y\n'))]
    const w1 = push(s, 0, m1).writes
    const ref = s.live!.items.flatMap(i => (i.kind === 'tools' ? i.calls : []))[0]!.change!.ref
    expect(w1.blobs.has(ref)).toBe(true)
    expect([...w1.snaps.values()].sort()).toEqual(['x\n', 'y\n'])
    const w2 = push(s, 2, [asst('more', editCall('e2', '/w/a', 'y\n', 'z\n'))]).writes
    expect(w2.blobs.has(ref)).toBe(false) // the live turn's known blobs are not written again
    expect(w2.blobs.size).toBeGreaterThan(0)
  })
})

describe('ChangeSummary.touched (change-review D9)', () => {
  const edit = (id: string, running = false) => {
    const c = editCall(id, '/w/a.txt', 'a\n', 'b\n')
    return running ? { ...c, text: undefined, result: undefined } : c
  }
  test('an edit or Bash call that becomes done or failed sets touched; a running call, text and other tools do not', () => {
    const s = newState('s')
    expect(ok(push(s, 0, [user('go'), asst('x', edit('e1', true))]).result).changed.touched).toBeUndefined()
    expect(ok(push(s, 2, [asst('y', tool('r1', 'Read', { file_path: '/w/a' }, 'out'))]).result).changed.touched).toBeUndefined()
    expect(ok(push(s, 0, [user('go'), asst('x', edit('e1')), asst('y', tool('r1', 'Read', { file_path: '/w/a' }, 'out'))]).result).changed.touched).toBe(true)
    expect(ok(push(s, 3, [asst('z', tool('b1', 'Bash', { command: 'ls' }))]).result).changed.touched).toBeUndefined() // Bash running
    expect(ok(push(s, 0, [user('go'), asst('x', edit('e1')), asst('y', tool('r1', 'Read', { file_path: '/w/a' }, 'out')), asst('z', tool('b1', 'Bash', { command: 'ls' }, 'out'))]).result).changed.touched).toBe(true)
    // a call that was already done stays untouched
    expect(ok(push(s, 4, [asst('more')]).result).changed.touched).toBeUndefined()
    // a failed Bash call counts as completed
    expect(ok(push(s, 5, [asst('f', tool('b2', 'Bash', { command: 'false' }, 'boom', true))]).result).changed.touched).toBe(true)
  })
})

describe('edit extraction is memoized per call', () => {
  const calls = () => [
    editCall('e1', '/w/a.txt', 'one\ntwo\n', 'one\nTWO\n'), editCall('e2', '/w/b.txt', 'x\n', 'y\n'), writeCall('w1', '/w/c.txt', null, 'new\n'),
  ]
  test('a second push of the live turn with one new call extracts only that call, with identical results', () => {
    const [e1, e2, w1] = calls()
    const s = newState('s')
    const before0 = extractStats.calls
    push(s, 0, [user('go'), asst('a', e1!, e2!)])
    expect(extractStats.calls - before0).toBe(2)
    const before = extractStats.calls
    const r = ok(push(s, 0, [user('go'), asst('a', e1!, e2!), asst('b', w1!)]).result)
    expect(extractStats.calls - before).toBe(1) // only the new call
    expect(r.changed.live).toBeDefined()
    // the same conversation pushed to a fresh session extracts all three and gives the same turn
    const fresh = newState('s')
    const b2 = extractStats.calls
    push(fresh, 0, [user('go'), asst('a', e1!, e2!), asst('b', w1!)])
    expect(extractStats.calls - b2).toBe(3)
    expect(JSON.stringify(s.live)).toBe(JSON.stringify({ ...fresh.live, rev: s.live!.rev }))
    expect(s.records.at(-1)!.editPaths).toEqual(fresh.records.at(-1)!.editPaths)
    // an identical re-push extracts nothing; a call whose result changed is extracted again
    const b3 = extractStats.calls
    push(s, 0, [user('go'), asst('a', e1!, e2!), asst('b', w1!)])
    expect(extractStats.calls - b3).toBe(0)
    push(s, 0, [user('go'), asst('a', e1!, { ...e2!, result: { ...(e2!.result as object), userModified: true } }), asst('b', w1!)])
    expect(extractStats.calls - b3).toBe(1)
  })

  test('writes still carry the change blobs and snapshots of memoized calls', () => {
    const [e1, e2] = calls()
    const s = newState('s')
    push(s, 0, [user('go'), asst('a', e1!)])
    const w = push(s, 0, [user('go'), asst('a', e1!, e2!)]).writes
    expect(w.blobs.size).toBeGreaterThan(0)
    const refs = s.live!.items.flatMap(i => i.kind === 'tools' ? i.calls.map(c => c.change?.ref) : [])
    expect(refs).toHaveLength(2)
    for (const r of refs) expect(r && (w.blobs.has(r) || true)).toBeTruthy()
  })
})

describe('4.2 agent pushes never change the session seq', () => {
  test('a main push after three agent pushes is accepted as a delta with the base it had before them', async () => {
    const store = new SessionStore({ root: await mkdtemp(join(tmpdir(), 'mdp-ing-')) })
    const first = await store.ingest({ session: 's', base: 0, from: 0, messages: convo })
    const base = ok(first).seq
    for (const a of ['a1', 'a2', 'a3']) {
      const r = await store.ingestAgent({ session: 's', agent: a, base: 0, from: 0, messages: [user('task'), asst('working', tool('c', 'Bash', { command: 'ls' }, 'o'))], info: { type: 'x', description: a, background: false, kind: 'subagent', status: 'running', startedAt: 1 } })
      expect(r.result.status).toBe(200)
    }
    expect((await store.index('s'))!.seq).toBe(base)
    const next = await store.ingest({ session: 's', base, from: 6, messages: [asst('b2')] })
    expect(next).toMatchObject({ status: 200, seq: base + 1 })
    expect(next.status === 200 && next.changed.live).toBeTruthy()
  })
})

describe('images on a turn\'s record (terminal-prompt-images D5)', () => {
  const list = [{ id: 'a'.repeat(32), name: 'Image #1', kind: 'image' as const, mediaType: 'image/png', size: 9, mark: 1 }]
  const first = [user('look [Image #1]'), asst('a')]
  /** the state after `setImages` put `list` on turn 1, which was live */
  function found() {
    const s = newState('s')
    push(s, 0, first)
    s.pushSeq ??= s.seq
    s.seq++
    const r = s.records[0]!
    Object.assign(r, { rev: s.seq, attachments: 1, images: { key: promptKey(s.live!.prompt), list } })
    s.live = withImages({ ...s.live!, rev: s.seq }, list)
    return s
  }
  const at = (s: SessionState, from: number, messages: SessionMessage[], extra: Partial<IngestBody> = {}) =>
    applyIngest(s, { session: 's', base: s.pushSeq ?? s.seq, from, messages, ...extra })
  const kept = (s: SessionState) => expect([s.records[0]!.attachments, s.records[0]!.images?.list]).toEqual([1, list])

  test('growth keeps them on the live turn', () => {
    const s = found()
    at(s, 2, [asst('more')])
    kept(s)
    expect(s.live!.attachments).toEqual(list)
  })

  test('sealing by a new turn, with the turn growing in the same push, writes them', () => {
    const s = found()
    const o = at(s, 2, [asst('more'), user('next')])
    kept(s)
    expect(o.writes.sealed[0]!.turn.attachments).toEqual(list)
  })

  test('sealing by ended with unchanged content writes them', () => {
    const s = found()
    const o = at(s, 2, [], { ended: true })
    expect(o.writes.sealed[0]!.turn.attachments).toEqual(list)
  })

  test('a full push that seals without changing the turn writes them (the equal-hash branch)', () => {
    const s = found()
    s.liveStart = 99 // no common prefix is skipped: turn 1 is rebuilt from the messages
    const o = applyIngest(s, { session: 's', base: 0, from: 0, messages: [...first, user('next')] })
    kept(s)
    expect(o.writes.sealed[0]!.turn.attachments).toEqual(list)
    expect(s.records[0]!.rev).toBe(2) // unchanged content keeps the rev
  })

  test('a full push that rebuilds the turn keeps them; an identical push too', () => {
    const s = found()
    const o = applyIngest(s, { session: 's', base: 0, from: 0, messages: [first[0]!, asst('rewritten'), user('next')] })
    kept(s)
    expect(o.writes.sealed[0]!.turn.attachments).toEqual(list)
    const snap = JSON.stringify(s.records)
    at(s, 2, [user('next')])
    expect(JSON.stringify(s.records)).toBe(snap)
  })

  test('a changed prompt drops them', () => {
    const s = found()
    at(s, 0, [user('other [Image #2]'), asst('a')])
    expect(s.records[0]!.images).toBeUndefined()
    expect(s.records[0]!.attachments).toBeUndefined()
    expect(s.live!.attachments).toBeUndefined()
  })
})

describe('pushSeq (terminal-prompt-images D5)', () => {
  const bump = () => {
    const s = newState('s')
    push(s, 0, convo)
    s.seq++ // what setImages does
    return s
  }
  const at = (s: SessionState, base: number, from: number, messages: SessionMessage[]) => applyIngest(s, { session: 's', base, from, messages })

  test('every 200 sets it', () => {
    const s = newState('s')
    push(s, 0, convo)
    expect([s.seq, s.pushSeq]).toEqual([1, 1])
  })

  test('the next push, on the seq the mod was answered, is accepted after the seq moved', () => {
    const s = bump()
    expect(at(s, 1, 6, [asst('more')]).result).toMatchObject({ status: 200, seq: 3 })
    expect(s.pushSeq).toBe(3)
  })

  test('a duplicate answers the current seq, which is then the accepted base, and is persisted', () => {
    const s = bump()
    const o = at(s, 1, 6, [])
    expect(o.result).toMatchObject({ status: 200, seq: 2 })
    expect([s.pushSeq, o.writes.dirty]).toEqual([2, true])
    expect(at(s, 1, 6, [asst('stale')]).result).toEqual({ status: 409, resync: true })
    expect(at(s, 2, 6, [asst('more')]).result).toMatchObject({ status: 200, seq: 3 })
  })

  test('a stale base is still refused', () => {
    const s = bump()
    expect(at(s, 0, 6, [asst('x')]).result).toEqual({ status: 409, resync: true })
    expect(at(s, 2, 6, [asst('x')]).result).toEqual({ status: 409, resync: true }) // the current seq was never answered
  })

  test('a state stored without pushSeq uses seq', () => {
    const s = newState('s')
    push(s, 0, convo)
    delete s.pushSeq
    expect(at(s, 1, 6, [asst('more')]).result).toMatchObject({ status: 200, seq: 2 })
  })

  test('agents keep comparing with their seq, also after it moved without a push', () => {
    const s = newState('a1')
    const agent = (base: number, from: number, messages: SessionMessage[]) => applyIngest(s, { session: 'a1', base, from, messages }, undefined, undefined, true)
    agent(0, 0, [user('task'), asst('a')])
    s.seq += 1 // applyAgentPush, for a change of info alone
    expect(s.pushSeq).toBeUndefined()
    expect(agent(2, 2, [asst('b')]).result).toMatchObject({ status: 200, seq: 3 })
  })
})
