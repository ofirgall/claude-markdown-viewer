// Reading the transcript, matching its rows to turns and finding the file (terminal-prompt-images D2, D3, D4).
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { png } from './attachment-fixtures.ts'
import { isTranscript, locateTranscript, matchRows, readImage, readPrompts, type PromptRow } from './transcript-images.ts'
import { companion, image, jsonl, meta, pasted, reply, text, userRow } from './transcript-fixtures.ts'

let dir: string
beforeEach(() => { dir = fs.mkdtempSync('/tmp/mdpt') })
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

const write = (content: string, name = 's1.jsonl') => { const f = path.join(dir, name); fs.writeFileSync(f, content); return f }
const rowsOf = (...rows: object[]) => readPrompts(write(jsonl(rows)))
const marks = (r: PromptRow) => r.images.map(i => i.mark)

describe('readPrompts', () => {
  it('a typed prompt: images in block order with their paste ids, and their bytes read back', async () => {
    const file = write(jsonl([meta(), pasted('a [Image #1] b [Image #2] é', [png(2, 2), png(3, 3)], [1, 2]), reply()]))
    const [r, ...rest] = await readPrompts(file)
    expect(rest).toEqual([])
    expect(r).toMatchObject({ text: 'a [Image #1] b [Image #2] é', settled: true })
    expect(marks(r!)).toEqual([1, 2])
    expect(await readImage(file, r!.images[0]!)).toEqual(png(2, 2))
    expect(await readImage(file, r!.images[1]!)).toEqual(png(3, 3))
  })

  it('numbers need not start at one', async () => {
    const [r] = await rowsOf(pasted('[Image #3] and [Image #4]', [png(), png(5, 5)], [3, 4]))
    expect(marks(r!)).toEqual([3, 4])
  })

  it('a slash command: the images of its companion row, numbered from the markers', async () => {
    const [r] = await rowsOf(
      userRow('<command-name>/review</command-name>\n<command-args>[Image #5]</command-args>'),
      companion([png()]), meta(), reply(),
    )
    expect(r).toMatchObject({ text: '/review\n[Image #5]', settled: true })
    expect(marks(r!)).toEqual([5])
  })

  it('a marker typed as text has no image; a source note adds none', async () => {
    const rows = await rowsOf(userRow([text('see [Image #1]')]), userRow([text('[Image: source: /tmp/x.png]')], { isMeta: true }), reply())
    expect(rows).toEqual([{ text: 'see [Image #1]', images: [], settled: true }])
  })

  it('more markers than images: no image gets a number', async () => {
    const [r] = await rowsOf(userRow('[Image #1] quoted, [Image #2] real'), companion([png()]))
    expect(marks(r!)).toEqual([undefined])
  })

  it('paste ids of another length than the images are not used', async () => {
    const [r] = await rowsOf(pasted('x [Image #7]', [png()], [1, 2]))
    expect(marks(r!)).toEqual([7])
  })

  it('a prompt is unsettled until something but metadata follows', async () => {
    const [open] = await rowsOf(userRow('[Image #1]'), meta(), userRow([text('note')], { isMeta: true }))
    expect(open!.settled).toBe(false)
    const [next] = await rowsOf(userRow('[Image #1]'), userRow('and more', { promptId: 'p2' }))
    expect(next!.settled).toBe(true)
  })

  it('images of tool results, later meta rows, sidechains and other prompt ids are not the prompt\'s', async () => {
    const rows = await rowsOf(
      userRow('look [Image #1]'),
      companion([png()], { promptId: 'other' }),
      companion([png()], { sourceToolUseID: 't1' }),
      userRow('a subagent\'s', { isSidechain: true }),
      reply(),
      userRow([{ type: 'tool_result', tool_use_id: 't1', content: [image()] }]),
      companion([png()]),
    )
    expect(rows).toEqual([{ text: 'look [Image #1]', images: [], settled: true }])
  })

  it('several text blocks: both joins are offered', async () => {
    const [r] = await rowsOf(userRow([text('a'), text('b')]))
    expect(r).toMatchObject({ text: 'a\nb', alt: 'ab' })
  })

  it('a broken line, a row of another shape and a half-written last line are skipped', async () => {
    const file = write(`{"type":"user" broken\n{"type":"user","message":7}\n${jsonl([pasted('ok [Image #1]', [png()], [1])])}{"type":"user","message":{"content":"half`)
    expect((await readPrompts(file)).map(r => [r.text, r.images.length])).toEqual([['ok [Image #1]', 1]])
  })

  it('a missing file gives no rows and one log line without the path', async () => {
    const logged: string[] = []
    expect(await readPrompts(path.join(dir, 'gone.jsonl'), l => logged.push(l))).toEqual([])
    expect(logged).toEqual(['transcript read failed: ENOENT'])
  })

  it('a row longer than a read chunk', async () => {
    const big = Buffer.alloc(300_000, 7)
    const file = write(jsonl([userRow('first'), pasted('[Image #1]', [big], [1]), userRow('last')]))
    const rows = await readPrompts(file)
    expect(rows.map(r => r.text)).toEqual(['first', '[Image #1]', 'last'])
    expect(await readImage(file, rows[1]!.images[0]!)).toEqual(big)
  })
})

