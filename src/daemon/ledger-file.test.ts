import { mkdir, mkdtemp, readFile, readdir, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LEDGER_ENV, LEDGER_FILE, ledgerPath, readLedger, updateLedger } from './ledger-file.ts'
import { shareOf, type LedgerReading } from './ledger.ts'

const T0 = 1_800_000_000
const rd = (o: Partial<LedgerReading> = {}): LedgerReading => ({
  session: 'a', now: T0, cost: 0, fiveHour: 10, weekly: 20, fiveHourReset: T0 + 18000, weeklyReset: T0 + 604800, ...o,
})
const fast = { delayMs: 1, sleep: async () => {} }

let dir: string
let file: string
beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'mdp-ledger-')); file = join(dir, LEDGER_FILE) })
afterEach(async () => { await rm(dir, { recursive: true, force: true }) })

describe('ledgerPath', () => {
  it('is <config dir>/statusline-usage.json, and MDP_STATUS_LEDGER overrides it', () => {
    expect(ledgerPath('/cfg', {})).toBe(`/cfg/${LEDGER_FILE}`)
    expect(ledgerPath('/cfg', { [LEDGER_ENV]: '/tmp/x/ledger.json' })).toBe('/tmp/x/ledger.json')
    expect(ledgerPath('/cfg', { [LEDGER_ENV]: '' })).toBe(`/cfg/${LEDGER_FILE}`)
  })
  it('the override is where updateLedger writes (the real config dir is not touched)', async () => {
    const real = join(dir, 'real'); const scratch = join(dir, 'scratch')
    await mkdir(real); await mkdir(scratch)
    const p = ledgerPath(real, { [LEDGER_ENV]: join(scratch, 'copy.json') })
    expect((await updateLedger(p, rd(), fast)).updated).toBe(true)
    expect(await readdir(real)).toEqual([])
    expect(await readdir(scratch)).toEqual(['copy.json'])
  })
})

describe('updateLedger', () => {
  it('creates the file, leaves no lock or temp file, and keeps what a second reading adds', async () => {
    expect((await updateLedger(file, rd({ cost: 0 }), fast)).updated).toBe(true)
    const r = await updateLedger(file, rd({ cost: 4, fiveHour: 18, now: T0 + 5 }), fast)
    expect(r.updated).toBe(true)
    expect(await readdir(dir)).toEqual([LEDGER_FILE])
    const l = (await readLedger(file))!
    expect(l.sessions!.a).toMatchObject({ cost: 4, cs: 4, seen: T0 + 5 })
    expect(shareOf(l, 'a').s).toBeCloseTo(8, 9)
    expect(r.ledger).toEqual(l)
  })

  it('a held lock: the update is skipped and the file is untouched', async () => {
    const before = JSON.stringify({ s: { reset: 1, start: 0, last: 0, out: 0, hist: [] }, sessions: {} })
    await writeFile(file, before)
    await mkdir(`${file}.lock`)
    const r = await updateLedger(file, rd(), { tries: 10, delayMs: 1 })
    expect(r.updated).toBe(false)
    expect(await readFile(file, 'utf8')).toBe(before)
    expect(r.ledger).toEqual(JSON.parse(before)) // the share is served from the last read
    expect((await readdir(dir)).sort()).toEqual([`${LEDGER_FILE}`, `${LEDGER_FILE}.lock`]) // someone else's lock stays
  })

  it('tries 10 times, 50 ms apart', async () => {
    await mkdir(`${file}.lock`)
    const waits: number[] = []
    await updateLedger(file, rd(), { sleep: async ms => { waits.push(ms) } })
    expect(waits).toEqual(Array(10).fill(50))
  })

  it('a lock older than 10 s is stolen, and released after the update', async () => {
    await mkdir(`${file}.lock`)
    const old = new Date(Date.now() - 11_000)
    await utimes(`${file}.lock`, old, old)
    const r = await updateLedger(file, rd(), fast)
    expect(r.updated).toBe(true)
    expect(await readdir(dir)).toEqual([LEDGER_FILE])
  })

  it('a lock younger than 10 s is not stolen', async () => {
    await mkdir(`${file}.lock`)
    const young = new Date(Date.now() - 5_000)
    await utimes(`${file}.lock`, young, young)
    expect((await updateLedger(file, rd(), fast)).updated).toBe(false)
    expect(await readdir(dir)).toContain(`${LEDGER_FILE}.lock`)
  })

  it('an unknown top-level key survives a write', async () => {
    await writeFile(file, JSON.stringify({ s: { reset: T0 + 18000, start: 1, last: 1, out: 0, hist: [] }, sessions: {}, note: { from: 'someone else' }, version: 3 }))
    await updateLedger(file, rd(), fast)
    const l = (await readLedger(file))!
    expect(l.note).toEqual({ from: 'someone else' })
    expect(l.version).toBe(3)
    expect(l.sessions!.a).toBeDefined()
  })

  it('a corrupt file is replaced: not JSON, empty, or the wrong shape', async () => {
    for (const bad of ['{"s": ', '', '[]', '{"sessions":{}}', 'null']) {
      await writeFile(file, bad)
      const r = await updateLedger(file, rd({ cost: 2, fiveHour: 7 }), fast)
      expect(r.updated).toBe(true)
      const l = (await readLedger(file))!
      expect(l.s!.start).toBe(7)
      expect(l.sessions!.a).toMatchObject({ cost: 2, cs: 0 })
    }
  })

  it('writes from this process go one at a time', async () => {
    await Promise.all(Array.from({ length: 12 }, (_, i) => updateLedger(file, rd({ session: `s${i}`, now: T0 + i }), fast)))
    expect(Object.keys((await readLedger(file))!.sessions!).length).toBe(12)
  })

  it('no directory to lock in: skipped, not thrown', async () => {
    const r = await updateLedger(join(dir, 'missing', LEDGER_FILE), rd(), fast)
    expect(r).toEqual({ updated: false, ledger: undefined })
  })
})
