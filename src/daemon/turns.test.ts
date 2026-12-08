import { describe, expect, test } from 'vitest'
import { buildTurn, clean, oneLine, sha1, splitTurns, toolLabel } from './turns'
import { asst, results, tool, user } from './test-fixtures'

describe('clean', () => {
  test('strips system reminders and command wrappers', () => {
    expect(clean('hi <system-reminder>secret\nmore</system-reminder> there')).toBe('hi  there')
    expect(clean('<command-name>/mdp</command-name><command-args>--browser</command-args>')).toBe('/mdp--browser')
    expect(clean('<system-reminder>only</system-reminder>')).toBe('')
    expect(clean('<local-command-stdout>out</local-command-stdout>')).toBe('out')
  })
})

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
