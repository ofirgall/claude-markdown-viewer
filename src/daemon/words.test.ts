// The word catalogue (composer-sources D3): what counts as an identifier, what is a source, order, the cap and the live turn.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { SessionStore } from './store.ts'
import { WORDS_MAX, WordCatalog, wordsOf } from './words.ts'
import { asst, tool, user } from './test-fixtures.ts'
import type { SessionMessage } from '../shared/messages.ts'

const of = (reply: string, prompt = '') => wordsOf({ prompt, items: [{ kind: 'text', md: reply }] })

describe('wordsOf', () => {
  it('takes inner capitals, digits beside letters, _, $, and inner . and /', () => {
    expect(of('queryIndex PathCache sha256 my_name $HOME text.ts src/daemon')).toEqual(['queryIndex', 'PathCache', 'sha256', 'my_name', '$HOME', 'text.ts', 'src/daemon'])
    expect(of('Ordinary words, Store and 2026, 1.2.3 or $1.50 are not')).toEqual([])
  })

  it('takes a hyphenated word only from code', () => {
    expect(of('The follow-up change renames `paths-routes.ts` and `agents-bridge`')).toEqual(['paths-routes.ts', 'agents-bridge'])
    expect(of('', 'a follow-up in agents-bridge')).toEqual([])
    expect(of('```sh\nrun agents-bridge\n```')).toEqual(['agents-bridge'])
    expect(of('', 'see ``a `quoted-name` here``')).toEqual(['quoted-name'])
    expect(of('~~~\nin-a-fence\n~~~')).toEqual(['in-a-fence'])
    expect(of('an unmatched ` then follow-up\n\nand `second-one`')).toEqual(['second-one'])
    expect(of('paths-routes.ts')).toEqual(['paths-routes.ts'])
  })

  it('trims what surrounds and trails a word', () => {
    expect(of('(see ./src/a.ts.) "queryIndex", _emphasisHere_ __alsoThis__ sessionId... `__init__`')).toEqual(['src/a.ts', 'queryIndex', 'emphasisHere', 'alsoThis', 'sessionId', '__init__'])
    expect(of('e.g. this, i.e. that.')).toEqual([])
  })

  it('leaves out hashes and UUIDs', () => {
    expect(of('commit `de22938`, da39a3ee5e6b4b0d3255bfef95601890afd80709, 0xdeadbeef1 and c1a4aae4-a447-4d8e-9b64-da573ac921fa `c1a4aae4-a447-4d8e-9b64-da573ac921fa`')).toEqual([])
  })

  it('keeps 4 to 80 characters', () => {
    const at = (n: number) => `a_${'b'.repeat(n - 2)}`
    expect(of(`${at(3)} ${at(4)} ${at(80)} ${at(81)}`)).toEqual([at(4), at(80)])
  })

  it('takes non-Latin letters', () => {
    expect(of('שלום_עולם переменнаяИмя données.json')).toEqual(['שלום_עולם', 'переменнаяИмя', 'données.json'])
  })

  it('lists each word once, the prompt first, with attachment names', () => {
    expect(wordsOf({ prompt: 'fix queryIndex', items: [{ kind: 'text', md: 'queryIndex and `queryIndex`' }], attachments: [{ id: 'x', name: 'shot_1.png', kind: 'image', mediaType: 'image/png', size: 1 }] }))
      .toEqual(['queryIndex', 'shot_1.png'])
  })

  it('leaves out a subagent\'s text that reaches a prompt', () => {
    expect(of('', '<teammate-message teammate_id="a">teamSecret</teammate-message> <task-notification><result>resultSecret</result></task-notification> myOwnWord')).toEqual(['myOwnWord'])
    expect(wordsOf({ prompt: 'Background agent "descSecret" finished', items: [], notice: { agent: 'a', status: 'completed', text: 'textSecret' } })).toEqual([])
  })

  it('leaves out what a `!` command printed, not the command itself', () => {
    expect(of('', '<bash-input>run my_script.sh</bash-input>')).toEqual(['my_script.sh'])
    expect(of('', '<bash-stdout>API_KEY=outSecret</bash-stdout><bash-stderr>errSecret</bash-stderr>')).toEqual([])
  })

  it('stays fast on large hostile text', () => {
    const t0 = performance.now()
    for (const s of ['.'.repeat(1_000_000) + 'x', '_'.repeat(1_000_000), 'a`'.repeat(300_000), '<task-notification>'.repeat(50_000), '['.repeat(1_000_000), ' \n'.repeat(500_000)]) of(s, s)
    expect(performance.now() - t0).toBeLessThan(5_000)
  })
})

