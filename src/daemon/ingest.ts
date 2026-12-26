// Pure ingest logic (design D3, D4): applies a push to a session's in-memory
// state and says what to persist. No HTTP, no disk.
import type {
  Attachment, Call, ChangeSummary, IndexTurn, IngestBody, IngestResult, SessionIndex, SessionMeta, SessionOptions, Turn, TurnText,
} from '../shared/model.ts'
import type { SessionMessage } from '../shared/messages.ts'
import { analyzeTurn } from './text.ts'
import { deriveFiles, EDIT_TOOLS } from './files.ts'
import { buildTurn, hashMessage, oneLine, sha1, splitTurns, type AgentLookup, type MemoEntry } from './turns.ts'
import { attachmentLabel } from '../shared/attachment-block.ts'

/** An index entry plus what ingest needs to recompute: not served to pages. */
export interface TurnRecord extends IndexTurn {
  hash: string
  /** index of the turn's first message */
  start: number
  editPaths: string[]
  /** the agents its calls link to (`Call.agent`); absent on records stored before agents (subagent-view D5) */
  agents?: string[]
  /** ids of its Agent, Task, Workflow and SendMessage calls and linked calls: a workflow agent's turn is found by matching its `call` here */
  agentCalls?: string[]
  /** images found in the transcript for this prompt (terminal-prompt-images D5); `key` is `promptKey` of the prompt they belong to */
  images?: { key: string; list: Attachment[] }
}

/** Images found for turn `n`, for `SessionStore.setImages`. */
export interface ImageUpdate { n: number; key: string; list: Attachment[] }
export const promptKey = (prompt: string) => sha1(prompt)
/** The turn with the transcript's images after its own attachments. */
export const withImages = (t: Turn, list: readonly Attachment[]): Turn => ({ ...t, attachments: [...(t.attachments ?? []), ...list] })

export interface SessionState {
  id: string
  seq: number
  /** the seq last answered to the mod, which its next `base` names: `setImages` moves `seq` without a push (terminal-prompt-images D5); absent: `seq` */
  pushSeq?: number
  /** the session's transcript file as the mod reported it, checked (terminal-prompt-images D2) */
  transcript?: string
  version?: string
  meta?: SessionMeta
  options: SessionOptions
  /** hash of every message applied so far */
  hashes: string[]
  records: TurnRecord[]
  /** raw messages of the last turn only (what a later push recomputes from) */
  tail: SessionMessage[]
  /** index of the last turn's first message */
  liveStart: number
  /** the last turn was sealed by `ended` */
  ended: boolean
  /** the last turn in full while unsealed */
  live?: Turn
}

/** Per session, in memory only (never persisted): what extracting each edit call's change gave (see buildTurn's ExtractMemo). */
const memos = new WeakMap<SessionState, Map<string, MemoEntry>>()

export const newState = (id: string): SessionState => ({
  id, seq: 0, options: {}, hashes: [], records: [], tail: [], liveStart: 0, ended: false,
})

export interface Writes {
  /** persist the state (hashes, records, tail...) */
  dirty: boolean
  /** tool input/output text not yet known for this session, by hash */
  blobs: Map<string, string>
  /** file snapshot texts (change-review D4) not yet known for this session, by hash; stored gzipped, never served */
  snaps: Map<string, string>
  /** turns to write as t/<n>.<rev>.json (+ text), each at a rev never written before */
  sealed: { turn: Turn; text: TurnText }[]
}

export interface Outcome {
  result: IngestResult
  writes: Writes
}

const noWrites = (): Writes => ({ dirty: false, blobs: new Map(), snaps: new Map(), sealed: [] })
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export function titleOf(s: Pick<SessionState, 'meta'>): string {
  if (s.meta?.title) return s.meta.title
  const name = s.meta?.workspace.split('/').filter(Boolean).at(-1)
  return name ? `Conversation · ${name}` : 'Conversation'
}

export const publicTurn = ({ n, rev, sealed, prompt, attachments, failed, counts, items, agent }: TurnRecord): IndexTurn =>
  ({ n, rev, sealed, prompt, ...(attachments ? { attachments } : {}), failed, counts, items, ...(agent ? { agent } : {}) })

/** The edits an agent's runs made, attributed to the main turn that holds its outermost Agent call (subagent-view D9). */
export interface AgentEdits { agent: string; turn: number; editPaths: readonly string[] }

export function buildIndex(s: SessionState, agentEdits?: readonly AgentEdits[]): SessionIndex {
  return {
    id: s.id,
    seq: s.seq,
    title: titleOf(s),
    meta: s.meta ?? null,
    options: s.options,
    turnCount: s.records.length,
    turns: s.records.map(publicTurn),
    files: deriveFiles(s.records.map(r => ({ n: r.n, editPaths: r.editPaths })), agentEdits),
  }
}

