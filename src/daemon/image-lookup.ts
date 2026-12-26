// When to look for terminal images, and storing what is found (terminal-prompt-images D6, D7). Nothing here is awaited by a push or
// a page request. Prompts, image names and contents are never logged.
import { Readable } from 'node:stream'
import type { Attachment, ChangeSummary } from '../shared/model.ts'
import { AttachmentError, type Attachments } from './attachments.ts'
import { promptKey, type ImageUpdate } from './ingest.ts'
import { sniff } from './sniff.ts'
import type { SessionStore, TurnLine } from './store.ts'
import { indexLine, locateTranscript, matchRows, readImage, readPrompts, type ImageRef, type PromptRow } from './transcript-images.ts'

/** waits before each try after a push: at once, then 250 ms, 1 s, 3 s and 10 s */
export const LOOKUP_DELAYS: readonly number[] = [0, 250, 1000, 3000, 10_000]
/** reads at a time across sessions (one per session) */
const READS = 2
const MARKER = /\[Image #\d+\]/

export interface LookupOptions {
  /** waits between tries (tests shorten them) */
  delays?: readonly number[]
  /** the transcript reader (tests: a slow or counted one) */
  read?: typeof readPrompts
}
export interface LookupDeps extends LookupOptions {
  store: SessionStore
  attachments: Attachments
  /** where to search for the transcript of a session whose mod sent no path; none: only reported paths are read */
  projectsDir?: string
  /** put found images on their turns and tell the pages */
  apply(sid: string, updates: ImageUpdate[]): Promise<void>
  log(line: string): void
}

interface Want { key: string; attempt: number; due: number }
interface Job {
  want: Map<number, Want>
  /** `<n>:<prompt key>` whose row is settled without images: a marker typed as text is not searched again */
  settled: Set<string>
  /** `<n>:<prompt key>` out of tries: a seal gives one more */
  gaveUp: Set<string>
  swept: boolean
  /** the page-open pass over all turns is due */
  sweep: boolean
  running: boolean
  timer?: NodeJS.Timeout
}

/** Store the images of one prompt row as attachments, sent now (D7); one that the attachment rules refuse is left out. */
export async function storeImages(attachments: Attachments, sid: string, file: string, images: readonly ImageRef[], log: (line: string) => void): Promise<Attachment[]> {
  const out: Attachment[] = []
  for (const ref of images) {
    const bytes = await readImage(file, ref)
    if (!bytes) continue
    const s = sniff(bytes)
    if (!s.ok || s.kind !== 'image') { log(`terminal-images session=${sid}: image left out: not an image`); continue }
    const name = ref.mark === undefined ? 'Image' : `Image #${ref.mark}`
    try {
      const r = await attachments.put(sid, `${name}.${s.ext}`, Readable.from([bytes]))
      out.push({ id: r.id, name, kind: r.kind, mediaType: r.mediaType, size: r.size, ...(ref.mark === undefined ? {} : { mark: ref.mark }) })
    } catch (e) {
      log(`terminal-images session=${sid}: image left out: ${e instanceof AttachmentError ? e.reason ?? e.code : (e as NodeJS.ErrnoException).code ?? 'error'}`)
    }
  }
  if (out.length) await attachments.markSent(sid, out.map(a => a.id))
  return out
}

export function createImageLookup(d: LookupDeps) {
  const delays = d.delays ?? LOOKUP_DELAYS
  const read = d.read ?? readPrompts
  const jobs = new Map<string, Job>()
  let closed = false
  let reading = 0
  const waiting: (() => void)[] = []

  const jobOf = (sid: string): Job => {
    let j = jobs.get(sid)
    if (!j) jobs.set(sid, (j = { want: new Map(), settled: new Set(), gaveUp: new Set(), swept: false, sweep: false, running: false }))
    return j
  }
  const fail = (sid: string) => (e: unknown) => d.log(`terminal-images session=${sid}: lookup failed: ${(e as NodeJS.ErrnoException).code ?? (e as Error).name}`)

  const promptOf = async (sid: string, r: TurnLine) => (r.sealed ? await d.store.peekTurn(sid, r.n, r.rev) : await d.store.turn(sid, r.n))?.prompt ?? ''

  function pump(sid: string): void {
    const j = jobOf(sid)
    if (closed || j.running) return
    clearTimeout(j.timer)
    j.timer = undefined
    const next = j.sweep ? 0 : Math.min(...[...j.want.values()].map(w => w.due))
    if (next === Infinity) return
    const wait = next - Date.now()
    if (wait > 0) { j.timer = setTimeout(() => pump(sid), wait); j.timer.unref(); return }
    j.running = true
    void (async () => {
      while (reading >= READS) await new Promise<void>(r => waiting.push(r))
      reading++
      try { if (!closed) await pass(sid, j) } finally { reading--; waiting.shift()?.() }
    })().catch(e => { fail(sid)(e); j.want.clear(); j.sweep = false }).finally(() => { j.running = false; pump(sid) })
  }

  /** One read of the transcript, for everything wanted now. */
  async function pass(sid: string, j: Job): Promise<void> {
    const sweep = j.sweep
    j.sweep = false
    const now = Date.now()
    const due = new Map([...j.want].filter(([, w]) => w.due <= now))
    const file = await locateTranscript(sid, await d.store.transcriptOf(sid), d.projectsDir)
    const rows: PromptRow[] = file ? await read(file, d.log) : []
    const records = await d.store.records(sid)
    const targets = new Set<number>(due.keys())
    if (sweep) for (const r of records) if (!r.images) targets.add(r.n)

    // the index line first: only turns whose line a row has are read in full
    const inFile = new Set(rows.flatMap(r => [indexLine(r.text), ...(r.alt ? [indexLine(r.alt)] : [])]))
    const lines = new Set([...targets].map(n => records[n - 1]?.line).filter(l => l !== undefined && inFile.has(l)))
    const turns: { n: number; prompt: string }[] = []
    for (const r of records) if (lines.has(r.line)) turns.push({ n: r.n, prompt: await promptOf(sid, r) })
    const matched = matchRows(turns, rows)

    const updates: ImageUpdate[] = []
    const done = new Set<number>()
    for (const n of targets) {
      const row = matched.get(n)
      if (!row || records[n - 1]?.images !== false || !(row.images.length || row.settled)) continue
      const key = promptKey(turns.find(t => t.n === n)!.prompt)
      if (due.has(n) && due.get(n)!.key !== key) continue // the turn changed since it was asked for
      const list = row.images.length ? await storeImages(d.attachments, sid, file!, row.images, d.log) : []
      if (list.length) updates.push({ n, key, list })
      else j.settled.add(`${n}:${key}`) // found ones are on the record; a turn that loses them (rewound, moved) is looked up again
      done.add(n)
    }
    for (const [n, w] of due) {
      if (j.want.get(n) !== w) continue // replaced while reading: the next pass takes it
      if (done.has(n) || records[n - 1]?.images !== false) j.want.delete(n)
      else if (++w.attempt >= delays.length) { j.want.delete(n); j.gaveUp.add(`${n}:${w.key}`) }
      else w.due = Date.now() + delays[w.attempt]!
    }
    if (updates.length && !closed) await d.apply(sid, updates)
  }

  async function changedTurns(sid: string, changed: ChangeSummary): Promise<void> {
    const ns = new Set([...changed.turns, ...(changed.live ? [changed.live.n] : [])])
    if (!ns.size) return
    const records = await d.store.records(sid)
    const j = jobOf(sid)
    for (const n of ns) {
      const r = records[n - 1]
      if (!r || r.images) continue
      const prompt = await promptOf(sid, r)
      if (!MARKER.test(prompt)) continue
      const key = promptKey(prompt), id = `${n}:${key}`
      if (j.settled.has(id)) continue
      const sealing = changed.turns.includes(n)
      const w = j.want.get(n)
      if (w?.key === key) {
        if (sealing) j.want.set(n, { key, attempt: Math.max(0, w.attempt - 1), due: Date.now() }) // one more try
        continue
      }
      const gaveUp = j.gaveUp.has(id)
      if (gaveUp && !sealing) continue
      j.want.set(n, { key, attempt: gaveUp ? delays.length - 1 : 0, due: Date.now() })
    }
    pump(sid)
  }

  return {
    /** after a push: look for the images of the turns it changed */
    afterPush(sid: string, changed: ChangeSummary) { void changedTurns(sid, changed).catch(fail(sid)) },
    /** a page asked for the session: once per daemon run, look for every turn without images */
    open(sid: string) {
      const j = jobOf(sid)
      if (j.swept) return
      j.swept = j.sweep = true
      pump(sid)
    },
    close() {
      closed = true
      for (const j of jobs.values()) clearTimeout(j.timer)
    },
  }
}