describe('WordCatalog', () => {
  let dir: string, store: SessionStore, words: WordCatalog
  let base = 0, from = 0
  beforeEach(() => {
    base = 0; from = 0
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-words'))
    store = new SessionStore({ root: dir })
    words = new WordCatalog(store)
  })
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

  const push = async (msgs: SessionMessage[], ended?: boolean) => {
    const r = await store.ingest({ session: 's1', base, from, messages: msgs, ...(ended ? { ended } : {}) })
    base = (r as { seq: number }).seq; from += msgs.length
  }
  const list = async () => (await words.get('s1'))!.words
  const many = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}_${i}`).join(' ')

  it('answers undefined for an unknown session', async () => {
    expect(await words.get('nope')).toBeUndefined()
  })

  it('lists newer turns first, with edited files by their base name', async () => {
    await push([
      user('olderWord'), asst('ok', tool('e1', 'Edit', { file_path: '/w/src/older-file.ts' }, 'ok'), tool('e2', 'Write', { file_path: '/w/Makefile' }, 'ok')),
      user('newerWord'), asst('ok', tool('e3', 'Edit', { file_path: '/w/newer.ts' }, 'ok')),
    ])
    expect(await list()).toEqual(['newer.ts', 'newerWord', 'older-file.ts', 'Makefile', 'olderWord'])
  })

  it('takes nothing from tool input or output, or from subagents', async () => {
    await push([
      user('go'),
      asst('replyWord',
        tool('b1', 'Bash', { command: 'echo inputSecret' }, 'AWS_SESSION_TOKEN=outputSecret'),
        { ...tool('a1', 'Agent', { description: 'descSecret', prompt: 'promptSecret' }, 'agentResult_secret'), agentId: 'a1b2c3' }),
    ])
    const r = await store.ingestAgent({ session: 's1', agent: 'a1b2c3', base: 0, from: 0, messages: [user('subPrompt_secret'), asst('subReply_secret')], info: { call: 'a1', type: 'general-purpose', description: 'descSecret', kind: 'subagent', status: 'completed' } } as never)
    expect(r.result.status).toBe(200)
    await push([user('<task-notification>\n<task-id>a1b2c3</task-id>\n<status>completed</status>\n<result>noticeResult_secret</result>\n</task-notification>'), asst('afterWord')], true)
    expect((await store.turn('s1', 2))!.notice).toBeDefined()
    expect(await list()).toEqual(['afterWord', 'replyWord'])
  })

  it('takes nothing from what a local slash command printed', async () => {
    await push([user('<local-command-stdout>printed_secret</local-command-stdout>'), asst('replyWord')], true)
    expect((await store.turn('s1', 1))!.prompt).toBe('printed_secret')
    expect(await list()).toEqual(['replyWord'])
  })

  it('follows the live turn, and keeps its rev while no word is new', async () => {
    await push([user('go'), asst('firstWord')])
    const a = (await words.get('s1'))!
    await push([asst('firstWord again')])
    expect((await words.get('s1'))!.rev).toBe(a.rev)
    await push([asst('createWordCatalog')])
    const b = (await words.get('s1'))!
    expect(b.words).toContain('createWordCatalog')
    expect(b.rev).not.toBe(a.rev)
  })

  it('reads a sealed turn once', async () => {
    await push([user('oneWord'), asst('ok'), user('twoWord'), asst('ok')], true)
    const peek = vi.spyOn(store, 'peekTurn')
    await list(); await list()
    expect(peek).toHaveBeenCalledTimes(2)
  })

  it('evicts sealed turns past its bound and still answers the same', async () => {
    words = new WordCatalog(store, { held: 2 })
    await push([user('oneWord'), asst('ok'), user('twoWord'), asst('ok')], true)
    expect(await list()).toEqual(['twoWord', 'oneWord'])
    expect(await list()).toEqual(['twoWord', 'oneWord'])
  })

  it('holds at most 5,000, keeps the newest turn and does not read older turns', async () => {
    await push([user('oldestWord'), asst('ok'), user(many('mid', WORDS_MAX)), asst('ok'), user('newestWord'), asst('ok')], true)
    const peek = vi.spyOn(store, 'peekTurn')
    const got = await list()
    expect(got).toHaveLength(WORDS_MAX)
    expect(got[0]).toBe('newestWord')
    expect(got).not.toContain('oldestWord')
    expect(peek.mock.calls.map(c => c[1])).toEqual([3, 2])
  })

  it('counts edited files within the cap', async () => {
    await push([user('go'), asst(many('w', WORDS_MAX + 10), tool('e1', 'Edit', { file_path: '/w/edited.ts' }, 'ok'))])
    const got = await list()
    expect(got).toHaveLength(WORDS_MAX)
    expect(got[0]).toBe('edited.ts')
  })
})
