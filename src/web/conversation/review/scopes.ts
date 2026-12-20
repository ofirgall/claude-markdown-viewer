// The review's four scopes (change-review U2, U5, U9): where each gets its file list and its hunks, behind one interface so
// the view renders them all alike. A file's answer is kept only when its signature changed, so an unchanged file keeps
// its DOM across refreshes; a changed one drops its viewed mark.
import { batch, createSignal, untrack, type Accessor } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import type {
  AgentChanges, DiffStatus, EditEntry, FileChanges, FileDiff, GitFileDiff, Hunk, NetWhy, TurnFileChanges, WorktreeSummary,
} from '../../../shared/model'
import type { ChangeResult, ChangesClient } from '../data/changes'
import type { Session } from '../data/session'
import { signature } from './model'
import { agentOfKey, fileKey, gitBase, keepAnswer, lastAnswer, setViewedMark, turnOf, viewedSig, type ScopeKey } from './state'

/** A file as the list shows it, before its hunks are known. */
export interface ListFile {
  path: string
  oldPath?: string
  status?: DiffStatus
  /** -1: not counted (an untracked file over the read limit) */
  add?: number
  del?: number
  binary?: true
  /** session scope, before the file is fetched: how many edits in which turns */
  edits?: number
  turns?: number[]
}

/** One diff of a file: its net change, one edit, or one turn's change (session scope). */
export interface Part {
  key: string
  /** a heading over the diff (an edit's tool, a turn's number) */
  label?: string
  status: DiffStatus
  add: number
  del: number
  hunks: Hunk[]
  located: boolean
  truncated?: { lines: number }
  omitted?: true
  expandable?: boolean
  binary?: true
  /** the edit this diff is (markers, "show in conversation") */
  edit?: EditEntry
  /** the turn of the edit, or of a session scope's per-turn part */
  n?: number
  /** the call "show in conversation" goes to (the edit's, or a turn's first edit of the file) */
  call?: string
}

export interface FileData {
  path: string
  oldPath?: string
  status: DiffStatus
  add: number
  del: number
  binary?: true
  /** the net change (turn, session) or the file's diff (git); null with `netWhy` when not known */
  net: Part | null
  netWhy?: NetWhy
  outside?: true
  /** the individual edits in order (turn), or each turn's change (session) */
  edits: Part[]
  /** session scope: each turn's counts ("By turn") */
  byTurn?: { n: number; add: number; del: number }[]
  /** the diff was asked for in full and is still cut: beyond the hard cap */
  beyondCap?: boolean
  sig: string
}

export type FileState = { state: 'loading' } | { state: 'error'; message: string; unavailable?: boolean } | { state: 'ready'; data: FileData }

export interface ListState {
  state: 'loading' | 'ready' | 'unavailable' | 'error'
  files: ListFile[]
  /** why the list is unavailable or failed (shown with a retry) */
  message?: string
  /** a 404 on the scope's first request: a host that does not forward the change routes */
  notServed?: boolean
  base?: { sha: string; label: string }
  root?: string
  total?: number
  truncated?: true
  /** when the git summary was fetched (Date.now()) */
  fetchedAt?: number
}

export interface ScopeModel {
  readonly key: ScopeKey
  list: Accessor<ListState>
  file(path: string): FileState | undefined
  /** the file is near the view: fetch its hunks if the scope fetches per file and they are not here */
  want(path: string): void
  /** it left the view: a fetch that has not started is dropped */
  unwant(path: string): void
  /** "show full": the file's diff up to the hard cap */
  showFull(path: string): Promise<void>
  /** an edit (or net) the answer left out: fetch the file alone */
  loadOmitted(path: string): Promise<void>
  /** the full-context hunks of one part (U10), fetched once per file and answer */
  fullContext(path: string, part: string): Promise<Hunk[] | null>
  /** fetch again: the list and the files near the view (U9) */
  refresh(): Promise<void>
  /** fetch these files again (their entry changed) */
  refreshFiles(paths: string[]): void
  dispose(): void
}

const notServed = (r: ChangeResult<unknown>) => !r.ok && r.kind === 'unavailable'
const failMessage = (r: ChangeResult<unknown>) => (r.ok ? '' : r.kind === 'unavailable' ? 'The review is not available through this app version.' : r.message)
const NET_WHY: Record<NetWhy, string> = {
  unknown: 'the file’s content before or after was not recorded',
  'too-large': 'the file is larger than the 1 MB the daemon keeps',
  'too-different': 'the change is too large to compute',
}
export const netWhyText = (w: NetWhy | undefined): string => NET_WHY[w ?? 'unknown']

