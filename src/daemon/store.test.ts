import { mkdtemp, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, expect, test } from 'vitest'
import type { IngestResult } from '../shared/model'
import type { SessionMessage } from '../shared/messages'
import { SessionStore } from './store'
import { sha1 } from './turns'
import { promptKey } from './ingest'
import { asst, results, tool, user } from './test-fixtures'
import { editCall, lines, writeCall } from './changes-fixtures'

let root: string
beforeEach(async () => { root = await mkdtemp(join(tmpdir(), 'mdp-store-')) })

const seqOf = (r: IngestResult) => (r.status === 200 ? r.seq : -1)
const convo: SessionMessage[] = [
  user('first'), asst('see\n```mermaid\ngraph TD\n```\n```ts\nx\n```', tool('t1', 'Bash', { command: 'ls' }, 'out')),
  user('second'), asst('live'),
]

test('write, re-open from disk, read back equal; ingest resumes after restart', async () => {
  const a = new SessionStore({ root })
  let r = await a.ingest({ session: 's1', base: 0, from: 0, messages: convo, meta: { title: 'T', id: 's1', workspace: '~/w', branch: null, repoUrl: null, pr: null } })
  expect(seqOf(r)).toBe(1)
  r = await a.ingest({ session: 's1', base: 1, from: 4, messages: [asst('more', tool('t2', 'Read', { file_path: '/f' }))] })
  expect(seqOf(r)).toBe(2)

  const b = new SessionStore({ root })
  expect(await b.index('s1')).toEqual(await a.index('s1'))
  expect(await b.turn('s1', 1)).toEqual(await a.turn('s1', 1))
  expect(await b.turn('s1', 2)).toEqual(await a.turn('s1', 2))
  expect((await b.turn('s1', 1))!.sealed).toBe(true)
  expect((await b.turn('s1', 2))!.sealed).toBe(false)
  expect(await b.turnText('s1', 1)).toEqual(await a.turnText('s1', 1))
  expect((await b.index('s1'))!.turns[0]!.counts).toEqual({ code: 1, diagrams: 1 })
  expect((await b.blob('s1', sha1(JSON.stringify({ command: 'ls' }, null, 2))))?.toString()).toContain('ls')
  expect((await b.blob('s1', sha1('out')))?.toString()).toBe('out')

  // the restarted store continues at the same seq: a delta applies, a repeat is a no-op
  r = await b.ingest({ session: 's1', base: 2, from: 5, messages: [asst('after restart')] })
  expect(seqOf(r)).toBe(3)
  r = await b.ingest({ session: 's1', base: 2, from: 5, messages: [asst('after restart')] })
  expect(r).toMatchObject({ status: 200, seq: 3, changed: { index: false, turns: [] } })
  // an unknown session gets a resync request, then a full push
  expect(await b.ingest({ session: 'other', base: 3, from: 3, messages: [asst('x')] })).toEqual({ status: 409, resync: true })
  expect(await b.turn('nope', 1)).toBeUndefined()
})

test('sealed files are written once: mtimes do not change across later pushes', async () => {
  const s = new SessionStore({ root })
  await s.ingest({ session: 's', base: 0, from: 0, messages: convo })
  const t1 = join(root, 's', 't', '1.1.json')
  const m1 = (await stat(t1)).mtimeMs
  const mt = (await stat(join(root, 's', 't', '1.1.text.json'))).mtimeMs
  await new Promise(r => setTimeout(r, 20))
  await s.ingest({ session: 's', base: 1, from: 4, messages: [asst('more')] })
  await s.ingest({ session: 's', base: 2, from: 5, messages: [user('third'), asst('x')] })
  await s.ingest({ session: 's', base: 3, from: 0, messages: convo }) // resync with a rewrite of the tail
  expect((await stat(t1)).mtimeMs).toBe(m1)
  expect((await stat(join(root, 's', 't', '1.1.text.json'))).mtimeMs).toBe(mt)
  expect((await readdir(join(root, 's', 't'))).filter(f => f.startsWith('2.') && f.endsWith('.json') && !f.includes('text')).length).toBe(1)
})

