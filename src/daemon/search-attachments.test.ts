// Search matches a turn's typed text and attachment names, never the block's paths (prompt-attachments 3.4).
import { afterEach, beforeEach, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { SessionStore } from './store.ts'
import { search, KINDS } from './search.ts'
import { compose } from '../shared/attachment-block.ts'
import { asst, user } from './test-fixtures.ts'

let dir: string, store: SessionStore
beforeEach(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-srch-'))
  store = new SessionStore({ root: path.join(dir, 'sessions') })
  const id = 'c'.repeat(32)
  const att = { id, name: 'wiring-closeup.png', kind: 'image' as const, mediaType: 'image/png', size: 100, path: `${store.root}/s1/attachments/${id}.png` }
  await store.ingest({ session: 's1', base: 0, from: 0, messages: [user(compose('is this safe?', [att])), asst('looks fine')] })
})
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

it('finds the turn by an attachment\'s name, and by its typed text', async () => {
  expect(await search(store, 's1', 'wiring-closeup', KINDS)).toMatchObject({ total: 1, hits: [{ turn: 1, kinds: { prompts: 1 } }] })
  expect(await search(store, 's1', 'is this safe', ['prompts'])).toMatchObject({ total: 1 })
  expect(await search(store, 's1', 'WIRING', ['prompts'])).toMatchObject({ total: 1 })
})

it('does not match the block\'s markup, instruction or the sessions path', async () => {
  for (const q of ['mdp-attachments', 'Read tool', 'attachments/', store.root, 'sessions', 'bytes']) {
    expect((await search(store, 's1', q, KINDS))?.total, q).toBe(0)
  }
})
