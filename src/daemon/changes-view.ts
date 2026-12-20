// Assembling the change answers (change-review D3, D4, D6, D8, D12): a turn's changes per file, and a file's changes across
// the session. Pure over a `ChangeSource`; the HTTP side is changes-routes.ts.
import type {
  AgentChanges, EditChange, EditEntry, EditedFile, FileChanges, FileDiff, Hunk, NetWhy, Turn, TurnChanges, TurnFileChanges,
} from '../shared/model.ts'
import { EDIT_TOOLS } from './files.ts'
import { EMPTY, LIMITS, countHunks, cutHunks, diffText, extractChange, hunkLines, validHunks } from './changes.ts'

export interface ChangeSource {
  turn(n: number, rev?: number): Promise<Turn | undefined>
  blob(hash: string): Promise<string | undefined>
  snap(hash: string): Promise<string | undefined>
  /** the agents attributed to main turn `n` (subagent-view D9) with their runs; absent: the source knows no agents */
  agents?(n: number): Promise<{ agent: string; runs: Turn[] }[]>
}

export interface ChangeOpts {
  /** the whole file as context (D12) */
  ctx?: 'all'
  /** the per-file limit and, with `path`, the answer budget raised to the hard cap (D8) */
  full?: boolean
  /** only this file */
  path?: string
}

/** Lines of hunks an answer may still carry. */
class Budget {
  left: number
  constructor(left: number) { this.left = left }
  /** hunks cut to what the file limit and the budget allow; `omitted` when none is left */
  take(hunks: Hunk[], limit: number): { hunks: Hunk[]; truncated?: { lines: number }; omitted?: true } {
    if (this.left <= 0 && hunks.length) return { hunks: [], omitted: true }
    const out = cutHunks(hunks, Math.min(limit, this.left))
    this.left -= hunkLines(out.hunks)
    return out
  }
}

const isEditChange = (v: unknown): v is EditChange => {
  const c = v as EditChange | null
  return !!c && typeof c === 'object' && c.v === 1 && typeof c.path === 'string' && typeof c.call === 'string' &&
    !!validHunks(c.hunks) && Number.isInteger(c.add) && Number.isInteger(c.del) && (c.status === 'added' || c.status === 'modified')
}

/** The turn's edit changes in call order: recorded ones from their blob; reconstructed from input for a turn stored before the feature (D3). */
export async function editsOf(turn: Turn, src: ChangeSource): Promise<EditChange[]> {
  const out: EditChange[] = []
  for (const it of turn.items) {
    if (it.kind !== 'tools') continue
    for (const c of it.calls) {
      if (c.status !== 'done' || !EDIT_TOOLS.has(c.name)) continue
      if (c.change) {
        let rec: unknown
        try { rec = JSON.parse((await src.blob(c.change.ref)) ?? 'null') } catch { rec = undefined }
        if (isEditChange(rec)) { out.push(rec); continue }
      } else if (turn.recorded) continue // recorded: no change means none (failed, staged, nothing written)
      // old turn, or a record that does not read: what the input says
      let input: unknown
      try { input = JSON.parse((await src.blob(c.inRef)) ?? 'null') } catch { input = undefined }
      if (!input || typeof input !== 'object') continue
      const ex = extractChange(c.name, input as Record<string, unknown>, undefined, c.id)
      if (ex) out.push(ex.change)
    }
  }
  return out
}

const linesIn = (s: string) => (s ? s.split('\n').length - (s.endsWith('\n') ? 1 : 0) : 0)

/** The diff already holds the whole file (so `ctx=all` would give nothing more). */
function whole(hunks: Hunk[], before: string): boolean {
  const n = linesIn(before)
  if (n === 0) return true
  const h = hunks[0]
  return hunks.length === 1 && !!h && h.oldStart <= 1 && h.oldStart + h.oldLines - 1 >= n
}

interface Net { hunks?: Hunk[]; why?: NetWhy; outside?: true; expandable?: boolean }

