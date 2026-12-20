import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  REFRESH_MS, buildReport, configuredEffort, createStatusCollector, createStatusReporter, modelName,
  type StatusEngine, type StatusInputs, type UsageLike,
} from './status'
import type { StatusReport } from '../src/shared/status-protocol'

// the mod's tsconfig has neither DOM nor Node types
const g = () => globalThis as unknown as { setTimeout: (f: () => void, ms: number) => unknown; clearTimeout: (t: unknown) => void } // looked up per call: vitest's fake timers replace them
const timer = (f: () => void, ms: number) => { const t = g().setTimeout(f, ms); return () => g().clearTimeout(t) }

const usage = (over: Partial<UsageLike> = {}): UsageLike => ({
  context: { tokens: 112_000, window: 1_000_000 },
  rateLimits: [{ kind: 'five_hour', percentUsed: 62, resetsAt: '2026-12-20T10:50:00.000Z' }, { kind: 'seven_day', percentUsed: 41, resetsAt: '2026-12-23T10:00:00.000Z' }],
  cost: { usd: 1.234 },
  ...over,
})
const inputs = (over: Partial<StatusInputs> = {}): StatusInputs => ({
  session: 's1', configDir: '/home/me/.claude', at: 1000, modelId: 'claude-opus-5-5', usage: usage(),
  compact: { window: 300_000, threshold: 267_000, enabled: true }, ...over,
})

describe('modelName', () => {
  it('derives the display name from the id', () => {
    expect(modelName('claude-opus-5-5')).toBe('Opus 5.5')
    expect(modelName('claude-sonnet-4-6')).toBe('Sonnet 4.6')
    expect(modelName('claude-haiku-5-5')).toBe('Haiku 5.5')
    expect(modelName('claude-fable-5-2')).toBe('Fable 5.2')
    expect(modelName('claude-opus-5-5[1m]')).toBe('Opus 5.5')
    expect(modelName('claude-3-5-haiku-20241022')).toBe('Haiku 3.5')
    expect(modelName('claude-opus-4-1-20250805')).toBe('Opus 4.1')
    expect(modelName('claude-opus-5')).toBe('Opus 5')
  })
  it('shows an id it cannot read as it is', () => {
    expect(modelName('gpt-5')).toBe('gpt-5')
    expect(modelName('claude-mystery-9')).toBe('claude-mystery-9')
    expect(modelName('opus')).toBe('opus')
  })
})

describe('buildReport: model label figures', () => {
  it('carries the id and name, thinking, fast mode and the effort of the latest request', () => {
    const r = buildReport(inputs({ thinking: true, fast: false, effort: 'low' }))
    expect(r.model).toEqual({ id: 'claude-opus-5-5', name: 'Opus 5.5' })
    expect(r).toMatchObject({ thinking: true, fast: false, effort: 'low' })
  })
  it('a model without effort carries none; a figure the engine did not give stays absent', () => {
    const r = buildReport(inputs())
    for (const k of ['effort', 'thinking', 'fast', 'email', 'worktree']) expect(k in r).toBe(false)
  })
  it('a numeric effort passes through', () => {
    expect(buildReport(inputs({ effort: 12000 })).effort).toBe(12000)
  })
  it('context, limits and cost are the engine\'s values; no tokens means no tokens key', () => {
    const r = buildReport(inputs())
    expect(r.context).toEqual({ tokens: 112_000, window: 1_000_000 })
    expect(r.compact).toEqual({ window: 300_000, threshold: 267_000, enabled: true })
    expect(r.rateLimits.map(l => [l.kind, l.percentUsed])).toEqual([['five_hour', 62], ['seven_day', 41]])
    expect(r.cost).toEqual({ usd: 1.234 })
    const fresh = buildReport(inputs({ usage: { context: { window: 1_000_000 }, rateLimits: [] } }))
    expect(fresh.context).toEqual({ window: 1_000_000 })
    expect('cost' in fresh).toBe(false)
    expect(fresh.rateLimits).toEqual([])
  })
  it('keeps the unknown-price flag and an auto-compact-off compact', () => {
    const r = buildReport(inputs({ usage: usage({ cost: { usd: 2, hasUnknownPrice: true } }), compact: { window: 1_000_000, threshold: null, enabled: false } }))
    expect(r.cost).toEqual({ usd: 2, hasUnknownPrice: true })
    expect(r.compact.threshold).toBeNull()
  })
})

