import http from 'node:http'
import net from 'node:net'
import fs from 'node:fs'
import { Router } from './http.ts'

/** Does something answer on this Unix socket? */
export function probe(sockPath: string, timeoutMs = 1000): Promise<boolean> {
  return new Promise(resolve => {
    const c = net.connect(sockPath)
    const done = (ok: boolean) => { c.destroy(); resolve(ok) }
    c.setTimeout(timeoutMs, () => done(false))
    c.once('connect', () => done(true))
    c.once('error', () => done(false))
  })
}

/** Creates the HTTP server for the ingest socket (no token: the run dir is 0700). */
export function createSocketServer(router: Router): http.Server {
  return http.createServer((req, res) => {
    router.dispatch(req, res, new URL(req.url ?? '/', 'http://sock')).catch(() => res.destroy())
  })
}

/** Small client for the socket: JSON in/out. */
export function sockRequest(sockPath: string, method: string, path: string, body?: unknown, timeoutMs = 2000): Promise<{ status: number; json: any }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : JSON.stringify(body)
    const req = http.request({ socketPath: sockPath, method, path, timeout: timeoutMs, headers: data ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } : {} }, res => {
      const chunks: Buffer[] = []
      res.on('data', c => chunks.push(c))
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8')
        let json: any = null
        try { json = JSON.parse(text) } catch { json = text }
        resolve({ status: res.statusCode ?? 0, json })
      })
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    req.end(data)
  })
}

export const unlinkQuiet = (p: string) => { try { fs.unlinkSync(p) } catch {} }