// What "the index changed" means: everything but the live turn's rev and item
// count, which travel in the `live` change instead.
function indexSig(s: SessionState): string {
  return JSON.stringify([
    titleOf(s), s.meta ?? null, s.options,
    s.records.map(r => r.sealed ? publicTurn(r) : [r.n, r.prompt, r.attachments, r.failed, r.counts, r.agent]),
    deriveFiles(s.records.map(r => ({ n: r.n, editPaths: r.editPaths }))),
  ])
}

/**
 * Apply one push. Mutates `state`; returns the result and what to persist.
 *
 * - `from` past the end, or `base !== pushSeq` (an agent's: `seq`) with `from !== 0`, or a `from` before
 *   the last turn's first message (its raw messages are no longer kept) gives
 *   409 resync, unless the push is a duplicate (its messages already match what
 *   is applied at `from`), which is accepted whatever its base.
 * - `from: 0` replaces everything, but the common prefix with the applied
 *   messages is skipped so a resync costs only the changed tail.
 * - A turn's `rev` is the session seq at which its content last changed (so a
 *   rewritten sealed turn always gets a file name never used before).
 * - Idempotent: a push that changes nothing returns the current seq and an empty
 *   change summary and does not bump seq.
 * - Images found in the transcript stay on their turn while its prompt stays (terminal-prompt-images D5).
 */