const partOfDiff = (key: string, d: FileDiff, extra: Partial<Part> = {}): Part => ({
  key, status: d.status, add: d.add, del: d.del, hunks: d.hunks, located: true,
  ...(d.truncated ? { truncated: d.truncated } : {}), ...(d.omitted ? { omitted: true } : {}),
  ...(d.expandable ? { expandable: true } : {}), ...(d.binary ? { binary: true } : {}), ...extra,
})
const partOfEdit = (e: EditEntry, status: DiffStatus, n?: number): Part => ({
  key: `e:${e.call}`, label: e.tool, status, add: e.add, del: e.del, hunks: e.hunks ?? [], located: e.located,
  ...(e.truncated ? { truncated: e.truncated } : {}), ...(e.omitted ? { omitted: true } : {}),
  ...(e.expandable ? { expandable: true } : {}), edit: e, call: e.call, ...(n !== undefined ? { n } : {}),
})

const sigOf = (d: Omit<FileData, 'sig'>): string =>
  [signature({ status: d.status, add: d.add, del: d.del, hunks: d.net?.hunks ?? null }), d.netWhy ?? '', d.outside ? 'o' : '',
    ...d.edits.map(e => `${e.key}:${e.omitted ? 'x' : ''}${signature(e)}`)].join('§')

export function fromTurnFile(f: TurnFileChanges, n?: number): FileData {
  const d: Omit<FileData, 'sig'> = {
    path: f.path, status: f.status, add: f.add, del: f.del,
    net: f.net ? partOfDiff('net', f.net) : null, ...(f.netWhy ? { netWhy: f.netWhy } : {}), ...(f.outside ? { outside: true } : {}),
    edits: f.edits.map(e => partOfEdit(e, f.status, n)),
  }
  return { ...d, beyondCap: !!f.net?.truncated, sig: sigOf(d) }
}

export function fromFileChanges(c: FileChanges): FileData {
  const first = c.turns[0]
  const status: DiffStatus = c.session?.status ?? first?.status ?? 'modified'
  const edits: Part[] = []
  for (const t of c.turns) {
    if (t.net) edits.push(partOfDiff(`t:${t.n}`, t.net, { label: `Turn ${t.n}`, n: t.n, ...(t.edits[0] ? { call: t.edits[0].call } : {}) }))
    else for (const e of t.edits) edits.push({ ...partOfEdit(e, t.status, t.n), label: `Turn ${t.n} · ${e.tool}` })
  }
  const add = c.session?.add ?? c.turns.reduce((s, t) => s + t.add, 0)
  const del = c.session?.del ?? c.turns.reduce((s, t) => s + t.del, 0)
  const d: Omit<FileData, 'sig'> = {
    path: c.path, status, add, del, net: c.session ? partOfDiff('net', c.session) : null,
    ...(c.sessionWhy ? { netWhy: c.sessionWhy } : {}), ...(c.outside ? { outside: true } : {}), edits,
    byTurn: c.turns.map(t => ({ n: t.n, add: t.add, del: t.del })),
  }
  return { ...d, beyondCap: !!c.session?.truncated, sig: sigOf(d) }
}

export function fromGitFile(g: GitFileDiff, entry?: ListFile): FileData {
  const d: Omit<FileData, 'sig'> = {
    path: g.path, ...(g.oldPath ? { oldPath: g.oldPath } : {}), status: g.status, add: g.add, del: g.del,
    ...(g.binary ? { binary: true } : {}), net: partOfDiff('git', g), edits: [],
  }
  if (entry && entry.add === -1) d.add = -1
  return { ...d, beyondCap: !!g.truncated, sig: sigOf(d) }
}

/**
 * An agent's changes as one list of files (subagent-view U16): a file its runs changed once keeps that run's answer; a file changed in
 * several runs lists every run's edits, with no net change (each run's net is against a different start).
 */
export function mergeAgentRuns(a: AgentChanges): TurnFileChanges[] {
  const out = new Map<string, TurnFileChanges>()
  for (const r of a.runs) for (const f of r.files) {
    const cur = out.get(f.path)
    if (!cur) { out.set(f.path, f); continue }
    const { net: _n, netWhy: _w, ...rest } = cur
    out.set(f.path, { ...rest, net: null, add: cur.add + f.add, del: cur.del + f.del, edits: [...cur.edits, ...f.edits] })
  }
  return [...out.values()]
}

