import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'

export interface DaemonInfo { pid: number; port: number; version: string; token: string }

export const defaultRunDir = () => process.env.MDP_RUN_DIR || path.join(os.homedir(), '.claude', 'markdown-preview', 'run')
export const sockPathOf = (runDir: string) => path.join(runDir, 'ingest.sock')
export const infoPathOf = (runDir: string) => path.join(runDir, 'daemon.json')

export function ensureRunDir(runDir: string): void {
  fs.mkdirSync(runDir, { recursive: true, mode: 0o700 })
  fs.chmodSync(runDir, 0o700)
  if (Buffer.byteLength(sockPathOf(runDir)) >= 100) throw new Error(`run dir too long for a Unix socket: ${runDir}`)
}

export function readInfo(runDir: string): Partial<DaemonInfo> | null {
  try { return JSON.parse(fs.readFileSync(infoPathOf(runDir), 'utf8')) } catch { return null }
}

/** The per-install token: kept from an earlier daemon.json, else created once. */
export function loadToken(runDir: string): string {
  const t = readInfo(runDir)?.token
  return typeof t === 'string' && /^[0-9a-f]{64}$/.test(t) ? t : crypto.randomBytes(32).toString('hex')
}

export function writeInfo(runDir: string, info: DaemonInfo): void {
  const p = infoPathOf(runDir)
  const tmp = `${p}.${process.pid}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(info), { mode: 0o600 })
  fs.renameSync(tmp, p)
}
