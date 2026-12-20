import { describe, expect, test } from 'vitest'
import { buildTurn, clean, oneLine, sha1, splitTurns, toolLabel } from './turns'
import { asst, results, tool, user } from './test-fixtures'
import { editCall } from './changes-fixtures'
import { compose } from '../shared/attachment-block.ts'
import { applyIngest, buildIndex, newState } from './ingest.ts'
import type { SessionMessage } from '../shared/messages.ts'

describe('clean', () => {
  test('strips system reminders and command wrappers', () => {
    expect(clean('hi <system-reminder>secret\nmore</system-reminder> there')).toBe('hi  there')
    expect(clean('<command-name>/mdp</command-name><command-args>--browser</command-args>')).toBe('/mdp--browser')
    expect(clean('<system-reminder>only</system-reminder>')).toBe('')
    expect(clean('<local-command-stdout>out</local-command-stdout>')).toBe('out')
  })
  test("removes Claude Code's framing of a plugin-submitted prompt (Claude Code 2.1.353), keeping other prompts as they are", () => {
    expect(clean(framed('Test from phone'))).toBe('Test from phone')
    expect(clean(framed('line one\n\nline two'))).toBe('line one\n\nline two')
    expect(clean('The markdown-preview plugin sent a message: a user typed this sentence')).toBe('The markdown-preview plugin sent a message: a user typed this sentence')
  })
})

/** How Claude Code 2.1.353 records a prompt the markdown-preview plugin submitted */
const framed = (text: string) => `The markdown-preview plugin sent a message:\n${text}\n\nThis is how Claude Code surfaces a prompt a plugin submits between turns — it starts this turn in the user's place. Address the message above.`

describe('oneLine / toolLabel', () => {
  test('oneLine collapses whitespace and cuts with an ellipsis', () => {
    expect(oneLine('a \n  b')).toBe('a b')
    expect(oneLine('x'.repeat(100), 10)).toBe('xxxxxxxxx…')
  })
  test('toolLabel picks the first known field', () => {
    expect(toolLabel('Bash', { command: 'ls -la' })).toBe('Bash — ls -la')
    expect(toolLabel('Read', { file_path: '/a/b' })).toBe('Read — /a/b')
    expect(toolLabel('Grep', { pattern: 'foo', file_path: '/x' })).toBe('Grep — /x')
    expect(toolLabel('Weird', { n: 1 })).toBe('Weird')
    expect(toolLabel('Bash', { command: 'x'.repeat(200) }).length).toBe('Bash — '.length + 80)
  })
})

describe('splitTurns', () => {
  test('splits on user messages with text; tool-result-only messages do not start a turn', () => {
    const msgs = [
      user('one'), asst('a', tool('t1', 'Bash', { command: 'ls' })), results({ id: 't1', text: 'ok' }),
      user('<system-reminder>x</system-reminder>'), asst('b'),
      user('two'), asst('c'),
    ]
    const g = splitTurns(msgs)
    expect(g.map(x => [x.start, x.messages.length])).toEqual([[0, 5], [5, 2]])
  })
  test('messages before the first prompt form a turn with an empty prompt', () => {
    const g = splitTurns([asst('early'), user('hi')], 10)
    expect(g.map(x => x.start)).toEqual([10, 11])
    expect(buildTurn(1, g[0]!.messages).turn.prompt).toBe('')
  })
})

