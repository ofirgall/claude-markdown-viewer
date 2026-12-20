// The usage ledger's file (session-status D3): `<config dir>/statusline-usage.json`, shared with the user's status line
// script. Same lock as the script's (`mkdir <ledger>.lock`, 10 tries 50 ms apart, a lock older than 10 s is stolen) and the
// same write (to `<ledger>.<pid>`, then rename), so the two writers never overlap and a reader never sees half a file.
// When the lock is not won the update is skipped: the next report catches up, because a session's cost is cumulative.
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { stepLedger, type Ledger, type LedgerReading } from './ledger.ts'

export const LEDGER_FILE = 'statusline-usage.json'
/** the env var that points the ledger somewhere else (tests and live checks); never the user's real file */
export const LEDGER_ENV = 'MDP_STATUS_LEDGER'

export const ledgerPath = (configDir: string, env: Record<string, string | undefined> = process.env): string =>
  env[LEDGER_ENV] || join(configDir, LEDGER_FILE)

export interface LockOptions { tries?: number; delayMs?: number; staleMs?: number; sleep?: (ms: number) => Promise<void>; now?: () => number }

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

/** run `f` while holding the ledger's lock directory; `undefined` when the lock was not won */
async function withLock<T>(path: string, o: LockOptions, f: () => Promise<T>): Promise<{ value: T } | undefined> {
  const lock = `${path}.lock`
  const tries = o.tries ?? 10, delay = o.delayMs ?? 50, stale = o.staleMs ?? 10_000
  const sleep = o.sleep ?? wait, now = o.now ?? Date.now
  let got = false
  for (let i = 0; i < tries; i++) {
    try { await mkdir(lock); got = true; break } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') return undefined // no directory to lock in
    }
    // a lock older than 10 s was left by a killed run
    const t = await stat(lock).then(s => s.mtimeMs, () => undefined)
    if (t !== undefined && now() - t > stale) await rm(lock, { recursive: true, force: true }).catch(() => {})
    await sleep(delay)
  }
  if (!got) return undefined
  try { return { value: await f() } } finally { await rm(lock, { recursive: true, force: true }).catch(() => {}) }
}

/** the ledger as it is on disk; undefined when the file is absent or not JSON */
export async function readLedger(path: string): Promise<Ledger | undefined> {
  try {
    const v = JSON.parse(await readFile(path, 'utf8'))
    return v && typeof v === 'object' && !Array.isArray(v) ? v as Ledger : undefined
  } catch { return undefined }
}

export interface UpdateResult {
  /** whether the reading was applied (false: the lock was not won, or the file could not be written) */
  updated: boolean
  /** the ledger after the update, or as last read when it was skipped; undefined when there is none */
  ledger: Ledger | undefined
}

// Writes to one file from this process go one at a time (the daemon is one process per machine).
const chains = new Map<string, Promise<unknown>>()

/**
 * Apply a reading to the ledger file under its lock. Keys the port does not know are kept. A file of the wrong shape, an empty
 * one or one that is not JSON starts over (the script leaves a non-JSON file alone and then never reads a share again; a
 * ledger that cannot recover is worse than one that restarts).
 */
export function updateLedger(path: string, reading: LedgerReading, o: LockOptions = {}): Promise<UpdateResult> {
  const run = (chains.get(path) ?? Promise.resolve()).then(async (): Promise<UpdateResult> => {
    const locked = await withLock(path, o, async () => {
      const next = stepLedger(await readLedger(path), reading)
      const tmp = `${path}.${process.pid}`
      try {
        await writeFile(tmp, JSON.stringify(next, null, 2))
        await rename(tmp, path)
        return next
      } catch {
        await rm(tmp, { force: true }).catch(() => {})
        return undefined
      }
    })
    if (locked?.value) return { updated: true, ledger: locked.value }
    return { updated: false, ledger: await readLedger(path) }
  })
  chains.set(path, run.catch(() => {}))
  return run
}