describe('configuredEffort', () => {
  it('reads the per-model level, then the top-level one, before any request', () => {
    expect(configuredEffort({ effortLevel: 'high' }, 'claude-opus-5-5')).toBe('high')
    expect(configuredEffort({ effortLevel: 'high', modelSettings: { 'claude-opus-5-5': { effortLevel: 'max' } } }, 'claude-opus-5-5')).toBe('max')
    expect(configuredEffort({}, 'claude-opus-5-5')).toBeUndefined()
    expect(configuredEffort({ effortLevel: { bad: 1 } }, 'x')).toBeUndefined()
  })
})

describe('buildReport: account', () => {
  it('carries the login\'s email', () => {
    expect(buildReport(inputs({ email: 'me@example.com' })).email).toBe('me@example.com')
  })
  it('an API key session has none', () => {
    expect('email' in buildReport(inputs({ email: undefined }))).toBe(false)
    expect('email' in buildReport(inputs({ email: '' }))).toBe(false)
  })
})

describe('buildReport: worktree', () => {
  it('a session that started in ~/repo and entered a worktree carries its name, path and branch', () => {
    const r = buildReport(inputs({ worktree: { top: '/home/me/repo/.claude/worktrees/fix-x', startTop: '/home/me/repo', branch: 'fix-x' } }))
    expect(r.worktree).toEqual({ name: 'fix-x', path: '/home/me/repo/.claude/worktrees/fix-x', branch: 'fix-x' })
  })
  it('the checkout it started in carries none', () => {
    expect('worktree' in buildReport(inputs({ worktree: { top: '/home/me/repo', startTop: '/home/me/repo', branch: 'main' } }))).toBe(false)
  })
  it('a detached worktree has a null branch', () => {
    expect(buildReport(inputs({ worktree: { top: '/w/a', startTop: '/w/b', branch: null } })).worktree?.branch).toBeNull()
  })
  it('without both top levels there is none', () => {
    expect('worktree' in buildReport(inputs({ worktree: { top: '/w/a', startTop: '', branch: 'x' } }))).toBe(false)
    expect('worktree' in buildReport(inputs())).toBe(false)
  })
})

// ---- the collector, on a fake engine
function fakeEngine(over: Partial<StatusEngine> & { calls?: Record<string, number> } = {}) {
  const calls: Record<string, number> = over.calls ?? {}
  const hit = (k: string) => { calls[k] = (calls[k] ?? 0) + 1 }
  const state = {
    model: 'claude-opus-5-5', usage: usage(), rows: [{ key: 'thinking', value: true }, { key: 'model', value: 'opus' }] as { key: string; value: unknown }[],
    layers: {} as Record<string, Record<string, unknown>>, merged: {} as Record<string, unknown>, env: {} as Record<string, string>,
    files: { '/home/me/.claude.json': JSON.stringify({ oauthAccount: { emailAddress: 'me@example.com' }, projects: {} }) } as Record<string, string>,
    cwd: '/home/me/repo', tops: { '/home/me/repo': '/home/me/repo' } as Record<string, string | undefined>, branch: 'main' as string | null, now: 5000,
  }
  const engine: StatusEngine = {
    model: async () => { hit('model'); return state.model },
    usage: async () => { hit('usage'); return state.usage },
    configList: async () => { hit('config'); return state.rows },
    settings: async s => { hit(`settings.${s}`); return state.layers[s] ?? {} },
    mergedSettings: async () => { hit('merged'); return state.merged },
    env: async () => { hit('env'); return state.env },
    readFile: async p => { hit('file'); const t = state.files[p]; if (t === undefined) throw new Error('ENOENT'); return t },
    cwd: async () => state.cwd,
    gitTop: async d => { hit('git'); return state.tops[d] },
    branch: async () => state.branch,
    now: async () => state.now,
    ...over,
  }
  return { engine, state, calls }
}
const collector = (e = fakeEngine(), session = 's1') => {
  const logs: string[] = []
  const c = createStatusCollector({ engine: e.engine, session: () => session, home: () => '/home/me', log: l => logs.push(l) })
  return { c, e, logs }
}