test('a rewritten sealed turn goes to a new rev file and the old one stays', async () => {
  const s = new SessionStore({ root })
  await s.ingest({ session: 's', base: 0, from: 0, messages: convo })
  const old = await s.turn('s', 1)
  const r = await s.ingest({ session: 's', base: 1, from: 0, messages: [user('rewritten'), asst('x'), ...convo.slice(2)] })
  expect(r).toMatchObject({ status: 200, seq: 2 })
  const now = (await s.index('s'))!.turns[0]!
  expect(now.rev).toBe(2)
  expect((await s.turn('s', 1))!.prompt).toBe('rewritten')
  expect(await s.turn('s', 1, 1)).toEqual(old) // old rev still readable
  expect(await s.turn('s', 1, 99)).toBeUndefined()
})

test('LRU: sealed turns beyond the limit are re-read from disk', async () => {
  const s = new SessionStore({ root, lru: 1 })
  const msgs: SessionMessage[] = []
  for (let i = 1; i <= 4; i++) msgs.push(user(`p${i}`), asst(`a${i}`))
  await s.ingest({ session: 's', base: 0, from: 0, messages: msgs })
  for (let n = 1; n <= 3; n++) expect((await s.turn('s', n))!.prompt).toBe(`p${n}`)
})

test('live turn text is computed on demand', async () => {
  const s = new SessionStore({ root })
  await s.ingest({ session: 's', base: 0, from: 0, messages: [user('p'), asst('hi\n```ts\nz\n```')] })
  expect((await s.turnText('s', 1))!.code).toEqual([{ item: 0, text: 'z' }])
})

test('rejects unsafe session ids', async () => {
  const s = new SessionStore({ root })
  expect((await s.ingest({ session: '../evil', base: 0, from: 0, messages: [] })).status).toBe(400)
  expect(await s.index('..')).toBeUndefined()
  expect(await s.blob('s', '../../etc/passwd')).toBeUndefined()
})

test('readEditedMarkdown serves only files in the session edited set', async () => {
  const s = new SessionStore({ root })
  const md = join(root, 'doc.md'), other = join(root, 'other.md')
  await writeFile(md, '# doc')
  await writeFile(other, '# other')
  await s.ingest({ session: 's', base: 0, from: 0, messages: [user('p'), asst('', tool('e', 'Write', { file_path: md }, 'ok')), results({ id: 'e', text: 'ok' })] })
  expect(await s.readEditedMarkdown('s', md)).toBe('# doc')
  expect(await s.readEditedMarkdown('s', other)).toBeUndefined()
  expect(await s.readEditedMarkdown('nope', md)).toBeUndefined()
})

test('snapshots: one file per distinct content, shared by consecutive edits; none for the empty file or one over 1 MB; never served as a blob', async () => {
  const s = new SessionStore({ root })
  const A = 'one\ntwo\n', B = 'one\nTWO\n', C = 'one\nTWO\nthree\n'
  const big = lines(120_000)
  const r = await s.ingest({
    session: 's1', base: 0, from: 0,
    messages: [user('p'), asst('', editCall('e1', '/w/a', A, B), editCall('e2', '/w/a', B, C), writeCall('e3', '/w/new', null, 'x\n'), editCall('e4', '/w/big', big, big.replace('line 9\n', 'nine\n')))],
  })
  expect(seqOf(r)).toBe(1)
  const files = await readdir(join(root, 's1', 'snap'))
  expect(files.sort()).toEqual([sha1(A), sha1(B), sha1(C), sha1('x\n')].sort().map(h => `${h}.gz`))
  expect(await s.snap('s1', sha1(B))).toBe(B)
  expect(await s.snap('s1', sha1(''))).toBe('') // the empty file
  expect(await s.snap('s1', sha1('never stored'))).toBeUndefined()
  expect(await s.snap('s1', '../../state')).toBeUndefined()
  expect(await s.blob('s1', sha1(B))).toBeUndefined()
  // a restarted store reads them back
  expect(await new SessionStore({ root }).snap('s1', sha1(C))).toBe(C)
})

// ---- terminal-prompt-images D5: images found after a turn was stored
const found = (mark = 1) => ({ id: String(mark).repeat(32), name: `Image #${mark}`, kind: 'image' as const, mediaType: 'image/png', size: 9, mark })
const withMarks: SessionMessage[] = [user('look [Image #1]'), asst('a'), user('and [Image #2]'), asst('b')]
const updates = [{ n: 1, key: promptKey('look [Image #1]'), list: [found(1)] }, { n: 2, key: promptKey('and [Image #2]'), list: [found(2)] }]

