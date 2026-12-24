// Notes per session (cursor-copy-annotate 5.1): the limits, the reload copy and that sessions do not see each other's.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MAX_ADDED, MAX_NOTES, addNote, clearNotes, editNote, initNotes, notes, removeNote, removeSent, resetNotes, setNoteDeps, type Place } from './state'

const store = new Map<string, string>()
const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) }
const place: Place = { kind: 'conversation', turn: 1, part: 'reply' }
const add = (text = 'note', quote = 'quote') => addNote({ place, quote, text })
const texts = () => notes().map(n => n.text)

beforeEach(() => { store.clear(); setNoteDeps({ storage: () => storage, now: () => 1000 }); initNotes('s1') })
afterEach(() => resetNotes())

describe('notes', () => {
  it('keeps them in the order made, and edits and removes one', () => {
    add('one'); add('two'); add('three')
    expect(texts()).toEqual(['one', 'two', 'three'])
    expect(new Set(notes().map(n => n.id)).size).toBe(3)
    expect(editNote(notes()[1]!.id, '  TWO  ').ok).toBe(true)
    removeNote(notes()[0]!.id)
    expect(texts()).toEqual(['TWO', 'three'])
    clearNotes()
    expect(texts()).toEqual([])
    expect(store.has('mdp:notes:s1')).toBe(false)
  })

  it('does not save an empty note', () => {
    expect(add('  \n ')).toEqual({ ok: false, reason: 'An empty note is not saved' })
    add('one')
    expect(editNote(notes()[0]!.id, '').ok).toBe(false)
    expect(texts()).toEqual(['one'])
    expect(editNote('nope', 'x').ok).toBe(false)
  })

  it('brings them back after a reload, anchor and place with them', () => {
    addNote({ place: { kind: 'diff', path: 'a.ts', lines: [1, 2], side: 'new', scope: 'turn 3' }, quote: 'q', text: 't', anchor: { line: 4, before: 'x' } })
    const was = structuredClone(JSON.parse(store.get('mdp:notes:s1')!))
    resetNotes()
    expect(notes()).toHaveLength(0)
    initNotes('s1')
    expect(JSON.parse(JSON.stringify(notes()))).toEqual(was)
    expect(was[0].anchor).toEqual({ line: 4, before: 'x' })
  })

  it('never shows one session the other’s', () => {
    add('of one')
    initNotes('s2')
    expect(texts()).toEqual([])
    add('of two')
    initNotes('s1')
    expect(texts()).toEqual(['of one'])
    initNotes('s2')
    expect(texts()).toEqual(['of two'])
  })

  it('drops what is not a note in the stored copy', () => {
    const good = { id: 'a', place, quote: 'q', text: 't', at: 1 }
    store.set('mdp:notes:s3', JSON.stringify([good, { ...good, place: { kind: 'x' } }, null, { id: 'b' }]))
    initNotes('s3')
    expect(notes().map(n => n.id)).toEqual(['a'])
    store.set('mdp:notes:s4', '{oops')
    initNotes('s4')
    expect(notes()).toHaveLength(0)
  })

  it(`refuses note ${MAX_NOTES + 1}`, () => {
    for (let i = 0; i < MAX_NOTES; i++) expect(add().ok).toBe(true)
    expect(add()).toEqual({ ok: false, reason: 'At most 50 notes: send or delete some first' })
    expect(notes()).toHaveLength(MAX_NOTES)
  })

  it('refuses a note or an edit that takes the added text past the limit', () => {
    expect(add('x'.repeat(MAX_ADDED - 1000)).ok).toBe(true)
    const r = add('y'.repeat(2000))
    expect(r.ok).toBe(false)
    expect(!r.ok && r.reason).toContain('80,000 characters')
    expect(add('small').ok).toBe(true)
    expect(editNote(notes()[1]!.id, 'z'.repeat(2000)).ok).toBe(false)
    expect(texts()[1]).toBe('small')
    expect(editNote(notes()[0]!.id, 'short').ok).toBe(true)
  })

  it('counts a long quote as what is sent of it', () => {
    for (let i = 0; i < 40; i++) expect(add('n', 'q'.repeat(100_000)).ok).toBe(true)
  })

  it('removes what a send carried, keeping what was added or rewritten meanwhile', () => {
    add('one'); add('two')
    const sent = notes().map(n => ({ ...n }))
    add('later')
    editNote(sent[1]!.id, 'two, rewritten')
    removeSent(sent)
    expect(texts()).toEqual(['two, rewritten', 'later'])
  })
})
