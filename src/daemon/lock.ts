import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { probe, unlinkQuiet } from './socket.ts'

export class AlreadyRunning extends Error {
  constructor() { super('already running') }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

function listen(server: http.Server, sockPath: string): Promise<'ok' | 'inuse'> {
  return new Promise((resolve, reject) => {
    const onErr = (e: NodeJS.ErrnoException) => e.code === 'EADDRINUSE' ? resolve('inuse') : reject(e)
    server.once('error', onErr)
    server.listen(sockPath, () => { server.off('error', onErr); resolve('ok') })
  })
}

/**
 * Binding the socket is the lock. A live socket means another daemon runs
 * (throws AlreadyRunning); a dead socket file is unlinked and taken over. The
 * takeover itself is serialized by an atomic mkdir so two daemons that both
 * see a dead socket cannot both bind.
 */
export async function acquire(server: http.Server, sockPath: string): Promise<void> {
  const guard = path.join(path.dirname(sockPath), 'takeover.lock')
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await listen(server, sockPath) === 'ok') return
    if (await probe(sockPath)) throw new AlreadyRunning()
    let held = false
    try { fs.mkdirSync(guard); held = true } catch {
      try { if (Date.now() - fs.statSync(guard).mtimeMs > 5000) fs.rmdirSync(guard) } catch {}
    }
    if (!held) { await sleep(25); continue }
    try {
      if (await probe(sockPath)) throw new AlreadyRunning()
      unlinkQuiet(sockPath)
      if (await listen(server, sockPath) === 'ok') return
    } finally { try { fs.rmdirSync(guard) } catch {} }
  }
  throw new Error('could not take over the ingest socket')
}

