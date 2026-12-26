// Storing found images as attachments (terminal-prompt-images D7).
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Attachments, LIMITS } from './attachments.ts'
import * as fx from './attachment-fixtures.ts'
import { storeImages } from './image-lookup.ts'
import { promptKey } from './ingest.ts'
import { SessionStore } from './store.ts'
import { asst, user } from './test-fixtures.ts'
import { jsonl, pasted } from './transcript-fixtures.ts'
import { readPrompts } from './transcript-images.ts'

let dir: string, store: SessionStore, file: string, now: number, logged: string[]
const log = (l: string) => logged.push(l)

beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdpi')
  store = new SessionStore({ root: path.join(dir, 's') })
  await store.ingest({ session: 's1', base: 0, from: 0, messages: [user('x'), asst('y')] })
  file = path.join(dir, 's1.jsonl')
  now = 1_000_000
  logged = []
})
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

async function images(bytes: Buffer[], ids: number[]) {
  fs.writeFileSync(file, jsonl([pasted('p', bytes, ids)]))
  return (await readPrompts(file))[0]!.images
}
const stored = () => fs.readdirSync(path.join(store.dir('s1'), 'attachments')).filter(f => f !== 'manifest.json')

describe('storeImages', () => {
  it('the same bytes under two numbers are stored once and listed twice, named by number', async () => {
    const a = new Attachments(store, { now: () => now })
    const list = await storeImages(a, 's1', file, await images([fx.png(), fx.png()], [1, 2]), log)
    expect(list.map(x => [x.name, x.mark, x.mediaType, x.size])).toEqual([['Image #1', 1, 'image/png', fx.png().length], ['Image #2', 2, 'image/png', fx.png().length]])
    expect(list[0]!.id).toBe(list[1]!.id)
    expect(stored()).toHaveLength(1)
  })

  it('an image without a number is named Image; bytes that are not an image are left out', async () => {
    const a = new Attachments(store, { now: () => now })
    const refs = await images([fx.png(), fx.pdf(), fx.machO()], [1, 2, 3])
    const list = await storeImages(a, 's1', file, [{ ...refs[0]!, mark: undefined }, refs[1]!, refs[2]!], log)
    expect(list).toEqual([{ id: list[0]!.id, name: 'Image', kind: 'image', mediaType: 'image/png', size: fx.png().length }])
    expect(stored()).toHaveLength(1)
    expect(logged).toEqual(['terminal-images session=s1: image left out: not an image', 'terminal-images session=s1: image left out: not an image'])
  })

  it('a full session leaves the image out and logs why', async () => {
    const a = new Attachments(store, { limits: { session: fx.png().length } })
    const list = await storeImages(a, 's1', file, await images([fx.png(), fx.png(30, 30)], [1, 2]), log)
    expect(list.map(x => x.mark)).toEqual([1])
    expect(logged).toEqual(['terminal-images session=s1: image left out: session_quota'])
  })

  it('counts as sent: kept past the unsent day, swept after 30 days while the turn still names it', async () => {
    const a = new Attachments(store, { now: () => now })
    const list = await storeImages(a, 's1', file, await images([fx.png()], [1]), log)
    await store.setImages('s1', [{ n: 1, key: promptKey('x'), list }])
    now += LIMITS.sentMs - 1000
    await a.sweep()
    expect(await a.get('s1', list[0]!.id)).toBeDefined()
    now += 2000
    await a.sweep()
    expect(await a.get('s1', list[0]!.id)).toBeUndefined()
    expect((await store.turn('s1', 1))!.attachments).toEqual(list)
  })
})