describe('matchRows', () => {
  const row = (t: string, id: number): PromptRow => ({ text: t, images: [{ at: id, len: 1, block: 0 }], settled: true })
  const ids = (m: Map<number, PromptRow>) => [...m].map(([n, r]) => [n, r.images[0]!.at])

  it('one match', () => {
    expect(ids(matchRows([{ n: 1, prompt: 'a' }, { n: 2, prompt: 'b' }], [row('b', 7)]))).toEqual([[2, 7]])
  })
  it('equal texts are paired from the end', () => {
    expect(ids(matchRows([{ n: 1, prompt: 'a' }, { n: 3, prompt: 'a' }], [row('a', 1), row('a', 2), row('a', 3)]))).toEqual([[1, 2], [3, 3]])
  })
  it('a compacted session with fewer turns than rows', () => {
    expect(ids(matchRows([{ n: 1, prompt: '' }, { n: 2, prompt: 'c' }], [row('a', 1), row('b', 2), row('c', 3)]))).toEqual([[2, 3]])
  })
  it('fewer rows than turns of a text: the newest is not written yet, so none is paired', () => {
    expect(matchRows([{ n: 1, prompt: 'a' }, { n: 2, prompt: 'a' }], [row('a', 1)]).size).toBe(0)
  })
  it('prompts that differ only after 400 characters', () => {
    const long = 'x'.repeat(500)
    expect(ids(matchRows([{ n: 1, prompt: `${long}1` }, { n: 2, prompt: `${long}2` }], [row(`${long}2`, 2), row(`${long}1`, 1)]))).toEqual([[1, 1], [2, 2]])
  })
})

describe('the transcript path', () => {
  it('accepts the session\'s own file only', async () => {
    const own = write('{}\n')
    const other = write('{}\n', 's2.jsonl')
    expect(await isTranscript(own, 's1')).toBe(true)
    expect(await isTranscript(path.relative(process.cwd(), own), 's1')).toBe(false)
    expect(await isTranscript(other, 's1')).toBe(false)
    expect(await isTranscript(path.join(dir, 'gone', 's1.jsonl'), 's1')).toBe(false)
    fs.mkdirSync(path.join(dir, 'link'))
    fs.symlinkSync(other, path.join(dir, 'link', 's1.jsonl')) // the right name, another file
    expect(await isTranscript(path.join(dir, 'link', 's1.jsonl'), 's1')).toBe(false)
    fs.symlinkSync(own, path.join(dir, 'alias.jsonl')) // another name, the right file
    expect(await isTranscript(path.join(dir, 'alias.jsonl'), 's1')).toBe(false)
    fs.mkdirSync(path.join(dir, 'd', 's1.jsonl'), { recursive: true })
    expect(await isTranscript(path.join(dir, 'd', 's1.jsonl'), 's1')).toBe(false)
  })

  it('a session without a reported path, or with a refused one, is found under the projects root', async () => {
    const root = path.join(dir, 'projects')
    fs.mkdirSync(path.join(root, '-a'), { recursive: true })
    fs.mkdirSync(path.join(root, '-b'))
    const file = write('{}\n', 'projects/-b/s1.jsonl')
    expect(await locateTranscript('s1', undefined, root)).toBe(file)
    expect(await locateTranscript('s1', '/etc/hosts', root)).toBe(file)
    expect(await locateTranscript('nope', undefined, root)).toBeUndefined()
    expect(await locateTranscript('s1', undefined, undefined)).toBeUndefined() // no root: no search
  })
})