/** Net diff of a file's edits (first `before` to last `after`) and whether something changed it between the edits (D4). */
async function net(edits: EditChange[], src: ChangeSource, ctx: 'all' | undefined): Promise<Net> {
  const first = edits[0]!, last = edits.at(-1)!
  let outside = false
  for (let i = 1; i < edits.length; i++) {
    const a = edits[i - 1]!.after, b = edits[i]!.before
    if (a && b && a !== b) outside = true
  }
  const flag = outside ? { outside: true as const } : {}
  if (!first.before || !last.after) {
    const big = (!first.before && first.noSnap) || (!last.after && last.noSnap)
    return { why: big ? 'too-large' : 'unknown', ...flag }
  }
  const [a, b] = await Promise.all([first.before === EMPTY ? '' : src.snap(first.before), last.after === EMPTY ? '' : src.snap(last.after)])
  if (a === undefined || b === undefined) return { why: 'unknown', ...flag }
  const d = diffText(a, b, ctx ?? 3, [first.before, last.after])
  if (d === 'too-different') return { why: 'too-different', ...flag }
  return { hunks: d, ...flag, expandable: !ctx && d.length > 0 && !whole(d, a) }
}

const diffOf = (path: string, status: 'added' | 'modified', full: Hunk[], b: Budget, limit: number, expandable: boolean): FileDiff => {
  const { add, del } = countHunks(full)
  const cut = b.take(full, limit)
  return {
    path, status, add, del, hunks: cut.hunks,
    ...(cut.truncated ? { truncated: cut.truncated } : {}), ...(cut.omitted ? { omitted: true as const } : {}),
    expandable: expandable && !cut.truncated,
  }
}

async function editEntry(e: EditChange, src: ChangeSource, o: ChangeOpts, b: Budget, limit: number, agent?: string): Promise<EditEntry> {
  let hunks = e.hunks
  const snapshots = !!(e.before && e.after)
  if (o.ctx === 'all' && snapshots) {
    const [x, y] = await Promise.all([e.before === EMPTY ? '' : src.snap(e.before!), e.after === EMPTY ? '' : src.snap(e.after!)])
    const d = x !== undefined && y !== undefined ? diffText(x, y, 'all', [e.before!, e.after!]) : 'too-different'
    if (d !== 'too-different') hunks = d
  }
  const cut = b.take(hunks, limit)
  return {
    call: e.call, tool: e.tool, status: e.status, add: e.add, del: e.del, located: e.located,
    ...(e.cell ? { cell: e.cell } : {}), ...(e.note ? { note: e.note } : {}),
    ...(e.replaceAll ? { replaceAll: true as const } : {}), ...(e.userModified ? { userModified: true as const } : {}),
    ...(cut.omitted ? { omitted: true as const } : { hunks: cut.hunks }),
    ...(cut.truncated ? { truncated: cut.truncated } : {}),
    expandable: o.ctx !== 'all' && snapshots && !cut.truncated,
    ...(agent ? { agent } : {}),
  }
}

async function fileEntry(path: string, edits: EditChange[], src: ChangeSource, o: ChangeOpts, b: Budget, limit: number, owner?: ReadonlyMap<EditChange, string>): Promise<TurnFileChanges> {
  const status = edits[0]!.status
  const n = await net(edits, src, o.ctx)
  const netDiff = n.hunks ? diffOf(path, status, n.hunks, b, limit, !!n.expandable) : null
  const entries: EditEntry[] = []
  for (const e of edits) entries.push(await editEntry(e, src, o, b, limit, owner?.get(e)))
  const counts = netDiff ?? { add: entries.reduce((s, e) => s + e.add, 0), del: entries.reduce((s, e) => s + e.del, 0) }
  return {
    path, status, add: counts.add, del: counts.del, net: netDiff,
    ...(n.why ? { netWhy: n.why } : {}), ...(n.outside ? { outside: true as const } : {}), edits: entries,
  }
}

const budgets = (o: ChangeOpts) => {
  const hard = !!(o.full || o.ctx === 'all')
  return { limit: hard ? LIMITS.hardLines : LIMITS.fileLines, budget: new Budget(hard && o.path ? LIMITS.hardLines : LIMITS.answerLines) }
}

