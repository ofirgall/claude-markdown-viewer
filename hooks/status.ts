// The session's status on the mod's side (openspec session-status D1, D2, D4): reads the figures of the terminal status line
// from the engine as values, builds the report (`buildReport`, pure) and sends it to the daemon (POST /status on the ingest
// socket) at most once a second, only when a figure changed. Pure: the engine is a small interface that register.tsx fills
// from `$`, so everything runs under test with fakes.
import { resolveCompact, type CompactResult } from '../src/shared/compact'
import type { RateLimitReading, StatusReport } from '../src/shared/status-protocol'
import { createThrottle } from './push'

type Source = 'user' | 'project' | 'local' | 'flag' | 'policy'
/** the settings sources in rising precedence (D2) */
export const SOURCES: readonly Source[] = ['user', 'project', 'local', 'flag', 'policy']
/** the layers, the env and the account are read again at most this often between starts, loads and model changes (D2) */
export const REFRESH_MS = 60_000
/** one report a second, leading and trailing (D4) */
export const REPORT_MS = 1000

/** `$.session.usage()` as far as the status uses it */
export interface UsageLike {
  context: { tokens?: number; window: number }
  rateLimits: RateLimitReading[]
  cost?: { usd: number; hasUnknownPrice?: true }
}

// ---- the figures

const FAMILIES: Record<string, string> = { opus: 'Opus', sonnet: 'Sonnet', haiku: 'Haiku', fable: 'Fable' }

