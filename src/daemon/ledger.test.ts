import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { epoch, shareOf, stepLedger, type Ledger, type LedgerReading } from './ledger.ts'

const H = 3600
const T0 = 1_800_000_000
const read = (o: Partial<LedgerReading> & { session: string }): LedgerReading => ({
  now: T0, cost: 0, fiveHour: 0, weekly: 0, fiveHourReset: T0 + 5 * H, weeklyReset: T0 + 7 * 86400, ...o,
})
const run = (rs: LedgerReading[]): Ledger => rs.reduce<Ledger>((l, r) => stepLedger(l, r), {})

describe('stepLedger: the spec scenarios', () => {
  it('a new window starts every session\'s share at 0', () => {
    // two windows' worth of history, so there is a rate; then the 5-hour reset moves forward with no new spend
    let l: Ledger = {}
    l = stepLedger(l, read({ session: 'a', cost: 0, fiveHour: 10 }))
    l = stepLedger(l, read({ session: 'a', cost: 6, fiveHour: 30, now: T0 + 100 })) // 6 dollars for 20 points
    l = stepLedger(l, read({ session: 'b', cost: 0, fiveHour: 30, now: T0 + 110 }))
    expect(shareOf(l, 'a').s).toBeCloseTo(20, 6)
    const next = T0 + 5 * H + 120
    l = stepLedger(l, read({ session: 'a', cost: 6, fiveHour: 2, fiveHourReset: next, now: next - 60 }))
    expect(l.s!.reset).toBe(next)
    expect(l.s!.hist).toEqual([{ d: 20, c: 6 }])
    expect(l.sessions!.a!.cs).toBe(0)
    expect(l.sessions!.b!.cs).toBe(0)
    expect(shareOf(l, 'a').s).toBe(0)
    expect(shareOf(l, 'b').s).toBe(0)
  })

  it('under $0.50 of spend the share is unknown', () => {
    const l = run([
      read({ session: 'a', cost: 0, fiveHour: 10, weekly: 40 }),
      read({ session: 'a', cost: 0.3, fiveHour: 12, weekly: 41, now: T0 + 60 }),
    ])
    expect(l.rate).toEqual({ s: null, w: null })
    expect(shareOf(l, 'a')).toEqual({ s: null, w: null })
  })

  it('two writers of one session do not count its spend twice', () => {
    const first = read({ session: 'a', cost: 0, fiveHour: 10 })
    const second = read({ session: 'a', cost: 4, fiveHour: 18, now: T0 + 60 })
    const once = run([first, second])
    // the status line script and the daemon both apply the same reading
    const twice = run([first, second, second, { ...second, now: T0 + 61 }])
    expect(twice.sessions!.a!.cs).toBe(4)
    expect(twice.sessions!.a!.cw).toBe(4)
    expect(shareOf(twice, 'a')).toEqual(shareOf(once, 'a'))
    expect(shareOf(twice, 'a').s).toBeCloseTo(8, 6)
  })
})

