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
import type { EditedFile, IngestBody, IngestResult, SessionIndex, Turn, TurnText } from '../shared/model.ts'
import type { SessionMessage } from '../shared/messages.ts'
import { analyzeTurn } from './text.ts'
import { readEditedMarkdown } from './files.ts'
import { applyIngest, buildIndex, newState, type SessionState, type Writes } from './ingest.ts'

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
  queue: Promise<unknown>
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

  /** Apply a push (serialized per session) and persist it. */
  async ingest(body: IngestBody): Promise<IngestResult> {
    if (!isSessionId(body?.session)) return { status: 400, error: 'bad session id' }
    const l = await this.load(body.session)
    const run = l.queue.then(async () => {
      const { result, writes } = applyIngest(l.state, body, this.root)
      if (writes.dirty) await this.persist(l, writes)
      return result
    })
    l.queue = run.catch(() => {})
    return run
  }

  async index(id: string): Promise<SessionIndex | undefined> {
    const l = await this.get(id)
    return l && buildIndex(l.state)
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

  private async persist(l: Loaded, w: Writes) {
    const { state } = l
    const dir = this.dir(state.id)
    if (l.fresh) {
      // no state.json: whatever is under t/ is from an unknown history, so its revs can't be trusted
      await rm(join(dir, 't'), { recursive: true, force: true })
      l.fresh = false
    }
    await mkdir(join(dir, 'blobs'), { recursive: true })
    await mkdir(join(dir, 't'), { recursive: true })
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
    await writeAtomic(join(dir, 'index.json'), JSON.stringify(buildIndex(state)))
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
