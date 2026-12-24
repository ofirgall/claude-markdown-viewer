// The reader's notes on passages (cursor-copy-annotate D11): they live in the page, one list per session, in the order
// made (a note's number is its place in the list). A sessionStorage copy brings them back after a reload, as ready
// attachments are. Nothing here reaches the daemon or the draft; draft.ts adds them to a send.
import { createStore, unwrap } from 'solid-js/store'
import { notesText } from './prompt'

export const MAX_NOTES = 50
/** what notes may add to a prompt; with the typed text it stays under what the daemon keeps of a queued send */
export const MAX_ADDED = 80_000

export type Place =
  | { kind: 'conversation'; turn: number; part: 'reply' | 'prompt' }
  | { kind: 'conversation'; turn: number; part: 'tool'; tool: string }
  | { kind: 'agent'; agentId: string; description: string }
  /** `path` relative to the workspace */
  | { kind: 'file'; path: string }
  /** `scope` as the review names it: "working tree", "turn 12" */
  | { kind: 'diff'; path: string; lines?: [number, number]; side?: 'old' | 'new'; scope: string }

export interface Note {
  id: string
  place: Place
  /** the whole passage; shortened only in what is sent */
  quote: string
  text: string
  at: number
  /** whatever finds the passage again (D8): plain JSON data, kept and never read here */
  anchor?: object
}

export type NoteResult = { ok: true; note: Note } | { ok: false; reason: string }

export interface NoteDeps {
  storage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined
  now(): number
}
const defaults: NoteDeps = {
  storage: () => { try { return sessionStorage } catch { return undefined } },
  now: () => Date.now(),
}
let deps: NoteDeps = defaults
/** Tests: replace the browser parts. */
export function setNoteDeps(d: Partial<NoteDeps>): void { deps = { ...defaults, ...d } }

const [store, setStore] = createStore<{ list: Note[] }>({ list: [] })
export const notes = (): readonly Note[] => store.list

let sid: string | undefined
let counter = 0
const storageKey = () => (sid ? `mdp:notes:${sid}` : undefined)

function persist(): void {
  const k = storageKey(), s = deps.storage()
  if (!k || !s) return
  try { if (store.list.length) s.setItem(k, JSON.stringify(unwrap(store).list)); else s.removeItem(k) } catch { /* private mode, quota: a reload loses them */ }
}

function set(list: Note[]): void {
  setStore('list', list)
  persist()
}

/** Why a list that would become `next` is refused, if it is. */
function tooMuch(next: readonly Note[]): string | undefined {
  // + 2: the blank line between the typed text and the notes
  if (notesText(next).length + 2 > MAX_ADDED) return `Notes can add at most ${MAX_ADDED.toLocaleString('en-US')} characters to a prompt: send or delete some first`
}

export function addNote(n: { place: Place; quote: string; text: string; anchor?: object }): NoteResult {
  const text = n.text.trim()
  if (!text) return { ok: false, reason: 'An empty note is not saved' }
  if (store.list.length >= MAX_NOTES) return { ok: false, reason: `At most ${MAX_NOTES} notes: send or delete some first` }
  const at = deps.now()
  const note: Note = { id: `n${at.toString(36)}-${++counter}`, place: n.place, quote: n.quote, text, at, ...(n.anchor ? { anchor: n.anchor } : {}) }
  const next = [...store.list, note]
  const reason = tooMuch(next)
  if (reason) return { ok: false, reason }
  set(next)
  return { ok: true, note }
}

export function editNote(id: string, value: string): NoteResult {
  const old = store.list.find(n => n.id === id)
  if (!old) return { ok: false, reason: 'The note is gone' }
  const text = value.trim()
  if (!text) return { ok: false, reason: 'An empty note is not saved' }
  const note: Note = { ...old, text }
  const next = store.list.map(n => (n.id === id ? note : n))
  // a shorter text is always taken
  const reason = text.length > old.text.length ? tooMuch(next) : undefined
  if (reason) return { ok: false, reason }
  set(next)
  return { ok: true, note }
}

export function removeNote(id: string): void { set(store.list.filter(n => n.id !== id)) }
export function clearNotes(): void { set([]) }

/** After a send: the notes it carried go. One added meanwhile, or rewritten meanwhile, was not sent and stays. */
export function removeSent(sent: readonly Pick<Note, 'id' | 'text'>[]): void {
  if (sent.length) set(store.list.filter(n => !sent.some(s => s.id === n.id && s.text === n.text)))
}

// ---- lifecycle

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'
function isPlace(p: unknown): p is Place {
  if (!isObject(p)) return false
  switch (p.kind) {
    case 'conversation': return typeof p.turn === 'number' && (p.part === 'reply' || p.part === 'prompt' || (p.part === 'tool' && typeof p.tool === 'string'))
    case 'agent': return typeof p.agentId === 'string' && typeof p.description === 'string'
    case 'file': return typeof p.path === 'string'
    case 'diff': return typeof p.path === 'string' && typeof p.scope === 'string' && (p.lines === undefined || (Array.isArray(p.lines) && p.lines.length === 2))
    default: return false
  }
}
const isNote = (n: unknown): n is Note => isObject(n) && typeof n.id === 'string' && typeof n.quote === 'string' && typeof n.text === 'string'
  && typeof n.at === 'number' && isPlace(n.place)

/** Bind to a session; brings back the notes a reload left behind. */
export function initNotes(sessionId: string): void {
  if (sid === sessionId) return
  sid = sessionId
  let list: unknown
  try { list = JSON.parse(deps.storage()?.getItem(storageKey()!) ?? '[]') } catch { list = [] }
  setStore('list', Array.isArray(list) ? list.filter(isNote).slice(0, MAX_NOTES) : [])
}

/** Forget everything (the embed's unmount); the reload copy stays. */
export function resetNotes(): void {
  sid = undefined
  setStore('list', [])
}