/** `changes/t/<n>`: the files the turn's edit calls changed, in first-edit order; undefined when the turn does not exist. */
export async function turnChanges(src: ChangeSource, n: number, rev: number | undefined, o: ChangeOpts = {}): Promise<{ answer: TurnChanges; sealed: boolean } | undefined> {
  const turn = await src.turn(n, rev)
  if (!turn) return undefined
  const byPath = new Map<string, EditChange[]>()
  for (const e of await editsOf(turn, src)) {
    if (o.path !== undefined && e.path !== o.path) continue
    byPath.set(e.path, [...(byPath.get(e.path) ?? []), e])
  }
  const { limit, budget } = budgets(o)
  const files: TurnFileChanges[] = []
  for (const [path, edits] of byPath) files.push(await fileEntry(path, edits, src, o, budget, limit))
  return { answer: { n: turn.n, rev: turn.rev, files }, sealed: turn.sealed }
}

/**
 * `changes/a/<id>` (subagent-view D9): one agent's changes, per run that changed files, in the shape of a turn's. The answer's line budget is
 * shared by the runs, so it is as large as a turn's. `rev` is the agent's rev.
 */
export async function agentChanges(id: string, rev: number, runs: readonly Turn[], src: ChangeSource, o: ChangeOpts = {}): Promise<AgentChanges> {
  const { limit, budget } = budgets(o)
  const out: AgentChanges['runs'] = []
  for (const run of runs) {
    const byPath = new Map<string, EditChange[]>()
    for (const e of await editsOf(run, src)) {
      if (o.path !== undefined && e.path !== o.path) continue
      byPath.set(e.path, [...(byPath.get(e.path) ?? []), e])
    }
    if (!byPath.size) continue
    const files: TurnFileChanges[] = []
    for (const [path, edits] of byPath) files.push(await fileEntry(path, edits, src, o, budget, limit))
    out.push({ k: run.n, rev: run.rev, files })
  }
  return { id, rev, runs: out }
}

/** `changes/file`: each turn's change to the file and the session net; `file` must come from the session's edited-files list. */
export async function fileChanges(src: ChangeSource, file: EditedFile, o: ChangeOpts = {}): Promise<FileChanges> {
  const { limit, budget } = budgets({ ...o, path: file.path })
  const all: EditChange[] = []
  const perTurn: { turn: Turn; edits: EditChange[] }[] = []
  const owner = new Map<EditChange, string>() // the agent of each edit an agent's run made
  for (const n of file.turns) {
    const turn = await src.turn(n)
    if (!turn) continue
    // the main conversation's edits of the turn, then each agent attributed to it, in the order the source gives them (D9)
    const edits = (await editsOf(turn, src)).filter(e => e.path === file.path)
    for (const a of (await src.agents?.(n)) ?? []) {
      for (const run of a.runs) for (const e of (await editsOf(run, src)).filter(x => x.path === file.path)) { owner.set(e, a.agent); edits.push(e) }
    }
    if (!edits.length) continue
    perTurn.push({ turn, edits })
    all.push(...edits)
  }
  let session: FileDiff | null = null
  let sessionWhy: NetWhy | undefined
  let outside = false
  if (all.length) {
    const s = await net(all, src, o.ctx)
    outside = !!s.outside
    if (s.hunks) session = diffOf(file.path, all[0]!.status, s.hunks, budget, limit, !!s.expandable)
    else sessionWhy = s.why
  }
  // the per-turn entries are ordinary diffs under their own budget, whatever `ctx` the session diff was asked with
  const turnOpts: ChangeOpts = { path: file.path }
  const turnBudget = new Budget(LIMITS.answerLines)
  const turns: FileChanges['turns'] = []
  for (const { turn, edits } of perTurn) {
    const { path: _p, ...rest } = await fileEntry(file.path, edits, src, turnOpts, turnBudget, LIMITS.fileLines, owner)
    turns.push({ n: turn.n, rev: turn.rev, ...rest })
  }
  return { path: file.path, turns, session, ...(sessionWhy ? { sessionWhy } : {}), ...(outside ? { outside: true as const } : {}) }
}