describe('stepLedger: the rules', () => {
  it('the first reading counts only what is used from here on', () => {
    const l = run([read({ session: 'a', cost: 12, fiveHour: 55, weekly: 70 })])
    expect(l.s).toEqual({ reset: T0 + 5 * H, start: 55, last: 55, out: 0, hist: [] })
    expect(l.sessions!.a).toMatchObject({ cost: 12, cs: 0, cw: 0 })
  })
  it('a reading inside ±60 s of the held reset stays in the window; `last` only rises', () => {
    let l = run([read({ session: 'a', fiveHour: 20 })])
    l = stepLedger(l, read({ session: 'a', fiveHour: 18, fiveHourReset: T0 + 5 * H + 60, now: T0 + 5 }))
    expect(l.s!.reset).toBe(T0 + 5 * H)
    expect(l.s!.last).toBe(20)
    l = stepLedger(l, read({ session: 'a', fiveHour: 25, now: T0 + 6 }))
    expect(l.s!.last).toBe(25)
  })
  it('the roll boundary is more than 60 s past the held reset', () => {
    const base = read({ session: 'a', cost: 1, fiveHour: 20 })
    const at = (off: number) => stepLedger(run([base]), read({ session: 'a', cost: 2, fiveHour: 3, fiveHourReset: T0 + 5 * H + off, now: T0 + 1 }))
    expect(at(60).s!.reset).toBe(T0 + 5 * H) // still the same window
    expect(at(60).sessions!.a!.cs).toBe(1)
    expect(at(61).s!.reset).toBe(T0 + 5 * H + 61) // a new one
    expect(at(61).sessions!.a!.cs).toBe(1) // the reading's own spend counts toward the new window
    expect(at(-60).s!.last).toBe(20)
    expect(at(-61).s!.last).toBe(20)
  })
  it('a stale session reporting an older window changes nothing', () => {
    const l = run([read({ session: 'a', fiveHour: 20 }), read({ session: 'a', fiveHour: 5, fiveHourReset: T0 + 5 * H - 61, now: T0 + 1 })])
    expect(l.s!.last).toBe(20)
    expect(l.s!.reset).toBe(T0 + 5 * H)
  })
  it('a lower cost restarts the session\'s count', () => {
    const l = run([read({ session: 'a', cost: 5 }), read({ session: 'a', cost: 7, now: T0 + 1 }), read({ session: 'a', cost: 1, now: T0 + 2 })])
    expect(l.sessions!.a).toMatchObject({ cost: 1, cs: 3 })
  })
  it('history is capped at 30 five-hour and 8 weekly windows', () => {
    let l: Ledger = {}
    for (let i = 0; i < 40; i++) {
      const reset = T0 + (i + 1) * 8 * 86400
      l = stepLedger(l, read({ session: 'a', cost: i + 1, fiveHour: 10 + i, weekly: 5 + i, fiveHourReset: reset, weeklyReset: reset, now: T0 + i * 8 * 86400 }))
    }
    expect(l.s!.hist.length).toBe(30)
    expect(l.w!.hist.length).toBe(8)
  })
  it('a session unseen for 8 days is pruned', () => {
    const l = run([read({ session: 'old' }), read({ session: 'new', now: T0 + 8 * 86400 + 1 })])
    expect(Object.keys(l.sessions!)).toEqual(['new'])
  })
  it('use outside the sessions is set aside once past windows give a rate', () => {
    // history: 10 dollars for 40 points (4 pts/$); this window rises 30 points for 2 dollars
    const l: Ledger = {
      s: { reset: T0 + 5 * H, start: 0, last: 30, out: 0, hist: [{ d: 40, c: 10 }] },
      w: { reset: T0 + 7 * 86400, start: 0, last: 30, out: 0, hist: [] },
      sessions: { a: { cost: 1, cs: 1, cw: 1, seen: T0 } },
    }
    const out = stepLedger(l, read({ session: 'a', cost: 2, fiveHour: 30, weekly: 30, now: T0 + 5 }))
    // expected 4 * 2 = 8 points; rose 30; out = 30 - 8 - 1.5 - 0.25 * 8 = 18.5
    expect(out.s!.out).toBeCloseTo(18.5, 9)
    expect(out.rate!.s!.r).toBeCloseTo((40 + (30 - 0 - 18.5)) / (10 + 2), 9)
  })
  it('keeps keys it does not know, and does not change its input', () => {
    const input = { s: { reset: T0 + 5 * H, start: 1, last: 1, out: 0, hist: [] }, extra: { keep: 1 } }
    const copy = structuredClone(input)
    const out = stepLedger(input, read({ session: 'a', fiveHour: 3 }))
    expect(out.extra).toEqual({ keep: 1 })
    expect(input).toEqual(copy)
  })
  it('a value of the wrong shape starts over', () => {
    for (const bad of [null, [], 5, 'x', {}, { sessions: { a: { cost: 1, cs: 1, cw: 1, seen: T0 } } }]) {
      const l = stepLedger(bad, read({ session: 'a', cost: 3, fiveHour: 4 }))
      expect(l.sessions!.a).toMatchObject({ cost: 3, cs: 0 })
      expect(l.s!.start).toBe(4)
    }
  })
})

describe('epoch', () => {
  it('takes epoch seconds and ISO times; anything else is 0', () => {
    expect(epoch(1797763800)).toBe(1797763800)
    expect(epoch('1797763800')).toBe(1797763800)
    expect(epoch('2026-12-20T10:50:00.000Z')).toBe(1797763800)
    expect(epoch('2026-12-20T10:50:00Z')).toBe(1797763800)
    expect(epoch('soon')).toBe(0)
    expect(epoch('')).toBe(0)
  })
})

describe('shareOf', () => {
  it('is unknown for a session the ledger does not hold', () => {
    expect(shareOf(undefined, 'a')).toEqual({ s: null, w: null })
    expect(shareOf(run([read({ session: 'b' })]), 'a')).toEqual({ s: null, w: null })
  })
})

// ---- reference: the vendored jq program of the status line script against the port, on seeded random readings
const fixture = new URL('./test-fixtures/statusline-ledger.jq', import.meta.url)
const hasJq = spawnSync('jq', ['--version']).status === 0
const SEQUENCES = 240
const STEPS = 14