describe('createStatusCollector', () => {
  it('reads the figures from the engine', async () => {
    const { c } = collector()
    await c.start()
    const r = (await c.collect())!
    expect(r).toMatchObject({
      session: 's1', configDir: '/home/me/.claude', at: 5000, email: 'me@example.com', thinking: true,
      model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, context: { tokens: 112_000, window: 1_000_000 },
      compact: { window: 1_000_000, threshold: 967_000, enabled: true },
    })
    expect('effort' in r).toBe(false) // nothing has been requested yet: not guessed from the settings
    expect('worktree' in r).toBe(false)
  })

  it('has nothing to report without a session, or when usage cannot be read', async () => {
    expect(await collector(fakeEngine(), '').c.collect()).toBeUndefined()
    const e = fakeEngine({ usage: async () => { throw new Error('boom') } })
    const { c, logs } = collector(e)
    expect(await c.collect()).toBeUndefined()
    expect(logs.join()).toContain('boom')
  })

  it('effort is the latest main-loop request\'s: low after /effort low, none for a model without effort', async () => {
    const { c } = collector()
    await c.start()
    c.noteStep({ model: 'claude-opus-5-5', effort: 'high' })
    expect((await c.collect())!.effort).toBe('high')
    c.noteStep({ model: 'claude-opus-5-5', effort: 'low' })
    expect((await c.collect())!.effort).toBe('low')
    c.noteStep({ model: 'claude-opus-5-5' })
    expect('effort' in (await c.collect())!).toBe(false)
  })

  it('the model is the latest request\'s, and a /model since drops it', async () => {
    const e = fakeEngine()
    const { c } = collector(e)
    await c.start()
    c.noteStep({ model: 'claude-sonnet-4-6', effort: 'high' }) // a fallback the engine resolved for this step
    expect((await c.collect())!.model.id).toBe('claude-sonnet-4-6')
    e.state.model = 'claude-haiku-5-5' // the user ran /model
    const r = (await c.collect())!
    expect(r.model.id).toBe('claude-haiku-5-5')
    expect('effort' in r).toBe(false)
  })

  it('thinking and fast mode come from the config rows, with the merged settings as the fallback', async () => {
    const e = fakeEngine()
    e.state.rows = [{ key: 'thinking', value: false }, { key: 'fast', value: true }]
    e.state.merged = { alwaysThinkingEnabled: true, fastMode: false }
    const { c } = collector(e)
    await c.start()
    expect(await c.collect()).toMatchObject({ thinking: false, fast: true })
    e.state.rows = []
    e.state.merged = { alwaysThinkingEnabled: true, fastMode: true }
    c.invalidate()
    expect(await c.collect()).toMatchObject({ thinking: true, fast: true })
    e.state.merged = {}
    c.invalidate()
    const r = (await c.collect())!
    expect('thinking' in r).toBe(false)
    expect('fast' in r).toBe(false)
  })

  it('resolves the auto-compact threshold per settings layer, as the status line script does', async () => {
    const e = fakeEngine()
    e.state.layers = {
      user: { modelSettings: { 'claude-opus-5-5': { autoCompactWindow: 1_000_000 } } },
      project: { autoCompactWindow: 400_000 },
    }
    const { c } = collector(e)
    await c.start()
    expect((await c.collect())!.compact).toEqual({ window: 400_000, threshold: 367_000, enabled: true })
    e.state.env = { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '300k', CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '50' }
    c.invalidate()
    expect((await c.collect())!.compact).toEqual({ window: 300_000, threshold: 140_000, enabled: true })
    e.state.layers = { local: { autoCompactEnabled: false } }
    c.invalidate()
    expect((await c.collect())!.compact).toEqual({ window: 1_000_000, threshold: null, enabled: false })
  })

  it('reads the email from $CLAUDE_CONFIG_DIR/.claude.json when set, else $HOME/.claude.json; none for an API key', async () => {
    const e = fakeEngine()
    e.state.env = { CLAUDE_CONFIG_DIR: '/cfg/acct' }
    e.state.files = { '/cfg/acct/.claude.json': JSON.stringify({ oauthAccount: { emailAddress: 'work@example.com' } }) }
    const { c } = collector(e)
    await c.start()
    const r = (await c.collect())!
    expect(r.email).toBe('work@example.com')
    expect(r.configDir).toBe('/cfg/acct')
    e.state.env = {}
    e.state.files = { '/home/me/.claude.json': JSON.stringify({ projects: {} }) }
    c.invalidate()
    const k = (await c.collect())!
    expect('email' in k).toBe(false)
    expect(k.configDir).toBe('/home/me/.claude')
    e.state.files = { '/home/me/.claude.json': '{not json' }
    c.invalidate()
    expect('email' in (await c.collect())!).toBe(false)
  })

  it('reports the worktree the session moved into, by git top level', async () => {
    const e = fakeEngine()
    const { c } = collector(e)
    await c.start()
    expect('worktree' in (await c.collect())!).toBe(false)
    e.state.cwd = '/home/me/repo/.claude/worktrees/fix-x'
    e.state.tops['/home/me/repo/.claude/worktrees/fix-x'] = '/home/me/repo/.claude/worktrees/fix-x'
    e.state.branch = 'fix-x'
    expect((await c.collect())!.worktree).toEqual({ name: 'fix-x', path: '/home/me/repo/.claude/worktrees/fix-x', branch: 'fix-x' })
  })

  it('a session that starts in a subdirectory of the repo is not in a worktree (the script\'s false positive)', async () => {
    const e = fakeEngine()
    e.state.cwd = '/home/me/repo/src'
    e.state.tops = { '/home/me/repo/src': '/home/me/repo', '/home/me/repo': '/home/me/repo' }
    const { c } = collector(e)
    await c.start()
    expect('worktree' in (await c.collect())!).toBe(false)
    e.state.cwd = '/home/me/repo/docs'
    e.state.tops['/home/me/repo/docs'] = '/home/me/repo'
    expect('worktree' in (await c.collect())!).toBe(false)
  })

  it('outside a repository there is no worktree', async () => {
    const e = fakeEngine()
    e.state.cwd = '/tmp/x'
    e.state.tops = {}
    const { c } = collector(e)
    await c.start()
    expect('worktree' in (await c.collect())!).toBe(false)
  })

  it('caches the layers, env and account: re-read at start, on a model change, after a minute and on invalidate', async () => {
    const e = fakeEngine()
    const { c } = collector(e)
    await c.start()
    await c.collect(); await c.collect(); await c.collect()
    expect(e.calls['settings.user']).toBe(1)
    expect(e.calls.env).toBe(1)
    expect(e.calls.file).toBe(1)
    expect(e.calls.usage).toBe(3) // the figures themselves are read every time
    e.state.now += REFRESH_MS + 1
    await c.collect()
    expect(e.calls['settings.user']).toBe(2)
    c.invalidate()
    await c.collect()
    expect(e.calls['settings.user']).toBe(3)
    c.noteStep({ model: 'claude-haiku-5-5' }) // a different model id: the layers' per-model keys may differ
    await c.collect()
    expect(e.calls['settings.user']).toBe(4)
    await c.start()
    await c.collect()
    expect(e.calls['settings.user']).toBe(5)
  })

  it('an engine read that fails leaves its figure out instead of failing the report', async () => {
    const e = fakeEngine({ configList: async () => { throw new Error('no rows') }, settings: async () => { throw new Error('denied') } })
    const { c, logs } = collector(e)
    await c.start()
    const r = (await c.collect())!
    expect(r.model.name).toBe('Opus 5.5')
    expect('thinking' in r).toBe(false)
    expect(r.compact.threshold).toBe(967_000)
    expect(logs.length).toBeGreaterThan(0)
  })

  it('never logs the email', async () => {
    const e = fakeEngine()
    const { c, logs } = collector(e)
    await c.start(); await c.collect()
    expect(logs.join('\n')).not.toContain('me@example.com')
  })
})

