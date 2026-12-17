// `<run dir>/daemon.log`: one line per bridge event from the viewer daemon and from `mdp bridge --ensure`, so a bridge
// stop/restart can be traced by timestamp across clients. Size-capped (rotated to daemon.log.1), mode 0600. Callers never
// pass the bridge token or draft text. Logging must never break the caller: every failure is swallowed.
import fs from 'node:fs'
import path from 'node:path'

export const LOG_FILE = 'daemon.log'
export const LOG_MAX_BYTES = 1024 * 1024

export interface DaemonLogOptions { maxBytes?: number; now?: () => Date; pid?: number }

/** A line logger appending `<ISO time with ms> [<tag> pid=<pid>] <line>` to <runDir>/daemon.log. */
export function createDaemonLog(runDir: string, tag: string, o: DaemonLogOptions = {}): (line: string) => void {
  const file = path.join(runDir, LOG_FILE)
  const max = o.maxBytes ?? LOG_MAX_BYTES
  const pid = o.pid ?? process.pid
  return line => {
    try {
      const text = `${(o.now?.() ?? new Date()).toISOString()} [${tag} pid=${pid}] ${line.replace(/[\r\n]+/g, ' ')}\n`
      fs.mkdirSync(runDir, { recursive: true, mode: 0o700 })
      try { if (fs.statSync(file).size + text.length > max) fs.renameSync(file, `${file}.1`) } catch { /* no file yet */ }
      fs.appendFileSync(file, text, { mode: 0o600 })
    } catch { /* a log must not break the caller */ }
  }
}