function rng(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** a sequence: window rolls, cost resets, several sessions, stale (idle) sessions and outside use */
function sequence(seed: number): LedgerReading[] {
  const r = rng(seed)
  const pick = (n: number) => Math.floor(r() * n)
  const ids = ['a', 'b', 'c'].slice(0, 1 + pick(3))
  const cost: Record<string, number> = {}
  let reset5 = T0 + 5 * H, resetW = T0 + 7 * 86400
  let p5 = pick(40), pW = pick(60)
  let now = T0
  const out: LedgerReading[] = []
  for (let i = 0; i < STEPS; i++) {
    now += 30 + pick(4000)
    if (r() < 0.12) { reset5 += 5 * H + pick(120) - 30; p5 = pick(6) } // a new 5-hour window
    if (r() < 0.04) { resetW += 7 * 86400; pW = pick(10) }
    const id = ids[pick(ids.length)]!
    const spend = r() < 0.2 ? 0 : r() * 3
    cost[id] = r() < 0.08 ? (cost[id] ?? 0) * r() : (cost[id] ?? 0) + spend // a cost that restarts
    p5 = Math.min(100, p5 + spend * (2 + r() * 3) + (r() < 0.15 ? pick(8) : 0)) // outside use now and then
    pW = Math.min(100, pW + spend * (0.4 + r()))
    const stale = r() < 0.12 // an idle session repeating an older window
    const iso = (t: number) => new Date(t * 1000).toISOString()
    out.push({
      session: id, now, cost: cost[id]!,
      fiveHour: Math.floor(p5), weekly: Math.floor(pW),
      fiveHourReset: stale ? reset5 - 5 * H : r() < 0.5 ? iso(reset5) : reset5,
      weeklyReset: r() < 0.5 ? iso(resetW) : resetW,
    })
  }
  return out
}

/** one jq call per sequence: `foreach` the readings through the script's program, emitting the ledger after each */
function viaJq(readings: LedgerReading[]): Ledger[] {
  const program = readFileSync(fixture, 'utf8')
  const wrapper = `$rs | foreach .[] as $r ({}; . as $in | $r.session as $sid | $r.now as $now | $r.cost as $cost | $r.fiveHour as $S | $r.weekly as $W | ($r.fiveHourReset | tostring) as $sr_raw | ($r.weeklyReset | tostring) as $wr_raw | $in | (\n${program}\n); .)`
  const res = spawnSync('jq', ['-c', '-n', '--argjson', 'rs', JSON.stringify(readings), wrapper], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (res.status !== 0) throw new Error(`jq failed: ${res.stderr}`)
  return res.stdout.trim().split('\n').map(l => JSON.parse(l) as Ledger)
}

/** equal as JSON values, numbers to a relative 1e-9 (the sums of floats may differ in the last bits) */
function same(a: unknown, b: unknown, path = ''): string | undefined {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) ? undefined : `${path}: ${a} != ${b}`
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return `${path}: length ${a.length} != ${b.length}`
    for (let i = 0; i < a.length; i++) { const d = same(a[i], b[i], `${path}[${i}]`); if (d) return d }
    return undefined
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a).sort(), kb = Object.keys(b).sort()
    if (ka.join() !== kb.join()) return `${path}: keys ${ka} != ${kb}`
    for (const k of ka) { const d = same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`); if (d) return d }
    return undefined
  }
  return a === b ? undefined : `${path}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`
}

describe('reference: the status line script\'s jq program', () => {
  it.skipIf(!hasJq)(`matches the port on ${SEQUENCES} seeded random reading sequences${hasJq ? '' : ' (SKIPPED: jq is not installed)'}`, () => {
    let compared = 0, rolled = 0, withRate = 0
    for (let seed = 1; seed <= SEQUENCES; seed++) {
      const readings = sequence(seed)
      const expected = viaJq(readings)
      let l: Ledger = {}
      readings.forEach((rd, i) => {
        l = stepLedger(l, rd)
        const diff = same(l, expected[i])
        if (diff) throw new Error(`sequence ${seed}, reading ${i}: ${diff}\nreading ${JSON.stringify(rd)}\nport ${JSON.stringify(l)}\njq   ${JSON.stringify(expected[i])}`)
      })
      compared++
      if (l.s!.hist.length || l.w!.hist.length) rolled++
      if (l.rate!.s || l.rate!.w) withRate++
    }
    console.log(`ledger reference: ${compared} sequences x ${STEPS} readings compared with jq; ${rolled} had a window roll, ${withRate} ended with a learned rate`)
    expect(compared).toBeGreaterThanOrEqual(200)
    expect(rolled).toBeGreaterThan(20) // the generator exercises the interesting paths
    expect(withRate).toBeGreaterThan(20)
  })
})