export function applyIngest(s: SessionState, body: IngestBody, sessionsRoot?: string, agents?: AgentLookup, agentRun = false): Outcome {
  if (!Array.isArray(body.messages) || !Number.isInteger(body.from) || body.from < 0) {
    return { result: { status: 400, error: 'bad ingest body' }, writes: noWrites() }
  }
  const msgs = body.messages
  const hashes = msgs.map(hashMessage)
  const len = s.hashes.length
  let from = body.from
  let messages = msgs
  let newHashes = hashes
  const acked = agentRun ? s.seq : s.pushSeq ?? s.seq // agents have no `setImages`: their seq is what was answered

  const dup = from <= len && from + hashes.length === len && hashes.every((h, i) => s.hashes[from + i] === h)
  if (!dup) {
    if (from > len || (body.base !== acked && from !== 0)) return resync()
    if (from === 0) {
      let p = 0
      while (p < len && p < hashes.length && s.hashes[p] === hashes[p]) p++
      if (p >= s.liveStart) {
        from = p
        messages = msgs.slice(p)
        newHashes = hashes.slice(p)
      }
    }
    if (from !== 0 && from < s.liveStart) return resync()
  }

  const before = indexSig(s)
  const nextSeq = s.seq + 1
  const oldRecords = s.records
  const oldSealed = oldRecords.map(r => r.sealed)
  const oldLive = s.live
  const writes = noWrites()

  if (body.version) s.version = body.version
  if (body.meta !== undefined) s.meta = body.meta
  if (body.options !== undefined) s.options = body.options

  const changedN = new Set<number>()
  const built = new Map<number, Turn>()
  if (!dup) {
    const regionStart = from === 0 ? 0 : s.liveStart
    const region = from === 0 ? messages : s.tail.slice(0, from - s.liveStart).concat(messages)
    const firstN = from === 0 ? 1 : oldRecords.length
    const groups = splitTurns(region, regionStart, agentRun)
    const known = new Set<string>()
    for (const it of oldLive?.items ?? []) if (it.kind === 'tools') for (const c of it.calls) {
      known.add(c.inRef)
      if (c.outRef) known.add(c.outRef)
      if (c.change) known.add(c.change.ref)
    }
    const records = oldRecords.slice(0, firstN - 1)
    const memo = { prev: memos.get(s) ?? new Map<string, MemoEntry>(), next: new Map<string, MemoEntry>() }
    groups.forEach((g, i) => {
      const n = firstN + i
      const b = buildTurn(n, g.messages, sessionsRoot === undefined ? undefined : { sessionsRoot, sid: s.id }, memo, agents, agentRun)
      const old = oldRecords[n - 1]
      // `hash` stays that of the content built from messages, so pushes compare as before; the images are added to the turn after
      const images = old?.images && old.images.key === promptKey(b.turn.prompt) ? old.images : undefined
      if (images) b.turn = withImages(b.turn, images.list)
      if (old && old.hash === b.hash) {
        records.push({ ...old, start: g.start })
        built.set(n, b.turn)
        return
      }
      changedN.add(n)
      const { counts } = analyzeTurn(b.turn)
      records.push({
        n, rev: nextSeq, sealed: false, failed: b.turn.failed,
        // a prompt with attachments and no text is labelled by their names (conversation-view)
        prompt: oneLine(b.turn.prompt || attachmentLabel(b.turn.attachments ?? []), 400),
        ...(b.turn.attachments ? { attachments: b.turn.attachments.length } : {}),
        counts, items: b.turn.items.length, hash: b.hash, start: g.start, editPaths: b.editPaths,
        ...(b.turn.notice ? { agent: b.turn.notice.agent } : {}),
        ...(b.agents.length ? { agents: b.agents } : {}), ...(b.agentCalls.length ? { agentCalls: b.agentCalls } : {}),
        ...(images ? { images } : {}),
      })
      built.set(n, b.turn)
      for (const [h, text] of b.blobs) if (!(oldLive?.n === n && known.has(h))) writes.blobs.set(h, text)
      for (const [h, text] of b.snaps) writes.snaps.set(h, text)
    })
    memos.set(s, memo.next)
    s.records = records
    s.hashes = s.hashes.slice(0, from).concat(newHashes)
    const last = groups.at(-1)
    s.liveStart = last?.start ?? 0
    s.tail = last?.messages ?? []
  }

  // sealing: every turn but the last; the last when `ended` arrives, until it changes
  const nLast = s.records.length
  if (nLast === 0) s.ended = false
  else {
    if (changedN.has(nLast)) s.ended = false
    if (body.ended === true) s.ended = true
  }
  for (const r of s.records) r.sealed = r.n < nLast || (r.n === nLast && s.ended)

  const sealedNow = s.records.filter(r => r.sealed && (changedN.has(r.n) || !oldSealed[r.n - 1]))
  const model = (r: TurnRecord): Turn | undefined => {
    const t = built.get(r.n) ?? (oldLive?.n === r.n ? oldLive : undefined)
    return t && { ...t, rev: r.rev, sealed: r.sealed }
  }
  for (const r of sealedNow) {
    const t = model(r)
    if (t) writes.sealed.push({ turn: t, text: analyzeTurn(t).text })
  }
  const lastRec = s.records.at(-1)
  s.live = lastRec && !lastRec.sealed ? model(lastRec) : undefined

  const lastChanged = !!lastRec && changedN.has(lastRec.n)
  const liveChange: ChangeSummary['live'] =
    s.live && lastRec && lastChanged ? { n: s.live.n, rev: s.live.rev, fromItem: fromItem(oldLive, s.live) } : undefined
  const index = indexSig(s) !== before
  const turns = sealedNow.map(r => r.n)

  const any = index || turns.length > 0 || !!liveChange
  writes.dirty = !dup || any
  if (!any) {
    answered()
    return { result: { status: 200, seq: s.seq, changed: { index: false, turns: [] } }, writes }
  }
  s.seq = nextSeq
  answered()
  const changed: ChangeSummary = { index, turns }
  if (liveChange) changed.live = liveChange
  if ([...changedN].some(n => built.has(n) && completedWorkspaceCall(built.get(n)!, oldLive))) changed.touched = true
  return { result: { status: 200, seq: s.seq, changed }, writes }

  // every 200 sets pushSeq, also one that answers an unmoved seq (a duplicate after `setImages`); persisted when `base` moves
  function answered() {
    if (agentRun) return
    if (acked !== s.seq) writes.dirty = true
    s.pushSeq = s.seq
  }

  function resync(): Outcome {
    return { result: { status: 409, resync: true }, writes: noWrites() }
  }
}

/** Did an edit or Bash call of `next` become done or failed in this push (it was absent or running in `old`)? change-review D9. */
function completedWorkspaceCall(next: Turn, old: Turn | undefined): boolean {
  const before = new Map<string, Call['status']>()
  if (old?.n === next.n) for (const it of old.items) if (it.kind === 'tools') for (const c of it.calls) before.set(c.id, c.status)
  for (const it of next.items) {
    if (it.kind !== 'tools') continue
    for (const c of it.calls) {
      if ((c.name === 'Bash' || EDIT_TOOLS.has(c.name)) && c.status !== 'running' && (before.get(c.id) ?? 'running') === 'running') return true
    }
  }
  return false
}

function fromItem(old: Turn | undefined, next: Turn): number {
  if (!old || old.n !== next.n || old.prompt !== next.prompt) return 0
  const k = Math.min(old.items.length, next.items.length)
  for (let i = 0; i < k; i++) if (!same(old.items[i], next.items[i])) return i
  return k
}
