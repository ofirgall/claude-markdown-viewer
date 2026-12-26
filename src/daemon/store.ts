// Session store: memory plus disk (design D4). Layout, per session under the root
// (default ~/.claude/markdown-preview/sessions/<id>/):
//
//   index.json            served index, rewritten on change (atomic: tmp + rename)
//   state.json            what ingest needs to resume after a restart (rewritten)
//   t/<n>.<rev>.json      a sealed turn, written once and never rewritten
//   t/<n>.<rev>.text.json its search text, written with it
//   blobs/<hash>          tool input/output text, immutable, written if absent
//   snap/<sha1>.gz        a file's content before/after an edit (change-review D4), gzipped, written if absent, never served
//   live.json             the unsealed last turn (rewritten; removed once sealed)
//   live.msgs.json        raw messages of the last turn (rewritten)
//   agents/<agent>/       one directory per agent (subagent-view D5), the same layout under its own seq:
//     state.json          {state, info}: the agent's SessionState and its summary fields (the authority)
//     t/<k>.<rev>.json    a sealed run, written once, and its .text.json
//     live.json, live.msgs.json   the unsealed run and its raw messages
//                         an agent's tool input/output and change blobs and snapshots land in the session's blobs/ and snap/
//   status.json           the session's last status report (session-status D5), rewritten, mode 0600 (it holds the account's email);
//                         independent of the files above: a session can have one before its first push
//
// A turn's rev is the session seq at which it last changed, so a sealed turn
// that is later rewritten (resync, compaction) lands in a NEW file; the index
// points at the current rev and old revs stay valid. Writes go blobs, sealed
// turns, live files, state.json, index.json, so a crash leaves state.json (the
// authority; index.json is regenerated from it) pointing only at files that exist.
import { access, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { gunzip, gzip } from 'node:zlib'
import { promisify } from 'node:util'
import { join } from 'node:path'
import type { AgentCounts, AgentIndex, AgentSummary, EditedFile, IngestBody, IngestResult, SessionIndex, Turn, TurnText } from '../shared/model.ts'
import type { AgentPushBody, AgentPushResult, SessionMessage } from '../shared/messages.ts'
import { analyzeTurn } from './text.ts'
import { readEditedMarkdown } from './files.ts'
import { applyIngest, buildIndex, newState, promptKey, withImages, type AgentEdits, type ImageUpdate, type SessionState, type TurnRecord, type Writes } from './ingest.ts'
import { attachmentLabel } from '../shared/attachment-block.ts'
import { oneLine } from './turns.ts'
import { isTranscript } from './transcript-images.ts'
import {
  AGENTS_LIST_MAX, agentIndex, applyAgentPush, countAgents, isAgentId, lookupOf, summaries, summarize, turnResolver,
  type AgentInfo, type AgentRec, type AgentTable,
} from './agents.ts'

export const defaultSessionsRoot = () => join(homedir(), '.claude', 'markdown-preview', 'sessions')

const gz = promisify(gzip)
const gunz = promisify(gunzip)
const EMPTY_SHA = 'da39a3ee5e6b4b0d3255bfef95601890afd80709' // sha1('')

const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/
const HASH = /^[0-9a-f]{40}$/
export const isSessionId = (id: unknown): id is string => typeof id === 'string' && ID.test(id)

export interface StoreOptions {
  /** sessions root; default ~/.claude/markdown-preview/sessions */
  root?: string
  /** sealed turns kept in memory across all sessions; default 50 */
  lru?: number
}

interface Loaded {
  state: SessionState
  fresh: boolean
  blobs: Set<string>
  snaps: Set<string>
  /** serializes every write of the session, the main conversation's and its agents' */
  queue: Promise<unknown>
  /** the session's agents, read from disk on first use (D5) */
  agents?: Promise<AgentTable>
}

/** What an image lookup needs of a turn's record (terminal-prompt-images D6). */
export interface TurnLine { n: number; rev: number; sealed: boolean; /** the index line of the prompt */ line: string; images: boolean }

/** What an agent push did, for the routes: the answer, the summary after it and what pages must be told. */
export interface AgentIngest {
  result: AgentPushResult
  /** the agent's summary after the push (set on a 200) */
  summary?: AgentSummary
  /** the summary differs from before the push: send an `agent` event */
  summaryChanged?: true
  /** `index.files` differs: send an `index` event */
  filesChanged?: true
  /** `index.agents` differs: send an `index` event */
  countsChanged?: true
  /** an edit or Bash call of the agent became done or failed (the `worktree` hint) */
  touched?: true
}


let tmpCounter = 0
async function writeAtomic(path: string, data: string | Buffer) {
  const tmp = `${path}.${process.pid}.${tmpCounter++}.tmp`
  await writeFile(tmp, data)
  await rename(tmp, path)
}
const exists = (p: string) => access(p).then(() => true, () => false)
async function writeIfAbsent(path: string, data: string | Buffer) {
  if (!(await exists(path))) await writeAtomic(path, data)
}
const readJson = async <T>(path: string): Promise<T | undefined> => {
  try { return JSON.parse(await readFile(path, 'utf8')) as T } catch { return undefined }
}

export class SessionStore {
  readonly root: string
  private lruMax: number
  private sessions = new Map<string, Promise<Loaded>>()
  private cache = new Map<string, Turn>()
  private textCache = new Map<string, TurnText>()
  /** sessions whose mod pushed (main or agent) since this store was made: an agent stored as running is `unknown` until then */
  private pushed = new Set<string>()

  constructor(opts: StoreOptions = {}) {
    this.root = opts.root ?? defaultSessionsRoot()
    this.lruMax = opts.lru ?? 50
  }

  dir(id: string) { return join(this.root, id) }

  /** Ids of the sessions on disk. */
  async list(): Promise<string[]> {
    const names = await readdir(this.root).catch(() => [] as string[])
    return names.filter(n => ID.test(n))
  }

  /** Whether the session exists in memory or on disk. */
  async has(id: string): Promise<boolean> {
    if (!isSessionId(id)) return false
    return this.sessions.has(id) || exists(join(this.dir(id), 'state.json'))
  }

  /** The session's last status report as stored (the raw JSON: the caller validates it); undefined when there is none. */
  async readStatus(id: string): Promise<unknown | undefined> {
    if (!isSessionId(id)) return undefined
    return readJson<unknown>(join(this.dir(id), 'status.json'))
  }

  /** Store the session's status report, replacing the previous one (atomic, mode 0600). */
  async writeStatus(id: string, report: unknown): Promise<void> {
    if (!isSessionId(id)) return
    const dir = this.dir(id)
    await mkdir(dir, { recursive: true })
    const path = join(dir, 'status.json')
    const tmp = `${path}.${process.pid}.${tmpCounter++}.tmp`
    await writeFile(tmp, JSON.stringify(report), { mode: 0o600 })
    await rename(tmp, path)
  }

  /** Has the session's mod pushed since this daemon started? */
  isLive(id: string): boolean { return this.pushed.has(id) }

  /** Apply a push (serialized per session) and persist it. */
  async ingest(body: IngestBody): Promise<IngestResult> {
    if (!isSessionId(body?.session)) return { status: 400, error: 'bad session id' }
    this.pushed.add(body.session)
    const l = await this.load(body.session)
    const run = l.queue.then(async () => {
      // the session's agents are loaded before the push is applied: notice turns are recognized against them (D12)
      const table = await this.table(l)
      const files = JSON.stringify(this.filesOf(l, table))
      const reported = typeof body.transcript === 'string' && body.transcript !== l.state.transcript && await isTranscript(body.transcript, body.session)
      const { result, writes } = applyIngest(l.state, body, this.root, lookupOf(table))
      if (reported && result.status === 200) { l.state.transcript = body.transcript; writes.dirty = true }
      // a link to an agent can move that agent's edits to another turn: `index.files` changes with no change of the main index's own
      if (result.status === 200 && !result.changed.index && JSON.stringify(this.filesOf(l, table)) !== files) result.changed.index = true
      if (writes.dirty) await this.persist(l, writes, table)
      return result
    })
    l.queue = run.catch(() => {})
    return run
  }

  /**
   * Apply an agent push (serialized with the session's other writes) and persist it. The session's own seq never moves (D4). A session the
   * daemon has never been pushed is `404 unknown session`: the main push creates it first.
   */
  async ingestAgent(body: AgentPushBody): Promise<AgentIngest> {
    if (!isSessionId(body?.session)) return { result: { status: 400, error: 'bad session id' } }
    if (!isAgentId(body.agent)) return { result: { status: 400, error: 'bad agent id' } }
    if (!(await this.knows(body.session))) return { result: { status: 404, error: 'unknown session' } }
    this.pushed.add(body.session)
    const l = await this.load(body.session)
    const run = l.queue.then(async (): Promise<AgentIngest> => {
      const table = await this.table(l)
      const before = table.get(body.agent)
      const turnOf0 = turnResolver(l.state.records, table)
      const sumBefore = before && JSON.stringify(summarize(before, true, turnOf0))
      const counts = JSON.stringify(countAgents(table, true))
      const files = JSON.stringify(this.filesOf(l, table))
      const o = applyAgentPush(table, body, Date.now(), this.root)
      if (!o.rec || o.result.status !== 200) return { result: o.result }
      if (o.writes) await this.persistAgent(l, o.rec, o.writes)
      const summary = summarize(o.rec, true, turnResolver(l.state.records, table))
      const out: AgentIngest = { result: o.result, summary }
      if (JSON.stringify(summary) !== sumBefore) out.summaryChanged = true
      if (JSON.stringify(countAgents(table, true)) !== counts) out.countsChanged = true
      if (JSON.stringify(this.filesOf(l, table)) !== files) {
        out.filesChanged = true
        await writeAtomic(join(this.dir(l.state.id), 'index.json'), JSON.stringify(buildIndex(l.state, this.agentEdits(l, table))))
      }
      if (o.touched) out.touched = true
      return out
    })
    l.queue = run.catch(() => {})
    return run
  }

  /**
   * Put images found in the transcript on their turns (terminal-prompt-images D5), queued with the session's writes: one seq bump, a new
   * rev for each changed turn (a sealed turn is immutable per rev), persisted. A turn whose prompt changed or that has images is skipped.
   */
  async setImages(id: string, updates: readonly ImageUpdate[]): Promise<{ seq: number; turns: number[] } | undefined> {
    const l = await this.get(id)
    if (!l) return undefined
    const run = l.queue.then(async () => {
      const table = await this.table(l)
      const s = l.state
      const todo: { rec: TurnRecord; turn: Turn; u: ImageUpdate }[] = []
      for (const u of updates) {
        const rec = s.records[u.n - 1]
        if (!rec || rec.images || !u.list.length) continue
        const turn = rec.sealed ? await this.sealedTurn(id, u.n, rec.rev) : s.live
        if (turn && turn.n === u.n && promptKey(turn.prompt) === u.key) todo.push({ rec, turn, u })
      }
      if (!todo.length) return undefined
      s.pushSeq ??= s.seq // the mod still holds this one: its next push must not be refused
      s.seq++
      const writes: Writes = { dirty: true, blobs: new Map(), snaps: new Map(), sealed: [] }
      for (const { rec, turn, u } of todo) {
        const next = withImages({ ...turn, rev: s.seq }, u.list)
        rec.rev = s.seq
        rec.images = { key: u.key, list: u.list }
        rec.attachments = next.attachments!.length
        rec.prompt = oneLine(next.prompt || attachmentLabel(next.attachments!), 400)
        if (rec.sealed) writes.sealed.push({ turn: next, text: analyzeTurn(next).text })
        else s.live = next
      }
      await this.persist(l, writes, table)
      return { seq: s.seq, turns: todo.map(t => t.u.n) }
    })
    l.queue = run.catch(() => {})
    return run
  }

  async records(id: string): Promise<TurnLine[]> {
    const l = await this.get(id)
    return l ? l.state.records.map(r => ({ n: r.n, rev: r.rev, sealed: r.sealed, line: r.prompt, images: !!r.images })) : []
  }

  async transcriptOf(id: string): Promise<string | undefined> {
    return (await this.get(id))?.state.transcript
  }

  async index(id: string): Promise<SessionIndex | undefined> {
    const l = await this.get(id)
    return l && buildIndex(l.state, this.agentEdits(l, await this.table(l)))
  }

  /** The pushed options and workspace alone: cheap enough for every key of the composer's nvim. */
  async config(id: string): Promise<{ options: Record<string, unknown>; workspace?: string } | undefined> {
    const l = await this.get(id)
    return l && { options: l.state.options, workspace: l.state.meta?.workspace }
  }

  // ---- agents (subagent-view D5, D6)

  /** The agents of a session by start, all of them; each status as served (`unknown` until the session's mod pushed). */
  async agents(id: string): Promise<AgentSummary[]> {
    const l = await this.get(id)
    return l ? summaries(await this.table(l), l.state.records, this.pushed.has(id)) : []
  }

  /** The list `GET agents` serves: the newest `AGENTS_LIST_MAX` by start. */
  async agentList(id: string): Promise<{ agents: AgentSummary[]; truncated?: true } | undefined> {
    const l = await this.get(id)
    if (!l) return undefined
    const all = summaries(await this.table(l), l.state.records, this.pushed.has(id))
    return all.length > AGENTS_LIST_MAX ? { agents: all.slice(-AGENTS_LIST_MAX), truncated: true } : { agents: all }
  }

  async agentCounts(id: string): Promise<AgentCounts> {
    const l = await this.get(id)
    return l ? countAgents(await this.table(l), this.pushed.has(id)) : { total: 0, running: 0 }
  }

  async agentSummary(id: string, agent: string): Promise<AgentSummary | undefined> {
    const x = await this.agentIndex(id, agent)
    if (!x) return undefined
    const { runList: _runs, ...summary } = x
    return summary
  }

  /** `a/<id>`: the summary and one index line per run; undefined for an agent the session does not have. */
  async agentIndex(id: string, agent: string): Promise<AgentIndex | undefined> {
    if (!isAgentId(agent)) return undefined
    const l = await this.get(id)
    if (!l) return undefined
    const table = await this.table(l)
    const rec = table.get(agent)
    return rec && agentIndex(rec, this.pushed.has(id), turnResolver(l.state.records, table))
  }

  /** A run of an agent: the live one from memory, a sealed one from the LRU or disk. With `rev`, that revision if it is on disk. */
  async agentRun(id: string, agent: string, k: number, rev?: number): Promise<Turn | undefined> {
    if (!isAgentId(agent)) return undefined
    const l = await this.get(id)
    const rec = l && (await this.table(l)).get(agent)
    const r = rec?.state.records[k - 1]
    if (!rec || !r) return undefined
    if (rev === undefined || rev === r.rev) return r.sealed ? this.sealedRun(id, agent, k, r.rev) : rec.state.live
    return this.sealedRun(id, agent, k, rev)
  }

  /** The search text of a sealed run (written beside it; nothing searches it yet). */
  async agentRunText(id: string, agent: string, k: number, rev: number): Promise<TurnText | undefined> {
    if (!isSessionId(id) || !isAgentId(agent)) return undefined
    return readJson<TurnText>(join(this.dir(id), 'agents', agent, 't', `${k}.${rev}.text.json`))
  }

  /** The runs of an agent as `Turn`s (live ones too), for the per-agent change routes. */
  async agentRuns(id: string, agent: string): Promise<Turn[]> {
    const idx = await this.agentIndex(id, agent)
    const out: Turn[] = []
    for (const r of idx?.runList ?? []) { const t = await this.agentRun(id, agent, r.n); if (t) out.push(t) }
    return out
  }

  /** A turn: the live one from memory, a sealed one from the LRU or disk. With `rev`, that revision if it is on disk. */
  async turn(id: string, n: number, rev?: number): Promise<Turn | undefined> {
    const l = await this.get(id)
    const rec = l?.state.records[n - 1]
    if (!l || !rec) return undefined
    if (rev === undefined || rev === rec.rev) {
      if (!rec.sealed) return l.state.live
      return this.sealedTurn(id, n, rec.rev)
    }
    return this.sealedTurn(id, n, rev)
  }

  /** A sealed turn for a walk over many (composer-sources D3): from the LRU when there, never added to it. */
  async peekTurn(id: string, n: number, rev: number): Promise<Turn | undefined> {
    if (!isSessionId(id)) return undefined
    return this.cache.get(`${id}/${n}.${rev}`) ?? readJson<Turn>(join(this.dir(id), 't', `${n}.${rev}.json`))
  }

  /** Per-kind plain text of a turn (live: computed now; sealed: cached next to its file). */
  async turnText(id: string, n: number, rev?: number): Promise<TurnText | undefined> {
    const l = await this.get(id)
    const rec = l?.state.records[n - 1]
    if (!l || !rec) return undefined
    if (!rec.sealed && (rev === undefined || rev === rec.rev)) return l.state.live && analyzeTurn(l.state.live).text
    const r = rev ?? rec.rev
    const key = `${id}/${n}.${r}`
    const hit = this.textCache.get(key)
    if (hit) return hit
    const text = await readJson<TurnText>(join(this.dir(id), 't', `${n}.${r}.text.json`))
    if (text) this.remember(this.textCache, key, text)
    return text
  }

  /** A tool input/output blob of the session. */
  async blob(id: string, hash: string): Promise<Buffer | undefined> {
    if (!isSessionId(id) || !HASH.test(hash)) return undefined
    return readFile(join(this.dir(id), 'blobs', hash)).catch(() => undefined)
  }

  /** A file snapshot a change names (D4): its text; undefined when it was never stored. The empty file needs none. */
  async snap(id: string, hash: string): Promise<string | undefined> {
    if (!isSessionId(id) || !HASH.test(hash)) return undefined
    if (hash === EMPTY_SHA) return ''
    try { return (await gunz(await readFile(join(this.dir(id), 'snap', `${hash}.gz`)))).toString('utf8') } catch { return undefined }
  }

  async files(id: string): Promise<EditedFile[]> {
    return (await this.index(id))?.files ?? []
  }

  /** Content of a Markdown file Claude edited in the session; undefined for anything else. */
  async readEditedMarkdown(id: string, path: string): Promise<string | undefined> {
    return readEditedMarkdown(await this.files(id), path)
  }

  // ---- internals
  private async get(id: string): Promise<Loaded | undefined> {
    return (await this.has(id)) ? this.load(id) : undefined
  }

  private load(id: string): Promise<Loaded> {
    let p = this.sessions.get(id)
    if (!p) {
      p = this.read(id)
      this.sessions.set(id, p)
      p.catch(() => this.sessions.delete(id))
    }
    return p
  }

  private async read(id: string): Promise<Loaded> {
    const dir = this.dir(id)
    const saved = await readJson<Omit<SessionState, 'tail' | 'live'>>(join(dir, 'state.json'))
    if (!saved) return { state: newState(id), fresh: true, blobs: new Set(), snaps: new Set(), queue: Promise.resolve() }
    const state: SessionState = {
      ...saved,
      tail: (await readJson<SessionMessage[]>(join(dir, 'live.msgs.json'))) ?? [],
      live: await readJson<Turn>(join(dir, 'live.json')),
    }
    return { state, fresh: false, blobs: new Set(), snaps: new Set(), queue: Promise.resolve() }
  }

  private async persist(l: Loaded, w: Writes, table: AgentTable) {
    const { state } = l
    const dir = this.dir(state.id)
    if (l.fresh) {
      // no state.json: whatever is under t/ is from an unknown history, so its revs can't be trusted
      await rm(join(dir, 't'), { recursive: true, force: true })
      l.fresh = false
    }
    await this.writeShared(l, dir, w)
    await mkdir(join(dir, 't'), { recursive: true })
    for (const { turn, text } of w.sealed) {
      const base = join(dir, 't', `${turn.n}.${turn.rev}`)
      await writeIfAbsent(`${base}.text.json`, JSON.stringify(text))
      await writeIfAbsent(`${base}.json`, JSON.stringify(turn))
      this.remember(this.cache, `${state.id}/${turn.n}.${turn.rev}`, turn)
      this.remember(this.textCache, `${state.id}/${turn.n}.${turn.rev}`, text)
    }
    if (state.live) await writeAtomic(join(dir, 'live.json'), JSON.stringify(state.live))
    else await rm(join(dir, 'live.json'), { force: true })
    await writeAtomic(join(dir, 'live.msgs.json'), JSON.stringify(state.tail))
    const { tail: _t, live: _l, ...saved } = state
    await writeAtomic(join(dir, 'state.json'), JSON.stringify(saved))
    await writeAtomic(join(dir, 'index.json'), JSON.stringify(buildIndex(state, this.agentEdits(l, table))))
  }

  /** Is the session known: pushed to this daemon and persisted, or on disk? (A session only loaded, never pushed, is not.) */
  async knows(id: string): Promise<boolean> {
    if (!isSessionId(id)) return false
    const p = this.sessions.get(id)
    if (p) { const l = await p.catch(() => undefined); return !!l && !l.fresh }
    return exists(join(this.dir(id), 'state.json'))
  }

  private table(l: Loaded): Promise<AgentTable> {
    return (l.agents ??= this.readAgents(l.state.id))
  }

  private async readAgents(sid: string): Promise<AgentTable> {
    const table: AgentTable = new Map()
    const root = join(this.dir(sid), 'agents')
    const ids = (await readdir(root).catch(() => [] as string[])).filter(isAgentId)
    const load = async (agent: string) => {
      const dir = join(root, agent)
      const saved = await readJson<{ state: Omit<SessionState, 'tail' | 'live'>; info: AgentInfo }>(join(dir, 'state.json'))
      if (!saved?.state || !saved.info) return
      const state: SessionState = {
        ...saved.state,
        tail: (await readJson<SessionMessage[]>(join(dir, 'live.msgs.json'))) ?? [],
        live: await readJson<Turn>(join(dir, 'live.json')),
      }
      table.set(agent, { id: agent, state, info: saved.info, fresh: false })
    }
    for (let i = 0; i < ids.length; i += 16) await Promise.all(ids.slice(i, i + 16).map(load))
    return table
  }

  /** The edits of every agent's runs, each attributed to the agent's main turn (the newest turn while its link is not known yet). */
  private agentEdits(l: Loaded, table: AgentTable): AgentEdits[] {
    if (!table.size || !l.state.records.length) return []
    const turnOf = turnResolver(l.state.records, table)
    const out: AgentEdits[] = []
    const recs = [...table.values()].sort((a, b) => a.info.startedAt - b.info.startedAt || (a.id < b.id ? -1 : 1))
    for (const r of recs) {
      const editPaths = r.state.records.flatMap(x => x.editPaths)
      if (editPaths.length) out.push({ agent: r.id, turn: turnOf(r) ?? l.state.records.length, editPaths })
    }
    return out
  }

  private filesOf(l: Loaded, table: AgentTable): EditedFile[] {
    return buildIndex(l.state, this.agentEdits(l, table)).files
  }

  private async writeShared(l: Loaded, dir: string, w: Writes) {
    await mkdir(join(dir, 'blobs'), { recursive: true })
    for (const [hash, text] of w.blobs) {
      if (l.blobs.has(hash)) continue
      await writeIfAbsent(join(dir, 'blobs', hash), text)
      l.blobs.add(hash)
    }
    if (w.snaps.size) await mkdir(join(dir, 'snap'), { recursive: true })
    for (const [hash, text] of w.snaps) {
      if (l.snaps.has(hash)) continue
      const file = join(dir, 'snap', `${hash}.gz`)
      if (!(await exists(file))) await writeAtomic(file, await gz(text))
      l.snaps.add(hash)
    }
  }

  private async persistAgent(l: Loaded, rec: AgentRec, w: Writes) {
    const { state } = rec
    const sid = l.state.id
    const dir = this.dir(sid)
    const adir = join(dir, 'agents', rec.id)
    if (rec.fresh) {
      // no state.json: whatever is under its t/ is from an unknown history, so its revs can't be trusted
      await rm(join(adir, 't'), { recursive: true, force: true })
      rec.fresh = false
    }
    await this.writeShared(l, dir, w)
    await mkdir(join(adir, 't'), { recursive: true })
    for (const { turn, text } of w.sealed) {
      const base = join(adir, 't', `${turn.n}.${turn.rev}`)
      await writeIfAbsent(`${base}.text.json`, JSON.stringify(text))
      await writeIfAbsent(`${base}.json`, JSON.stringify(turn))
      this.remember(this.cache, `${sid}/a/${rec.id}/${turn.n}.${turn.rev}`, turn)
    }
    if (state.live) await writeAtomic(join(adir, 'live.json'), JSON.stringify(state.live))
    else await rm(join(adir, 'live.json'), { force: true })
    await writeAtomic(join(adir, 'live.msgs.json'), JSON.stringify(state.tail))
    const { tail: _t, live: _l, ...saved } = state
    await writeAtomic(join(adir, 'state.json'), JSON.stringify({ v: 1, state: saved, info: rec.info }))
  }

  private async sealedRun(id: string, agent: string, k: number, rev: number): Promise<Turn | undefined> {
    const key = `${id}/a/${agent}/${k}.${rev}`
    const hit = this.cache.get(key)
    if (hit) return hit
    const turn = await readJson<Turn>(join(this.dir(id), 'agents', agent, 't', `${k}.${rev}.json`))
    if (turn) this.remember(this.cache, key, turn)
    return turn
  }

  private async sealedTurn(id: string, n: number, rev: number): Promise<Turn | undefined> {
    const key = `${id}/${n}.${rev}`
    const hit = this.cache.get(key)
    if (hit) return hit
    const turn = await readJson<Turn>(join(this.dir(id), 't', `${n}.${rev}.json`))
    if (turn) this.remember(this.cache, key, turn)
    return turn
  }

  private remember<T>(m: Map<string, T>, key: string, v: T) {
    m.delete(key)
    m.set(key, v)
    while (m.size > this.lruMax) m.delete(m.keys().next().value!)
  }
}
