// Test harness for the controls relay: a daemon with routes, a page-style HTTP caller and a fake mod on the ingest socket.
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type Routes } from './routes.ts'
import { SessionStore } from './store.ts'
import { COOKIE } from './http.ts'
import { sockRequest } from './socket.ts'
import { sockPathOf } from './run.ts'
import { asst, user } from './test-fixtures.ts'
import type { ControlRelay, ControlsState } from '../shared/controls-protocol.ts'

export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export interface Kit {
  dir: string
  d: Daemon
  routes: Routes
  logged: string[]
  sock(method: string, p: string, body?: unknown): ReturnType<typeof sockRequest>
  call(method: 'GET' | 'POST', p: string, o?: CallOpts): Promise<{ status: number; json: any; headers: http.IncomingHttpHeaders }>
  mod(session?: string): FakeMod
  close(): Promise<void>
}
export interface CallOpts { cookie?: boolean; mdp?: boolean; origin?: string | null; bearer?: string | null; host?: string; body?: unknown; headers?: Record<string, string> }
export interface FakeMod { lines: ControlRelay[]; closed: Promise<void>; abort(): void; opened: Promise<void> }

export const baseState = (over: Partial<ControlsState> = {}): ControlsState => ({
  rev: 1, status: 'idle', turn: false,
  mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' },
  model: { value: 'opus', id: 'claude-opus-5-5', options: ['default', 'sonnet', 'opus'], locked: false },
  effort: { value: 'high', levels: ['low', 'medium', 'high'], source: 'settings' },
  thinking: { value: true, locked: false },
  cwd: '/Users/someone/work/proj',
  ...over,
})

export async function startKit(opts: { timeoutMs?: number; home?: string } = {}): Promise<Kit> {
  const dir = fs.mkdtempSync('/tmp/mdc')
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  const logged: string[] = []
  const d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000, log: l => logged.push(l) })
  const routes = registerRoutes(d, { log: l => logged.push(l), store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000, controlsTimeoutMs: opts.timeoutMs, controlsHome: opts.home })
  const sock = (method: string, p: string, body?: unknown) => sockRequest(sockPathOf(d.runDir), method, p, body)
  await sock('POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] })
  const call: Kit['call'] = (method, p, o = {}) => {
    const { cookie = true, mdp = true, origin = `http://127.0.0.1:${d.port}`, bearer = null } = o
    const headers: Record<string, string> = { host: o.host ?? `127.0.0.1:${d.port}`, ...o.headers }
    if (cookie) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
    if (mdp) headers['x-mdp'] = '1'
    if (origin !== null) headers.origin = origin
    if (bearer !== null) headers.authorization = `Bearer ${bearer}`
    const body = o.body === undefined ? undefined : JSON.stringify(o.body)
    if (body) { headers['content-type'] = 'application/json'; headers['content-length'] = String(Buffer.byteLength(body)) }
    return new Promise((resolve, reject) => {
      const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p, headers }, res => {
        let t = ''
        res.on('data', c => (t += c))
        res.on('end', () => { let json: any = t; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode!, json, headers: res.headers }) })
      })
      r.on('error', reject)
      r.end(body)
    })
  }
  const mod: Kit['mod'] = (session = 's1') => {
    const lines: ControlRelay[] = []
    let req!: http.ClientRequest
    let opened!: () => void
    const op = new Promise<void>(r => (opened = r))
    const closed = new Promise<void>(resolve => {
      req = http.get({ socketPath: sockPathOf(d.runDir), path: `/control/wait?session=${session}` }, res => {
        opened()
        let t = ''
        res.on('data', c => {
          t += c
          let i
          while ((i = t.indexOf('\n')) >= 0) { const l = t.slice(0, i); t = t.slice(i + 1); if (l) lines.push(JSON.parse(l)) }
        })
        res.on('end', () => resolve())
        res.on('error', () => resolve())
        res.on('close', () => resolve())
      })
      req.on('error', () => resolve())
    })
    return { lines, closed, abort: () => req.destroy(), opened: op }
  }
  return {
    dir, d, routes, logged, sock, call, mod,
    async close() { routes.close(); await d.close(); fs.rmSync(dir, { recursive: true, force: true }) },
  }
}

export async function until(f: () => boolean, ms = 2000) {
  const t0 = Date.now()
  while (!f()) { if (Date.now() - t0 > ms) throw new Error('timed out waiting'); await sleep(10) }
}

/** Answers every relayed line of a fake mod with `fn(line)` (undefined: stay silent). Returns a stop function. */
export function answerer(k: Kit, m: FakeMod, fn: (l: ControlRelay) => Record<string, unknown> | undefined, session = 's1') {
  let n = 0, stopped = false
  void (async () => {
    while (!stopped) {
      while (n < m.lines.length) {
        const l = m.lines[n++]!
        const r = fn(l)
        if (r) await k.sock('POST', `/control/${l.id}/result`, { session, ...r })
      }
      await sleep(5)
    }
  })()
  return () => { stopped = true }
}

/** An SSE reader: the frames received so far, parsed. */
export function sse(k: Kit, p: string): { frames: { id?: string; event: string; data: any }[]; abort(): void; ready: Promise<void> } {
  const frames: { id?: string; event: string; data: any }[] = []
  let ready!: () => void
  const rd = new Promise<void>(r => (ready = r))
  const req = http.get({ host: '127.0.0.1', port: k.d.port, path: p, headers: { cookie: `${COOKIE}_${k.d.port}=${k.d.token}`, 'x-mdp': '1' } }, res => {
    ready()
    let t = ''
    res.on('data', c => {
      t += c
      let i
      while ((i = t.indexOf('\n\n')) >= 0) {
        const block = t.slice(0, i); t = t.slice(i + 2)
        const f: any = {}
        for (const line of block.split('\n')) { const m = line.match(/^(id|event|data): ?(.*)$/); if (m) f[m[1]!] = m[1] === 'data' ? JSON.parse(m[2]!) : m[2] }
        if (f.event) frames.push(f)
      }
    })
  })
  req.on('error', () => {})
  return { frames, abort: () => req.destroy(), ready: rd }
}