describe('buildTurn', () => {
  test('text, merged tool runs, labels, content-addressed blobs', () => {
    const input = { command: 'ls' }
    const { turn, blobs } = buildTurn(1, [
      user('do it <system-reminder>x</system-reminder>'),
      asst('# H\nlooking', tool('t1', 'Bash', input, 'file.txt')),
      asst('', tool('t2', 'Read', { file_path: '/a' }, 'body')),
      asst('done'),
    ])
    expect(turn.prompt).toBe('do it')
    expect(turn.items.map(i => i.kind)).toEqual(['text', 'tools', 'text'])
    const calls = (turn.items[1] as { calls: { id: string }[] }).calls
    expect(calls.map(c => c.id)).toEqual(['t1', 't2'])
    const c = (turn.items[1] as { calls: any[] }).calls[0]
    expect(c).toMatchObject({ name: 'Bash', label: 'Bash — ls', status: 'done', outBytes: 8 })
    expect(c.inRef).toBe(sha1(JSON.stringify(input, null, 2)))
    expect(c.outRef).toBe(sha1('file.txt'))
    expect(blobs.get(c.inRef)).toBe(JSON.stringify(input, null, 2))
    expect(blobs.get(c.outRef)).toBe('file.txt')
    expect((turn.items[0] as { md: string }).md).toBe('# H\nlooking') // heading kept raw
  })

  test('text between tool uses splits runs', () => {
    const { turn } = buildTurn(1, [user('p'), asst('', tool('a', 'Bash', {}, 'x')), asst('mid'), asst('', tool('b', 'Bash', {}, 'y'))])
    expect(turn.items.map(i => i.kind)).toEqual(['tools', 'text', 'tools'])
  })

  test('running vs done vs failed; failed flag on the turn', () => {
    const running = buildTurn(1, [user('p'), asst('', tool('a', 'Bash', { command: 'sleep' }))])
    expect((running.turn.items[0] as any).calls[0]).toMatchObject({ status: 'running' })
    expect((running.turn.items[0] as any).calls[0].outRef).toBeUndefined()
    expect(running.turn.failed).toBe(false)

    const done = buildTurn(1, [user('p'), asst('', { tool_use_id: 'a', tool: 'X', input: {}, result: { ok: 1 } })])
    const call = (done.turn.items[0] as any).calls[0]
    expect(call.status).toBe('done')
    expect(done.blobs.get(call.outRef)).toBe(JSON.stringify({ ok: 1 }, null, 2))

    const failed = buildTurn(1, [user('p'), asst('', tool('a', 'Bash', {}, 'boom', true), tool('b', 'Bash', {}, 'ok'))])
    expect(failed.turn.failed).toBe(true)
  })

  test('tool-result-only user messages attach results to their calls', () => {
    const msgs = [
      user('p'), asst('', tool('a', 'Bash', {}), tool('b', 'Bash', {})),
      results({ id: 'a', text: 'fine' }, { id: 'b', text: 'bad', isError: true }),
    ]
    const { turn, blobs } = buildTurn(1, msgs)
    const [a, b] = (turn.items[0] as any).calls
    expect(a.status).toBe('done')
    expect(blobs.get(a.outRef)).toBe('fine')
    expect(b.status).toBe('failed')
    expect(turn.failed).toBe(true)
  })

  test('hash tracks content', () => {
    const a = buildTurn(1, [user('p'), asst('x')])
    const b = buildTurn(2, [user('p'), asst('x')])
    const c = buildTurn(1, [user('p'), asst('y')])
    expect(a.hash).toBe(b.hash)
    expect(a.hash).not.toBe(c.hash)
  })
})

