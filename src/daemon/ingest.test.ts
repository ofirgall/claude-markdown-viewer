import { describe, expect, test } from 'vitest'
import type { IngestBody, IngestResult } from '../shared/model'
import type { SessionMessage } from '../shared/messages'
import { applyIngest, buildIndex, newState, type SessionState } from './ingest'
import { asst, results, tool, user } from './test-fixtures'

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
    expect(result).toEqual({ status: 200, seq: 1, changed: { index: true, turns: [1], live: { n: 2, rev: 1, fromItem: 0 } } })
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