test('setImages: one seq bump, a new rev per changed turn, the old file untouched, and it all holds after reopening', async () => {
  const a = new SessionStore({ root })
  await a.ingest({ session: 's1', base: 0, from: 0, messages: withMarks })
  const old = join(root, 's1', 't', '1.1.json')
  const before = await readFile(old)
  expect(await a.setImages('s1', updates)).toEqual({ seq: 2, turns: [1, 2] })

  for (const s of [a, new SessionStore({ root })]) {
    expect((await readFile(old)).equals(before)).toBe(true)
    const idx = (await s.index('s1'))!
    expect(idx.seq).toBe(2)
    expect(idx.turns.map(t => [t.rev, t.sealed, t.attachments, t.prompt])).toEqual([[2, true, 1, 'look [Image #1]'], [2, false, 1, 'and [Image #2]']])
    expect((await s.turn('s1', 1))!.attachments).toEqual([found(1)])
    expect((await s.turn('s1', 1, 1))!.attachments).toBeUndefined()
    expect(await s.turn('s1', 2)).toMatchObject({ rev: 2, attachments: [found(2)] })
    expect(await s.turnText('s1', 1)).toBeDefined()
    expect((await s.records('s1')).map(r => r.images)).toEqual([true, true])
  }
  expect(await a.setImages('s1', updates)).toBeUndefined() // once a record has images, never again
})

test('setImages skips a turn whose prompt changed, and one that is gone', async () => {
  const s = new SessionStore({ root })
  await s.ingest({ session: 's1', base: 0, from: 0, messages: withMarks })
  expect(await s.setImages('s1', [{ ...updates[0]!, key: promptKey('something else') }, { ...updates[1]!, n: 9 }])).toBeUndefined()
  expect((await s.index('s1'))!.seq).toBe(1)
  expect(await s.setImages('nope', updates)).toBeUndefined()
})

test('the mod\'s next push is accepted after setImages, also after a restart and on a state without pushSeq', async () => {
  const a = new SessionStore({ root })
  await a.ingest({ session: 's1', base: 0, from: 0, messages: withMarks })
  // as stored before this feature
  const file = join(root, 's1', 'state.json')
  const { pushSeq: _, ...old } = JSON.parse(await readFile(file, 'utf8'))
  await writeFile(file, JSON.stringify(old))
  const b = new SessionStore({ root })
  await b.setImages('s1', updates)
  const c = new SessionStore({ root }) // and restarted again before the mod's next push, which has news and the old base
  expect(await c.ingest({ session: 's1', base: 1, from: 4, messages: [asst('more')] })).toMatchObject({ status: 200, seq: 3 })
  expect((await c.turn('s1', 2))!.attachments).toEqual([found(2)])
})

test('a duplicate after setImages answers the current seq, which stays the accepted base over a restart', async () => {
  const a = new SessionStore({ root })
  await a.ingest({ session: 's1', base: 0, from: 0, messages: withMarks })
  await a.setImages('s1', updates)
  expect(await a.ingest({ session: 's1', base: 1, from: 4, messages: [] })).toMatchObject({ status: 200, seq: 2 })
  const b = new SessionStore({ root })
  expect(await b.ingest({ session: 's1', base: 1, from: 4, messages: [asst('stale')] })).toEqual({ status: 409, resync: true })
  expect(await b.ingest({ session: 's1', base: 2, from: 4, messages: [asst('more')] })).toMatchObject({ status: 200, seq: 3 })
})

test('a reported transcript path is kept only when it is the session\'s own file, also by a push that changes nothing else', async () => {
  const s = new SessionStore({ root })
  const good = join(root, 's1.jsonl'), bad = join(root, 'other.jsonl')
  await writeFile(good, ''); await writeFile(bad, '')
  await s.ingest({ session: 's1', base: 0, from: 0, messages: withMarks, transcript: bad })
  expect(await s.transcriptOf('s1')).toBeUndefined()
  await s.ingest({ session: 's1', base: 1, from: 4, messages: [], transcript: good })
  expect(await new SessionStore({ root }).transcriptOf('s1')).toBe(good)
  expect(JSON.stringify(await s.index('s1'))).not.toContain('jsonl')
})