// ---- the reporter, on a fake clock
describe('createStatusReporter', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  function setup(o: { post?: (r: StatusReport) => Promise<{ status: number }>; reensure?: () => Promise<void> } = {}) {
    let n = 0
    const posted: StatusReport[] = []
    const logs: string[] = []
    let figure = 0
    const report = (): StatusReport => buildReport(inputs({ at: Date.now(), usage: usage({ context: { tokens: 1000 + figure, window: 1_000_000 } }) }))
    const reporter = createStatusReporter({
      collect: async () => report(),
      post: o.post ?? (async r => { posted.push(r); return { status: 200 } }),
      reensure: o.reensure ?? (async () => {}),
      now: () => Date.now(),
      after: timer,
      log: l => logs.push(l),
    })
    return { reporter, posted, logs, change: () => { figure = ++n }, figure: () => figure }
  }

  it('30 triggers in 20 s send at most 21 reports, the last carrying the final figures', async () => {
    const s = setup()
    let at = 0
    for (let i = 0; i < 30; i++) { // the first at 0 s, the last inside the 20th second
      const t = Math.floor(i * 19_990 / 29)
      await vi.advanceTimersByTimeAsync(t - at)
      at = t
      s.change()
      s.reporter.request()
    }
    await vi.advanceTimersByTimeAsync(2000)
    expect(s.posted.length).toBeLessThanOrEqual(21)
    expect(s.posted.length).toBeGreaterThan(15)
    expect(s.posted.at(-1)!.context.tokens).toBe(1000 + 30)
  })

  it('the first request goes out at once; a burst inside the second becomes one trailing report', async () => {
    const s = setup()
    s.change(); s.reporter.request()
    await vi.advanceTimersByTimeAsync(0)
    expect(s.posted.length).toBe(1)
    for (let i = 0; i < 5; i++) { s.change(); s.reporter.request() }
    await vi.advanceTimersByTimeAsync(500)
    expect(s.posted.length).toBe(1)
    await vi.advanceTimersByTimeAsync(600)
    expect(s.posted.length).toBe(2)
    expect(s.posted[1]!.context.tokens).toBe(1006)
  })

  it('sends nothing when only `at` changed since the last acknowledged report', async () => {
    const s = setup()
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(0)
    await vi.advanceTimersByTimeAsync(1500)
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(s.posted.length).toBe(1)
    s.change(); s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(s.posted.length).toBe(2)
  })

  it('reset() lets the same figures go out again (a new session, a daemon that lost them)', async () => {
    const s = setup()
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    s.reporter.reset()
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(s.posted.length).toBe(2)
  })

  it('a refused report is not acknowledged, so the next request sends it again', async () => {
    let status = 400
    const posted: number[] = []
    const s = setup({ post: async () => { posted.push(status); return { status } } })
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    status = 200
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(posted).toEqual([400, 200])
    expect(s.logs.join()).toContain('refused: 400')
  })

  it('starts the daemon again once on a connection failure and retries', async () => {
    let up = false
    const ensured: number[] = []
    const posted: StatusReport[] = []
    const s = setup({
      post: async r => { if (!up) throw new Error('ECONNREFUSED'); posted.push(r); return { status: 200 } },
      reensure: async () => { ensured.push(1); up = true },
    })
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(ensured.length).toBe(1)
    expect(posted.length).toBe(1)
  })

  it('gives up for this report when the retry fails too, and tries again at the next request', async () => {
    let ensured = 0
    const s = setup({ post: async () => { throw new Error('ECONNREFUSED') }, reensure: async () => { ensured++ } })
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(ensured).toBe(1)
    expect(s.logs.join()).toContain('report failed')
    s.change(); s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(ensured).toBe(2)
  })

  it('a failed daemon start is logged, not thrown', async () => {
    const s = setup({ post: async () => { throw new Error('ECONNREFUSED') }, reensure: async () => { throw new Error('no node') } })
    s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(s.logs.join()).toContain('ensure failed')
  })

  it('keeps one report in flight: a request during a slow post folds into one more report', async () => {
    let release!: () => void
    let inFlight = 0, maxInFlight = 0
    const posted: StatusReport[] = []
    const s = setup({
      post: async r => {
        inFlight++; maxInFlight = Math.max(maxInFlight, inFlight)
        await new Promise<void>(res => { release = res })
        inFlight--; posted.push(r)
        return { status: 200 }
      },
    })
    s.change(); s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500) // the first post is still waiting
    s.change(); s.reporter.request()
    s.change(); s.reporter.request()
    await vi.advanceTimersByTimeAsync(1500)
    expect(maxInFlight).toBe(1)
    release()
    await vi.advanceTimersByTimeAsync(1500)
    release()
    await vi.advanceTimersByTimeAsync(1500)
    expect(posted.length).toBe(2)
    expect(posted[1]!.context.tokens).toBe(1003)
    expect(maxInFlight).toBe(1)
  })

  it('does nothing when there is nothing to report', async () => {
    const posted: StatusReport[] = []
    const r = createStatusReporter({
      collect: async () => undefined, post: async x => { posted.push(x); return { status: 200 } }, reensure: async () => {},
      now: () => Date.now(), after: timer, log: () => {},
    })
    r.request()
    await vi.advanceTimersByTimeAsync(2000)
    expect(posted.length).toBe(0)
  })
})