describe('attachment blocks in prompts (prompt-attachments D9)', () => {
  const ROOT = '/data/sessions', SID = 's1'
  const scope = { sessionsRoot: ROOT, sid: SID }
  const a = 'a'.repeat(32), b = 'b'.repeat(32)
  const shot = { id: a, name: 'wiring.png', kind: 'image' as const, mediaType: 'image/png', size: 2048, path: `${ROOT}/${SID}/attachments/${a}.png` }
  const logf = { id: b, name: 'server.log', kind: 'text' as const, mediaType: 'text/plain', size: 90, path: `${ROOT}/${SID}/attachments/${b}.txt` }

  test('a prompt with a screenshot: the block leaves the prompt and the turn lists the attachment', () => {
    const { turn } = buildTurn(1, [user(compose('what is wrong here?', [shot, logf])), asst('looks loose')], scope)
    expect(turn.prompt).toBe('what is wrong here?')
    expect(turn.attachments).toEqual([
      { id: a, name: 'wiring.png', kind: 'image', mediaType: 'image/png', size: 2048 },
      { id: b, name: 'server.log', kind: 'text', mediaType: 'text/plain', size: 90 },
    ])
  })

  test('a prompt sent from the page or phone: the framing and the block leave the prompt and the turn lists the attachments', () => {
    const { turn } = buildTurn(1, [user(framed(compose('what is wrong here?', [shot, logf]))), asst('looks loose')], scope)
    expect(turn.prompt).toBe('what is wrong here?')
    expect(turn.attachments?.map(x => x.id)).toEqual([a, b])
  })

  test('a look-alike block (a path outside the session) is kept as text, with no attachments', () => {
    const text = compose('see', [{ ...shot, path: `${ROOT}/other/attachments/${a}.png` }])
    const { turn } = buildTurn(1, [user(text)], scope)
    expect(turn.prompt).toBe(text)
    expect(turn.attachments).toBeUndefined()
    expect('attachments' in turn).toBe(false)
  })

  test('without a scope the block is left alone', () => {
    const text = compose('see', [shot])
    expect(buildTurn(1, [user(text)]).turn.prompt).toBe(text)
  })

  test('a Read of an attachment is named by the attachment, not its storage path (U13)', () => {
    const { turn } = buildTurn(1, [
      user(compose('look', [shot])),
      asst('reading', tool('r1', 'Read', { file_path: shot.path }, 'img'), tool('r2', 'Read', { file_path: '/elsewhere/x.png' }, 'x'),
        tool('r3', 'Read', { file_path: `${ROOT}/other/attachments/${a}.png` }, 'x')),
    ], scope)
    const calls = (turn.items.find(i => i.kind === 'tools') as Extract<typeof turn.items[number], { kind: 'tools' }>).calls
    expect(calls[0]).toMatchObject({ attachment: a, label: 'Read — wiring.png' })
    expect(calls[1]!.attachment).toBeUndefined()
    expect(calls[2]!.attachment).toBeUndefined()
    expect(calls[2]!.label).toContain('/other/')
  })

  test('the hash is unchanged for prompts without attachments, and differs with them', () => {
    const msgs = [user('plain prompt'), asst('reply')]
    expect(buildTurn(1, msgs, scope).hash).toBe(buildTurn(1, msgs).hash)
    expect(buildTurn(1, msgs).hash).toBe(sha1(JSON.stringify(['plain prompt', buildTurn(1, msgs).turn.items])))
    const withA = buildTurn(1, [user(compose('plain prompt', [shot])), asst('reply')], scope)
    expect(withA.hash).not.toBe(buildTurn(1, msgs).hash)
  })

  describe('through ingest: the index', () => {
    const push = (messages: SessionMessage[]) => {
      const s = newState(SID)
      const r = applyIngest(s, { session: SID, base: 0, from: 0, messages }, ROOT)
      expect(r.result.status).toBe(200)
      return buildIndex(s).turns
    }
    test('count, and the typed text as the one-line prompt', () => {
      const [t] = push([user(compose('what is wrong here?', [shot, logf])), asst('x')])
      expect(t).toMatchObject({ prompt: 'what is wrong here?', attachments: 2 })
    })
    test('an attachment-only prompt is labelled by the names', () => {
      expect(push([user(compose('', [shot])), asst('x')])[0]).toMatchObject({ prompt: 'wiring.png', attachments: 1 })
      expect(push([user(compose('', [shot, logf])), asst('x')])[0]).toMatchObject({ prompt: 'wiring.png + 1 more', attachments: 2 })
    })
    test('a prompt without attachments has no count', () => {
      expect('attachments' in push([user('hi'), asst('x')])[0]!).toBe(false)
    })
    test('without the attachment scope nothing is stripped (the default store passes it)', () => {
      const s = newState(SID)
      applyIngest(s, { session: SID, base: 0, from: 0, messages: [user(compose('hi', [shot]))] })
      expect(buildIndex(s).turns[0]!.prompt).toContain('mdp-attachments')
    })
  })
})

describe('edit calls carry their change (change-review D2)', () => {
  const a = 'one\ntwo\nthree\n'
  const msgs = (): SessionMessage[] => [
    user('edit'),
    asst('on it', editCall('e1', '/w/a.ts', a, 'one\nTWO\nthree\n'), editCall('e2', '/w/b.ts', 'x\n', 'x\ny\n')),
    asst('', { ...tool('e3', 'Edit', { file_path: '/w/c.ts', old_string: 'q', new_string: 'r' }, 'String to replace not found', true) }),
  ]

  test('a done call has a ref and counts and the turn resource holds no hunk; a failed call has none', () => {
    const b = buildTurn(1, msgs())
    const calls = b.turn.items.flatMap(i => (i.kind === 'tools' ? i.calls : []))
    expect(calls.map(c => c.change && { add: c.change.add, del: c.change.del })).toEqual([{ add: 1, del: 1 }, { add: 1, del: 0 }, undefined])
    expect(calls[2]!.status).toBe('failed')
    expect(JSON.stringify(b.turn)).not.toContain('hunks')
    const blob = JSON.parse(b.blobs.get(calls[0]!.change!.ref)!)
    expect(blob).toMatchObject({ v: 1, call: 'e1', path: '/w/a.ts', add: 1, del: 1 })
    expect(blob.hunks).toHaveLength(1)
    expect(b.turn.recorded).toBe(true)
    expect(b.snaps.size).toBe(4) // a, a', 'x\n', 'x\ny\n'
  })

  test('building the same messages again gives the same turn hash and refs', () => {
    expect(buildTurn(1, msgs()).hash).toBe(buildTurn(1, msgs()).hash)
    const s = newState('s')
    applyIngest(s, { session: 's', base: 0, from: 0, messages: msgs() })
    const hash = s.records[0]!.hash
    applyIngest(s, { session: 's', base: 1, from: 0, messages: msgs() })
    expect(s.records[0]!.hash).toBe(hash)
  })

  test('a turn without edit calls is built as before (no marker)', () => {
    expect(buildTurn(1, [user('hi'), asst('yo', tool('b1', 'Bash', { command: 'ls' }, 'x'))]).turn.recorded).toBeUndefined()
  })
})