/** The display name of a model id: `claude-opus-5-5` → `Opus 5.5`, `claude-3-5-haiku-20241022` → `Haiku 3.5`. An id it cannot read is shown as it is. */
export function modelName(id: string): string {
  const parts = id.replace(/\[.*$/, '').toLowerCase().replace(/^claude-/, '').replace(/-\d{8}$/, '').split('-').filter(Boolean)
  const family = parts.find(p => FAMILIES[p])
  const nums = parts.filter(p => /^\d+$/.test(p))
  if (!family || nums.length === 0 || parts.length !== nums.length + 1) return id
  return `${FAMILIES[family]} ${nums.join('.')}`
}

export interface StatusInputs {
  session: string
  /** the Claude configuration directory */
  configDir: string
  /** when the figures were read (ms since epoch) */
  at: number
  /** the main loop's model id */
  modelId: string
  usage: UsageLike
  thinking?: boolean
  fast?: boolean
  /** the effort of the latest main-loop request; absent on a model without effort */
  effort?: string | number
  compact: CompactResult
  email?: string
  /** the git top levels of the current directory and of the directory the session started in; the worktree is reported when they differ */
  worktree?: { top: string; startTop: string; branch: string | null }
}

const baseName = (p: string) => p.replace(/\/+$/, '').split('/').pop() || p

/** Build the report from what was read. A figure that was not read stays absent. */
export function buildReport(i: StatusInputs): StatusReport {
  const w = i.worktree
  const inOther = !!w && w.top !== '' && w.startTop !== '' && w.top !== w.startTop
  return {
    session: i.session,
    configDir: i.configDir,
    at: i.at,
    model: { id: i.modelId, name: modelName(i.modelId) },
    ...(i.thinking !== undefined ? { thinking: i.thinking } : {}),
    ...(i.fast !== undefined ? { fast: i.fast } : {}),
    ...(i.effort !== undefined ? { effort: i.effort } : {}),
    context: { ...(i.usage.context.tokens !== undefined ? { tokens: i.usage.context.tokens } : {}), window: i.usage.context.window },
    compact: { window: i.compact.window, threshold: i.compact.threshold, enabled: i.compact.enabled },
    rateLimits: i.usage.rateLimits.map(l => ({ kind: l.kind, percentUsed: l.percentUsed, ...(l.resetsAt !== undefined ? { resetsAt: l.resetsAt } : {}) })),
    ...(i.usage.cost ? { cost: { usd: i.usage.cost.usd, ...(i.usage.cost.hasUnknownPrice ? { hasUnknownPrice: true as const } : {}) } } : {}),
    ...(i.email ? { email: i.email } : {}),
    ...(inOther ? { worktree: { name: baseName(w.top), path: w.top, branch: w.branch } } : {}),
  }
}

// ---- reading the engine

export interface StatusEngine {
  /** `$.session.model()`: the full model id */
  model(): Promise<string>
  /** `$.session.usage()` */
  usage(): Promise<UsageLike>
  /** `$.config.list()` */
  configList(): Promise<{ key: string; value: unknown }[]>
  /** `$.settings.read({ source })` */
  settings(source: Source): Promise<Record<string, unknown>>
  /** `$.settings.read()`, the merge (the fallback for thinking and fast mode) */
  mergedSettings(): Promise<Record<string, unknown>>
  /** `$.env.get` of the variables the status reads */
  env(): Promise<{ CLAUDE_CODE_AUTO_COMPACT_WINDOW?: string; CLAUDE_AUTOCOMPACT_PCT_OVERRIDE?: string; CLAUDE_CONFIG_DIR?: string }>
  readFile(path: string): Promise<string>
  cwd(): Promise<string>
  /** `git rev-parse --show-toplevel` of a directory; undefined outside a repository */
  gitTop(dir: string): Promise<string | undefined>
  /** the branch of the session's directory (register.tsx's `readMeta`) */
  branch(): Promise<string | null>
  now(): Promise<number>
}

export interface CollectorDeps {
  engine: StatusEngine
  /** the session the mod is bound to now ('' before session.start) */
  session: () => string
  home: () => string
  log: (line: string) => void
}

interface Slow {
  at: number
  model: string
  layers: Record<string, unknown>[]
  env: Awaited<ReturnType<StatusEngine['env']>>
  merged: Record<string, unknown>
  configDir: string
  email?: string
}

export function createStatusCollector(deps: CollectorDeps) {
  const { engine } = deps
  const log = (line: string) => deps.log(`status: ${line}`)
  const safe = <T>(what: string, p: Promise<T>): Promise<T | undefined> => p.catch(e => { log(`${what}: ${String((e as Error)?.message ?? e)}`); return undefined })

  /** the model and effort of the latest main-loop request (D1) */
  let step: { model: string; effort: string | number | undefined } | undefined
  let seenModel: string | undefined
  let slow: Slow | undefined
  let startTop: string | undefined
  let topOf: { dir: string; top: string | undefined } | undefined

  async function readSlow(model: string, now: number): Promise<Slow> {
    const [layers, env, merged] = await Promise.all([
      Promise.all(SOURCES.map(async s => (await safe(`settings ${s}`, engine.settings(s))) ?? {})),
      safe('env', engine.env()),
      safe('settings', engine.mergedSettings()),
    ])
    const e = env ?? {}
    // the account file the status line script reads: $CLAUDE_CONFIG_DIR/.claude.json, else $HOME/.claude.json (D1)
    const configDir = e.CLAUDE_CONFIG_DIR || `${deps.home()}/.claude`
    const file = e.CLAUDE_CONFIG_DIR ? `${e.CLAUDE_CONFIG_DIR}/.claude.json` : `${deps.home()}/.claude.json`
    const text = await safe('account file', engine.readFile(file))
    let email: string | undefined
    try {
      const v = text ? (JSON.parse(text) as { oauthAccount?: { emailAddress?: unknown } }).oauthAccount?.emailAddress : undefined
      if (typeof v === 'string' && v) email = v
    } catch { /* an unreadable file: no email */ }
    return { at: now, model, layers, env: e, merged: merged ?? {}, configDir, ...(email ? { email } : {}) }
  }

  async function top(dir: string): Promise<string | undefined> {
    if (topOf?.dir !== dir) topOf = { dir, top: (await safe('git top level', engine.gitTop(dir)))?.trim() || undefined }
    return topOf.top
  }

  return {
    /** a main-loop request is about to be made: its model and effort are the ones in force (agent steps are the caller's to filter out) */
    noteStep(e: { model: string; effort?: string | number }) { step = { model: e.model, effort: e.effort } },
    /** the session started or was loaded: read the layers, the env and the account again, and take the directory it started in */
    async start(): Promise<void> {
      slow = undefined
      step = undefined
      seenModel = undefined
      topOf = undefined
      const dir = await safe('cwd', engine.cwd())
      startTop = dir ? await top(dir) : undefined
    },
    /** a setting or the model changed: the layers are read again at the next report */
    invalidate() { slow = undefined },

    /** Read everything now and build the report; undefined while there is no session or no usage to report. */
    async collect(): Promise<StatusReport | undefined> {
      const session = deps.session()
      if (!session) return undefined
      const usage = await safe('usage', engine.usage())
      if (!usage) return undefined
      const now = (await safe('clock', engine.now())) ?? Date.now()
      const current = (await safe('model', engine.model())) ?? ''
      if (seenModel !== undefined && current !== seenModel) { step = undefined; slow = undefined } // /model since the last report
      seenModel = current
      const modelId = step?.model || current
      if (!modelId) return undefined
      if (!slow || slow.model !== modelId || now - slow.at > REFRESH_MS) slow = await readSlow(modelId, now)
      const s = slow
      const rows = (await safe('config', engine.configList())) ?? []
      const row = (key: string) => rows.find(r => r.key === key)?.value
      const bool = (v: unknown): boolean | undefined => (typeof v === 'boolean' ? v : undefined)
      const compact = resolveCompact({ modelId, modelWindow: usage.context.window, layers: s.layers, env: s.env })
      let worktree: StatusInputs['worktree']
      const cwd = (await safe('cwd', engine.cwd())) ?? ''
      const here = cwd ? await top(cwd) : undefined
      if (here && startTop && here !== startTop) worktree = { top: here, startTop, branch: (await safe('branch', engine.branch())) ?? null }
      return buildReport({
        session, configDir: s.configDir, at: now, modelId, usage,
        thinking: bool(row('thinking')) ?? bool(s.merged.alwaysThinkingEnabled),
        fast: bool(row('fast')) ?? bool(s.merged.fastMode),
        // before the first request, the configured level (as the terminal line and the composer's control show it)
        effort: step ? step.effort : configuredEffort(s.merged, modelId),
        compact, email: s.email, worktree,
      })
    },
  }
}

// ---- reporting

export interface ReporterDeps {
  /** build the report from the engine now (createStatusCollector's `collect`) */
  collect: () => Promise<StatusReport | undefined>
  /** POST /status on the daemon's socket; resolves the status, throws when the daemon is unreachable */
  post: (report: StatusReport) => Promise<{ status: number }>
  /** start the daemon again (a restart or crash) */
  reensure: () => Promise<void>
  now: () => number
  /** run `f` after `ms`; returns the cancel */
  after: (f: () => void, ms: number) => () => void
  log: (line: string) => void
}

const sameFigures = (r: StatusReport) => JSON.stringify({ ...r, at: 0 })

/**
 * One report in flight, the latest figures winning: a request while one is out is folded into the next. Reports leave at most once
 * a second, leading and trailing, and a report whose figures (all but `at`) equal the last one the daemon acknowledged is not sent.
 * A connection failure starts the daemon again once and retries.
 */
export function createStatusReporter(deps: ReporterDeps) {
  const log = (line: string) => deps.log(`status: ${line}`)
  let inflight: Promise<void> | undefined
  let dirty = false
  let acked: string | undefined
  let sent = 0

  async function send(): Promise<void> {
    let report: StatusReport | undefined
    try { report = await deps.collect() } catch (e) { log(`read failed: ${String(e)}`); return }
    if (!report) return
    const figures = sameFigures(report)
    if (figures === acked) return
    let reensured = false
    for (;;) {
      try {
        const r = await deps.post(report)
        sent++
        if (r.status === 200) acked = figures
        else log(`report refused: ${r.status}`)
        return
      } catch (e) {
        if (reensured) { log(`report failed: ${String(e)}`); return }
        reensured = true
        try { await deps.reensure() } catch (e2) { log(`ensure failed: ${String(e2)}`); return }
      }
    }
  }

  const fire = () => {
    if (inflight) { dirty = true; return }
    inflight = send().finally(() => {
      inflight = undefined
      if (dirty) { dirty = false; throttle.poke() }
    })
  }
  const throttle = createThrottle(fire, REPORT_MS, { now: deps.now, after: deps.after })

  return {
    /** something that moves a figure happened: report soon */
    request(): void { throttle.poke() },
    /** a new session (or a daemon that may have lost it): the next report is sent even if the figures are the ones last acknowledged */
    reset(): void { acked = undefined },
    /** reports posted so far (tests) */
    get sent() { return sent },
    /** the report in flight, if any (tests) */
    get idle() { return inflight ?? Promise.resolve() },
  }
}

export type StatusReporter = ReturnType<typeof createStatusReporter>
export type StatusCollector = ReturnType<typeof createStatusCollector>

/** `modelSettings[<model>].effortLevel ?? effortLevel` from the merged settings, or absent */
export function configuredEffort(merged: Record<string, unknown>, modelId: string): string | number | undefined {
  const per = (merged.modelSettings ?? {}) as Record<string, { effortLevel?: unknown } | undefined>
  const v = per[modelId]?.effortLevel ?? merged.effortLevel
  return typeof v === 'string' || typeof v === 'number' ? v : undefined
}
