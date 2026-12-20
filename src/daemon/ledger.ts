// The usage ledger (session-status D3): a TypeScript port of the jq program in the user's status line script
// (`statusline-command.sh`), kept in the same file with the same shape, so the terminal and the page agree on each
// session's share of the account-wide 5-hour and weekly limits.
//
// The limits are account-wide whole percents; a session's share is its exact spend in the current window times a rate
// (limit points per dollar) learned from past windows plus the current one. `stepLedger` is the pure step; ledger-file.ts
// does the file and its lock. The reference test (ledger.test.ts) compares it with the vendored jq program.

/** `s`: the 5-hour window, `w`: the weekly one */
export type LedgerKey = 's' | 'w'
type SpendKey = 'cs' | 'cw'

export interface LedgerWindow {
  /** the window's reset time (epoch seconds) */
  reset: number
  /** the account's percent at the window's start (0 for a window this ledger saw begin) */
  start: number
  /** the highest percent seen in the window */
  last: number
  /** points used outside the sessions of this ledger (claude.ai, another config dir) */
  out: number
  /** past windows: points used (`d`) and dollars spent (`c`) */
  hist: { d: number; c: number }[]
}
export interface LedgerSession { cost: number; cs: number; cw: number; seen: number }
export interface LedgerRate { r: number; d: number }
export interface Ledger {
  s?: LedgerWindow
  w?: LedgerWindow
  sessions?: Record<string, LedgerSession>
  rate?: { s: LedgerRate | null; w: LedgerRate | null }
  /** keys this port does not know are kept */
  [key: string]: unknown
}

/** one reading of a session: what the status line script pipes in */
export interface LedgerReading {
  session: string
  /** now, epoch seconds */
  now: number
  /** the session's cumulative cost in dollars */
  cost: number
  /** the 5-hour and weekly percents used */
  fiveHour: number
  weekly: number
  /** reset times: epoch seconds, or an ISO time, as the engine gives them */
  fiveHourReset: string | number
  weeklyReset: string | number
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

/** `epoch`: epoch seconds, or an ISO time (`2026-12-20T10:50:00.000Z`; only the `Z` form, as jq's fromdateiso8601), else 0 */
export function epoch(raw: string | number): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0
  const t = raw.trim()
  if (t !== '' && Number.isFinite(Number(t))) return Number(t)
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?Z$/.exec(raw)
  if (!m) return 0
  return Math.floor(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!, +m[6]!) / 1000)
}

const spent = (l: Ledger, c: SpendKey): number => sum(Object.values(l.sessions ?? {}).map(s => n(s?.[c])))

function histRate(win: LedgerWindow): number | null {
  const d = sum((win.hist ?? []).map(h => n(h.d)))
  const c = sum((win.hist ?? []).map(h => n(h.c)))
  return c >= 5 && d > 0 ? d / c : null
}

/** Move limit `k` (spend field `c`) to the reading `p` / `r`. Sessions report the numbers of their own latest response, so an idle one repeats stale ones: readings only move a window forward. */
function step(l: Ledger, k: LedgerKey, c: SpendKey, p: number, r: number, keep: number): void {
  const win = l[k]
  if (win === undefined || win === null) {
    // the first reading: count only what is used from here on
    l[k] = { reset: r, start: p, last: p, out: 0, hist: [] }
  } else if (r > 0 && r > n(win.reset) + 60) {
    // a new window: bank the old one (minus outside use)
    const sp = spent(l, c)
    const hist = [...(win.hist ?? []), ...(sp > 0 ? [{ d: n(win.last) - n(win.start) - n(win.out), c: sp }] : [])]
    l[k] = { ...win, hist: hist.slice(-keep), reset: r, start: 0, last: p, out: 0 }
    for (const s of Object.values(l.sessions ?? {})) s[c] = 0
  } else if (r > 0 && r < n(win.reset) - 60) {
    // an older window than the held one: ignored
  } else {
    win.last = Math.max(n(win.last), p)
  }
}

/** outside use: what this window rose beyond what our spend explains, less a slack for whole-percent rounding and rate drift; recomputed each reading */
function outside(l: Ledger, k: LedgerKey, c: SpendKey): void {
  const win = l[k]!
  const hr = histRate(win)
  if (hr === null) win.out = 0
  else {
    const exp = hr * spent(l, c)
    win.out = Math.max(0, (n(win.last) - n(win.start)) - exp - 1.5 - 0.25 * exp)
  }
}

function rateOf(l: Ledger, k: LedgerKey, c: SpendKey): LedgerRate | null {
  const win = l[k]!
  const d = sum((win.hist ?? []).map(h => n(h.d))) + (n(win.last) - n(win.start) - n(win.out))
  const sp = sum((win.hist ?? []).map(h => n(h.c))) + spent(l, c)
  return sp >= 0.5 && d > 0 ? { r: d / sp, d } : null
}

/** Apply one reading. Pure: the input is not changed. A ledger of the wrong shape starts over, as the script's does. */
export function stepLedger(input: unknown, reading: LedgerReading): Ledger {
  const l: Ledger = isObj(input) && isObj(input.s) ? structuredClone(input) as Ledger : {}
  if (!isObj(l.sessions)) l.sessions = {}
  const sessions = l.sessions
  const sid = reading.session
  // read before the steps, as the script does: a window roll zeroes the stored copy, not this one
  const me: LedgerSession = sessions[sid] ? { ...sessions[sid]! } : { cost: reading.cost, cs: 0, cw: 0, seen: 0 }
  const dc = reading.cost < n(me.cost) ? reading.cost : reading.cost - n(me.cost) // a lower cost: the session restarted its count
  step(l, 's', 'cs', reading.fiveHour, epoch(reading.fiveHourReset), 30)
  step(l, 'w', 'cw', reading.weekly, epoch(reading.weeklyReset), 8)
  const cur = sessions[sid] ?? {}
  const next = { ...me, ...cur, cost: reading.cost, seen: reading.now } as LedgerSession
  next.cs = n(next.cs) + dc
  next.cw = n(next.cw) + dc
  sessions[sid] = next
  for (const [id, s] of Object.entries(sessions)) if (!(n(s?.seen) > reading.now - 8 * 86400)) delete sessions[id]
  outside(l, 's', 'cs')
  outside(l, 'w', 'cw')
  l.rate = { s: rateOf(l, 's', 'cs'), w: rateOf(l, 'w', 'cw') }
  return l
}

/** the session's share of each window in points, `null` until the ledger has a rate (or knows the session) */
export function shareOf(ledger: Ledger | undefined, sessionId: string): { s: number | null; w: number | null } {
  const me = ledger?.sessions?.[sessionId]
  if (!me) return { s: null, w: null }
  const one = (k: LedgerKey, c: SpendKey) => { const r = ledger?.rate?.[k]; return r ? n(me[c]) * r.r : null }
  return { s: one('s', 'cs'), w: one('w', 'cw') }
}
