// The prompt notes build (cursor-copy-annotate D11), and what a send does with them (5.5).
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { initComposer, resetDraft, send, sendable, setText, text } from '../draft'
import { notesText, placeText, shortenQuote, withNotes, type NoteText } from './prompt'
import { addNote, initNotes, notes, setNoteDeps, type Place } from './state'

const reply: Place = { kind: 'conversation', turn: 12, part: 'reply' }
const two: NoteText[] = [
  { place: reply, quote: 'the quoted text', text: 'The note.' },
  { place: { kind: 'diff', path: 'src/a.ts', lines: [40, 44], scope: 'working tree' }, quote: 'const x = 1', text: 'Another note.' },
]
const block = 'Notes:\n\n1. Turn 12, reply\n> the quoted text\nThe note.\n\n2. src/a.ts, lines 40-44 (working tree)\n> const x = 1\nAnother note.'

describe('withNotes', () => {
  it('adds the notes after the typed text, numbered', () => {
    expect(withNotes('Please fix these', two)).toBe(`Please fix these\n\n${block}`)
    expect(withNotes('Please fix these\n\n', two)).toBe(`Please fix these\n\n${block}`)
  })
  it('has no leading blank lines with notes only, and leaves a text without notes alone', () => {
    expect(withNotes('', two)).toBe(block)
    expect(withNotes(' \n', two)).toBe(block)
    expect(withNotes('as typed \n', [])).toBe('as typed \n')
    expect(notesText(two)).toBe(block)
    expect(notesText([])).toBe('')
  })
  it('quotes every line, blank ones, backticks and > included', () => {
    const q = '```ts\nconst a = `b`\n\n> quoted before\n```\n'
    expect(notesText([{ place: { kind: 'file', path: 'README.md' }, quote: q, text: 'line one\nline two' }]))
      .toBe('Notes:\n\n1. README.md\n> ```ts\n> const a = `b`\n> \n> > quoted before\n> ```\nline one\nline two')
  })
  it('names each kind of place', () => {
    expect(placeText({ kind: 'conversation', turn: 3, part: 'prompt' })).toBe('Turn 3, prompt')
    expect(placeText({ kind: 'conversation', turn: 3, part: 'tool', tool: 'Bash' })).toBe('Turn 3, Bash call')
    expect(placeText({ kind: 'agent', agentId: 'a1', description: 'Find usages' })).toBe('Subagent "Find usages" (agent a1)')
    expect(placeText({ kind: 'agent', agentId: 'a1', description: '' })).toBe('Subagent a1')
    expect(placeText({ kind: 'file', path: 'src/a.ts' })).toBe('src/a.ts')
    expect(placeText({ kind: 'diff', path: 'src/a.ts', lines: [7, 7], side: 'old', scope: 'turn 12' })).toBe('src/a.ts, line 7, old side (turn 12)')
    expect(placeText({ kind: 'diff', path: 'src/a.ts', lines: [40, 44], side: 'new', scope: 'branch' })).toBe('src/a.ts, lines 40-44, new side (branch)')
    expect(placeText({ kind: 'diff', path: 'src/a.ts', scope: 'session' })).toBe('src/a.ts (session)')
  })
  it('shortens a long quote in the middle and says how much is missing', () => {
    expect(shortenQuote('a'.repeat(1500))).toBe('a'.repeat(1500))
    const q = 'S'.repeat(750) + 'm'.repeat(7500) + 'E'.repeat(750)
    expect(shortenQuote(q)).toBe(`${'S'.repeat(750)}\n[… 7,500 characters left out …]\n${'E'.repeat(750)}`)
    const emoji = shortenQuote(`x${'😀'.repeat(2000)}`)
    expect(() => encodeURIComponent(emoji)).not.toThrow() // no half of a pair is left
    expect(notesText([{ place: reply, quote: q, text: 't' }])).toContain('\n> [… 7,500 characters left out …]\n> E')
  })
})

describe('send', () => {
  const bodies: { text: string; mode: string }[] = []
  let answer: () => Promise<Response>
  const session = { state: { prompt: { reachable: true, ops: { submit: 'plugin' } } }, onDraft: () => () => {}, onQueueEnded: () => () => {} } as unknown as Session
  const transport: Transport = {
    fetch: (_p, init) => { bodies.push(JSON.parse(String(init!.body))); return answer() },
    events: () => () => {},
  }
  const ok = async () => new Response(JSON.stringify({ text: '', rev: 2 }), { status: 200 })
  const add = (t: string) => addNote({ place: reply, quote: 'q', text: t })

  beforeEach(() => { bodies.length = 0; answer = ok; setNoteDeps({ storage: () => undefined }); initComposer(session, transport); initNotes('s') })
  afterEach(() => resetDraft())

  it('keeps a note added while the send was in flight', async () => {
    add('sent')
    let done!: (r: Response) => void
    answer = () => new Promise(r => { done = r })
    setText('go')
    const p = send('submit')
    add('added later')
    done(await ok())
    await p
    expect(bodies[0]!.text).toBe('go\n\nNotes:\n\n1. Turn 12, reply\n> q\nsent')
    expect(notes().map(n => n.text)).toEqual(['added later'])
    expect(text()).toBe('')
  })
  it('keeps everything on a failure', async () => {
    add('n')
    answer = async () => new Response(JSON.stringify({ error: 'not_applied' }), { status: 409 })
    setText('go')
    await send('submit')
    expect(notes()).toHaveLength(1)
    expect(text()).toBe('go')
  })
  it('can send notes alone, and a command goes without them', async () => {
    expect(sendable()).toBe(false)
    add('n')
    expect(sendable()).toBe(true)
    setText('  /compact')
    await send('submit')
    expect(bodies[0]!.text).toBe('  /compact')
    expect(notes()).toHaveLength(1)
    await send('submit') // the field is empty now
    expect(bodies[1]!.text).toMatch(/^Notes:\n\n1\. /)
    expect(notes()).toHaveLength(0)
  })
})