interface Deps {
  session: Session
  client: ChangesClient
  /** a file's diff is about to change on screen (called before the new answer is applied): the view records its anchor */
  onChange?(path: string): void
}

/** A scope's model. Nothing is fetched until the view asks (`refresh`, `want`). */
export function createScope(key: ScopeKey, deps: Deps): ScopeModel {
  const { session, client } = deps
  const n = turnOf(key)
  const base = gitBase(key)
  /** an agent's part of a turn's review: its changes come whole from `changes/a/<id>`, as a turn's from `changes/t/<n>` */
  const agent = agentOfKey(key)
  const whole = n !== null || agent !== null
  const [list, setList] = createSignal<ListState>(lastAnswer<ListState>(`list|${key}`) ?? { state: 'loading', files: [] })
  const [files, setFiles] = createStore<Record<string, FileState>>(lastAnswer<Record<string, FileState>>(`files|${key}`) ?? {})
  const wanted = new Map<string, AbortController>()
  const full = new Set<string>() // files whose full diff was asked for
  const ctxCache = new Map<string, Promise<Hunk[] | null>>()
  let gen = 0
  let disposed = false

  const keep = () => { keepAnswer(`list|${key}`, list()); keepAnswer(`files|${key}`, { ...files }) }

  /** Apply a file's new answer: an unchanged signature changes nothing (the DOM stays); a changed one drops its viewed mark. */
  function put(path: string, d: FileData): void {
    const cur = files[path]
    if (cur?.state === 'ready' && cur.data.sig === d.sig) return
    const vk = fileKey(key, path)
    const v = viewedSig(vk)
    if (v && v !== d.sig) setViewedMark(vk, null)
    for (const k of [...ctxCache.keys()]) if (k.startsWith(`${path}|`)) ctxCache.delete(k)
    if (cur?.state === 'ready') deps.onChange?.(path)
    setFiles(path, reconcile({ state: 'ready', data: d } as FileState))
    keep()
  }
  const fail = (path: string, r: ChangeResult<unknown>) => {
    if (!r.ok && r.kind === 'cancelled') return
    // the session's list is the index's, so its first change request is a file's: a 404 there is a host that does not forward the routes
    if (key === 's' && notServed(r) && !Object.values(files).some(f => f?.state === 'ready')) {
      setList(l => ({ ...l, state: 'unavailable', message: failMessage(r), notServed: true }))
    }
    const cur = files[path]
    if (cur?.state === 'ready') return // keep the last diff on screen; the next refresh tries again
    setFiles(path, { state: 'error', message: failMessage(r) || 'Could not load this file.', unavailable: notServed(r) })
  }

  const turnRev = (k: number): number | undefined => {
    const t = session.state.index?.turns[k - 1]
    return t?.sealed ? t.rev : undefined
  }
  /** a sealed agent is asked at its rev (immutable); a running one fresh */
  const agentRev = (): number | undefined => { const s = agent ? session.agents.state.agents[agent] : undefined; return s?.sealed ? s.rev : undefined }
  /** the main turn of the agent's call: what "show in conversation" and the parts' `n` name */
  const agentTurn = (): number | undefined => (agent ? session.agents.state.agents[agent]?.turn : undefined)
  const agentFile = async (path: string, o: { full?: boolean; ctx?: 'all' } = {}): Promise<TurnFileChanges | undefined> => {
    const r = await client.agentChanges(agent!, agentRev(), { path, ...o })
    return r.ok ? mergeAgentRuns(r.data).find(f => f.path === path) : undefined
  }

  // ---- an agent's part: the same as a turn, from the agent's answer
  async function loadAgent(): Promise<void> {
    const my = ++gen
    const rev = agentRev()
    const r = await client.agentChanges(agent!, rev)
    if (disposed || my !== gen) return
    if (!r.ok) {
      if (r.kind === 'cancelled') return
      setList(l => ({ ...l, state: notServed(r) ? 'unavailable' : 'error', message: failMessage(r), notServed: notServed(r) }))
      return
    }
    const merged = mergeAgentRuns(r.data)
    const fulls = await Promise.all(merged.filter(f => full.has(f.path)).map(f => agentFile(f.path, { full: true })))
    if (disposed || my !== gen) return
    const byPath = new Map<string, TurnFileChanges>()
    for (const x of fulls) if (x) byPath.set(x.path, x)
    const k = agentTurn()
    batch(() => {
      for (const f of merged) put(f.path, fromTurnFile(byPath.get(f.path) ?? f, k))
      for (const p of Object.keys(files)) if (!merged.some(f => f.path === p)) setFiles(p, undefined!)
      setList({ state: 'ready', files: merged.map(f => ({ path: f.path, status: f.status, add: f.add, del: f.del })) })
    })
    keep()
  }

  // ---- turn scope: one answer holds the list and the hunks
  async function loadTurn(): Promise<void> {
    const my = ++gen
    const k = n!
    session.ensureLoaded(k)
    const rev = turnRev(k)
    const r = await client.turnChanges(k, rev)
    if (disposed || my !== gen) return
    if (!r.ok) {
      if (r.kind === 'cancelled') return
      setList(l => ({ ...l, state: notServed(r) ? 'unavailable' : 'error', message: failMessage(r), notServed: notServed(r) }))
      return
    }
    // files whose full diff was asked for are fetched alone again
    const fulls = await Promise.all(r.data.files.filter(f => full.has(f.path)).map(f => client.turnChanges(k, rev, { path: f.path, full: true })))
    if (disposed || my !== gen) return
    const byPath = new Map<string, TurnFileChanges>()
    for (const x of fulls) if (x.ok && x.data.files[0]) byPath.set(x.data.files[0].path, x.data.files[0])
    batch(() => {
      for (const f of r.data.files) put(f.path, fromTurnFile(byPath.get(f.path) ?? f, k))
      for (const p of Object.keys(files)) if (!r.data.files.some(f => f.path === p)) setFiles(p, undefined!)
      setList({
        state: 'ready',
        files: r.data.files.map(f => ({ path: f.path, status: f.status, add: f.add, del: f.del })),
      })
    })
    keep()
  }

  // ---- session scope: the list is the index's edited files; each file is fetched near the view
  function sessionList(): void {
    const idx = session.state.index
    const fs = idx?.files ?? []
    // a host that does not forward the routes stays said until a file's answer comes
    const notServedYet = untrack(list).notServed && !Object.values(files).some(f => f?.state === 'ready')
    setList({
      state: notServedYet ? 'unavailable' : 'ready',
      ...(notServedYet ? { notServed: true, message: untrack(list).message } : {}),
      files: fs.map(f => {
        const d = files[f.path]
        return d?.state === 'ready'
          ? { path: f.path, status: d.data.status, add: d.data.add, del: d.data.del, edits: f.edits, turns: [...f.turns] }
          : { path: f.path, edits: f.edits, turns: [...f.turns] }
      }),
    })
  }
  async function loadSessionFile(path: string, signal?: AbortSignal): Promise<void> {
    const r = await client.fileChanges(path, { signal, ...(full.has(path) ? { full: true } : {}) })
    if (disposed) return
    if (!r.ok) return fail(path, r)
    put(path, fromFileChanges(r.data))
    sessionList()
  }

  // ---- git scopes: the summary, then each file near the view
  let summarySha = ''
  async function loadGit(): Promise<void> {
    const my = ++gen
    const r = await client.gitSummary(base!)
    if (disposed || my !== gen) return
    if (!r.ok) {
      if (r.kind === 'cancelled') return
      // a failed refresh keeps the previous summary on screen with the reason
      setList(l => ({ ...l, state: l.files.length && !notServed(r) ? 'ready' : notServed(r) ? 'unavailable' : 'error', message: failMessage(r), notServed: notServed(r) }))
      return
    }
    if ('unavailable' in r.data) {
      setList({ state: 'unavailable', files: [], message: r.data.message || r.data.unavailable, fetchedAt: Date.now() })
      return
    }
    const s = r.data as WorktreeSummary
    const prev = new Map(list().files.map(f => [f.path, f]))
    summarySha = s.base.sha
    const changed: string[] = []
    for (const f of s.files) {
      const p = prev.get(f.path)
      if (!p || p.add !== f.add || p.del !== f.del || p.status !== f.status || p.oldPath !== f.oldPath) changed.push(f.path)
    }
    batch(() => {
      setList({
        state: 'ready', files: s.files.map(f => ({ ...f })), base: { sha: s.base.sha, label: s.base.label }, root: s.root,
        total: s.total, ...(s.truncated ? { truncated: true } : {}), fetchedAt: Date.now(),
      })
      for (const p of Object.keys(files)) if (!s.files.some(f => f.path === p)) setFiles(p, undefined!)
    })
    keep()
    // a changed entry is fetched again, and so is every file near the view (equal counts can hide a different diff)
    for (const p of new Set([...changed.filter(p => files[p]), ...wanted.keys()])) void loadGitFile(p)
  }
  async function loadGitFile(path: string, signal?: AbortSignal): Promise<void> {
    const r = await client.gitFile(base!, path, { signal, ...(full.has(path) ? { full: true } : {}) })
    if (disposed) return
    if (!r.ok) return fail(path, r)
    if (summarySha && r.data.base?.sha && r.data.base.sha !== summarySha) { summarySha = r.data.base.sha; void loadGit() } // the base moved (D6)
    put(path, fromGitFile(r.data, list().files.find(f => f.path === path)))
  }

  const fetchFile = (path: string, signal?: AbortSignal): Promise<void> =>
    key === 's' ? loadSessionFile(path, signal) : base ? loadGitFile(path, signal) : agent ? loadAgent() : loadTurn()

  return {
    key,
    list,
    file: path => files[path],
    want(path) {
      if (whole || wanted.has(path)) return
      const ctl = new AbortController()
      wanted.set(path, ctl)
      if (files[path]?.state === 'ready') return // the last answer shows; a refresh updates it
      if (!files[path]) setFiles(path, { state: 'loading' })
      void fetchFile(path, ctl.signal)
    },
    unwant(path) {
      const c = wanted.get(path)
      if (!c) return
      wanted.delete(path)
      c.abort()
      if (files[path]?.state === 'loading') setFiles(path, undefined!)
    },
    async showFull(path) {
      full.add(path)
      if (agent) {
        const f = await agentFile(path, { full: true })
        if (f) put(path, fromTurnFile(f, agentTurn()))
        return
      }
      if (n !== null) {
        const r = await client.turnChanges(n, turnRev(n), { path, full: true })
        if (r.ok && r.data.files[0]) put(path, fromTurnFile(r.data.files[0], n))
        return
      }
      await fetchFile(path)
    },
    async loadOmitted(path) {
      if (agent) {
        const f = await agentFile(path)
        if (f) put(path, fromTurnFile(f, agentTurn()))
        return
      }
      if (n === null) return void (await fetchFile(path))
      const r = await client.turnChanges(n, turnRev(n), { path })
      if (r.ok && r.data.files[0]) put(path, fromTurnFile(r.data.files[0], n))
    },
    fullContext(path, part) {
      const k = `${path}|${part}`
      let p = ctxCache.get(k)
      if (p) return p
      p = (async (): Promise<Hunk[] | null> => {
        if (base) {
          const r = await client.gitFile(base, path, { ctx: 'all' })
          return r.ok && !r.data.truncated ? r.data.hunks : null
        }
        const pick = (f: TurnFileChanges | undefined, which: string): Hunk[] | null => {
          if (!f) return null
          if (which === 'net') return f.net && !f.net.truncated ? f.net.hunks : null
          const e = f.edits.find(x => `e:${x.call}` === which)
          return e?.hunks && !e.truncated ? e.hunks : null
        }
        if (agent) return pick(await agentFile(path, { ctx: 'all' }), part)
        if (key === 's') {
          if (part === 'net') {
            const r = await client.fileChanges(path, { ctx: 'all' })
            return r.ok && r.data.session && !r.data.session.truncated ? r.data.session.hunks : null
          }
          const d = files[path]
          const pt = d?.state === 'ready' ? d.data.edits.find(e => e.key === part) : undefined
          if (!pt?.n) return null
          const r = await client.turnChanges(pt.n, turnRev(pt.n), { path, ctx: 'all' })
          return r.ok ? pick(r.data.files[0], part.startsWith('t:') ? 'net' : part) : null
        }
        const r = await client.turnChanges(n!, turnRev(n!), { path, ctx: 'all' })
        return r.ok ? pick(r.data.files[0], part) : null
      })()
      ctxCache.set(k, p)
      void p.then(v => { if (v === null) ctxCache.delete(k) })
      return p
    },
    async refresh() {
      if (agent) return loadAgent()
      if (n !== null) return loadTurn()
      if (base) return loadGit()
      sessionList()
      await Promise.all([...wanted.keys()].map(p => loadSessionFile(p)))
    },
    refreshFiles(paths) {
      if (key === 's') sessionList()
      for (const p of paths) if (wanted.has(p) || files[p]) void fetchFile(p)
    },
    dispose() { disposed = true; for (const c of wanted.values()) c.abort(); wanted.clear() },
  }
}
