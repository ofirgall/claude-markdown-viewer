// Test-only host for the embed build (e2e/embed.spec.ts): a page that is not the viewer, with a fake transport and
// instruments that show what the embed leaves behind (listeners, observers, workers, intervals, open streams).
// It loads the built dist/embed (copied to /embed/ by the e2e web server), not the sources.
export {}

const w = window as any

// ---- instruments, installed before the embed is imported
type Rec = { target: EventTarget; type: string; fn: unknown; capture: boolean }
const listeners: Rec[] = []
const capOf = (o: unknown) => (typeof o === 'boolean' ? o : !!(o as any)?.capture)
const add = EventTarget.prototype.addEventListener
const rem = EventTarget.prototype.removeEventListener
EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: any, o?: any) {
  if (fn && !listeners.some(l => l.target === this && l.type === type && l.fn === fn && l.capture === capOf(o))) listeners.push({ target: this, type, fn, capture: capOf(o) })
  return add.call(this, type, fn, o)
} as typeof add
EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, fn: any, o?: any) {
  const i = listeners.findIndex(l => l.target === this && l.type === type && l.fn === fn && l.capture === capOf(o))
  if (i >= 0) listeners.splice(i, 1)
  return rem.call(this, type, fn, o)
} as typeof rem
const name = (t: EventTarget) => (t === window ? 'window' : t === document ? 'document' : t instanceof Element ? t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') : 'other')
/** listeners that outlive their element do not matter: only those on the window, the document and connected nodes */
// (Playwright puts capture listeners of its own on the window while it acts: they are not the embed's)
const PW = new Set(['__playwright_global_listeners_check__', 'mousemove', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'touchcancel', 'mousedown', 'mouseup', 'click', 'auxclick', 'dblclick', 'contextmenu'])
const reachable = (t: EventTarget) => t === window || t === document || (t instanceof Node && t.isConnected)

let workersMade = 0, workersEnded = 0
const NativeWorker = Worker
w.Worker = class extends NativeWorker {
  constructor(u: string | URL, o?: WorkerOptions) { super(u, o); workersMade++ }
  terminate() { workersEnded++; super.terminate() }
}
const observing = new Map<object, string>()
for (const k of ['ResizeObserver', 'IntersectionObserver', 'MutationObserver'] as const) {
  const N = w[k] as any
  w[k] = class extends N {
    observe(...a: unknown[]) {
      const at = new Error().stack ?? ''
      if (!observing.has(this) && !at.includes('InjectedScript')) observing.set(this, k + ' ' + at.split('\n').slice(2, 5).join(' | ')) // (Playwright's own observer is not the embed's)
      return super.observe(...a)
    }
    disconnect() { observing.delete(this); return super.disconnect() }
  }
}
const intervals = new Set<number>()
const si = window.setInterval.bind(window), ci = window.clearInterval.bind(window)
w.setInterval = (...a: Parameters<typeof setInterval>) => { const id = si(...a) as unknown as number; intervals.add(id); return id }
w.clearInterval = (id: number) => { intervals.delete(id); ci(id) }

// object URLs made and not revoked (attachment thumbnails, the viewer)
const urlsHeld = new Set<string>()
const mk = URL.createObjectURL.bind(URL), rv = URL.revokeObjectURL.bind(URL)
URL.createObjectURL = (o: Blob | MediaSource) => { const u = mk(o); urlsHeld.add(u); return u }
URL.revokeObjectURL = (u: string) => { urlsHeld.delete(u); rv(u) }

// ---- the fake daemon behind the transport
const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(10)
const mermaid = '```mermaid\ngraph TD\n  A[Start] --> B{Cached?}\n  B -- yes --> C[Reuse]\n```'
function turnMd(k: number): string {
  return [para(k, 0), '```ts\nconst answer = 42\n```', k === 4 ? mermaid : para(k, 1), para(k, 2), para(k, 3)].join('\n\n')
}
const N = 6
// the review (change-review 12.1): with `fake.review` set before mount, the daemon serves changes (protocol minor 3) and
// the last turn holds one Edit call of src/app.ts (no scrolling toward turn 4's diagram, whose engine is not the review's), its change record (a blob) and the turn's changes answer
const REVIEW_PATH = '/w/repo/src/app.ts'
const CHANGE_REF = 'c'.repeat(40)
const reviewHunks = [{ oldStart: 1, oldLines: 4, newStart: 1, newLines: 5, lines: [' const a = 1', '-const b = 2', '+const b = 3', '+const c = 4', ' const d = 5', ' export { a, b, d }'] }]
const editChange = { v: 1, call: 'ed1', tool: 'Edit', path: REVIEW_PATH, status: 'modified', hunks: reviewHunks, add: 2, del: 1, located: true }
const turnChanges = (n: number) => ({ n, rev: 1, files: n === N ? [{ path: REVIEW_PATH, status: 'modified', add: 2, del: 1, net: { path: REVIEW_PATH, status: 'modified', add: 2, del: 1, hunks: reviewHunks, expandable: false }, edits: [{ call: 'ed1', tool: 'Edit', status: 'modified', add: 2, del: 1, located: true, hunks: reviewHunks }] }] : [] })
// the session controls (composer-controls): off unless a test sets `fake.controls`; `fake.noRoutes` answers 404 for commands and paths
const ctlState = (over: Record<string, unknown> = {}) => ({
  rev: 1, status: 'idle', turn: false,
  mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' },
  model: { value: 'opus', id: 'claude-opus-5-5', options: ['default', 'sonnet', 'opus'], locked: false },
  effort: { value: 'high', levels: ['low', 'medium', 'high'], source: 'settings' },
  thinking: { value: true, locked: false },
  cwd: '~/w/repo',
  ...over,
})
// the session status (session-status 8.4): served in the index while `fake.status` is set (before mount); `fake.statusOf()` builds one
const statusOf = (over: Record<string, unknown> = {}) => {
  const now = Date.now()
  return {
    at: now, model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, thinking: true, effort: 'high',
    context: { tokens: 133_500, window: 1_000_000, fill: 50 }, compact: { window: 300_000, threshold: 267_000, enabled: true },
    limits: [
      { kind: 'five_hour', percentUsed: 62, resetsAt: new Date(now + 134 * 60_000).toISOString(), readAt: now, share: 4.2 },
      { kind: 'seven_day', percentUsed: 41, resetsAt: new Date(now + 3 * 86_400_000).toISOString(), readAt: now, share: null },
    ],
    cost: { usd: 1.234 }, email: 'me@example.com', worktree: { name: 'fix-x', path: '/w/repo/.claude/worktrees/fix-x', branch: 'fix-x' },
    ...over,
  }
}
// the agents (subagent-view 13.1): with `fake.agents` set before mount, the index reports agents, the last turn holds an Agent call linked
// to `ag1` (running) and the stream sends the session's agents; `fake.agentRoutes404` answers 404 for `a/<id>…` (a host that does not forward them)
const AG_IN = 'a'.repeat(40), AG_OUT = 'b'.repeat(40)
const agentSummaries = () => fake.agentList.map(a => ({ ...a }))
const agentOf = (id: string) => agentSummaries().find(a => a.id === id)
const fake = {
  agents: false,
  agentRoutes404: false,
  agentList: [
    { id: 'ag1', call: 'toolu_AG', turn: 6, type: 'Explore', description: 'audit the routes', background: false, kind: 'subagent', status: 'running', startedAt: Date.now() - 5000, runs: 1, rev: 1, sealed: false, live: { k: 1, rev: 1 }, model: 'claude-haiku-5-5' },
    { id: 'ag2', call: 'toolu_AG2', turn: 6, type: 'Plan', description: 'plan the fix', background: false, kind: 'subagent', status: 'completed', startedAt: Date.now() - 9000, endedAt: Date.now() - 2000, durationMs: 7000, runs: 1, rev: 2, sealed: true, model: 'claude-haiku-5-5' },
  ] as Record<string, any>[],
  status: undefined as undefined | Record<string, unknown>,
  statusOf,
  protocol: { major: 1, minor: 0 } as { major: number; minor: number } | undefined,
  /** serve the change routes (sets the protocol's minor to 3 at mount) */
  review: false,
  controls: undefined as undefined | { available: boolean; state?: unknown },
  ctlState,
  noRoutes: false,
  /** POSTs to stop/controls are held (never answered) while true */
  holdControls: false,
  /** the paths requests, and whether each was aborted */
  pathReqs: [] as { q: string; aborted: () => boolean }[],
  commands: [
    { name: 'compact', description: 'Clear the conversation but keep a summary', source: 'builtin' },
    { name: 'config', description: 'Open the config panel', source: 'builtin' },
    { name: 'opsx:propose', description: 'Propose a new change', source: 'plugin', plugin: 'opsx' },
  ],
  /** paths answers wait this long (ms) */
  pathsDelay: 0,
  // ---- attachments (prompt-attachments 10.1): `upload` is on the transport only while `withUpload` is set at mount
  withUpload: false,
  /** the status an upload answers (201 stores it; 404 is a host without the route) */
  uploadStatus: 201,
  /** uploads report half their bytes, then wait for `releaseUploads()` */
  holdUploads: false,
  uploads: [] as { path: string; size: number; type: string; aborted: boolean; done: boolean }[],
  held: [] as (() => void)[],
  releaseUploads() { for (const r of fake.held.splice(0)) r() },
  /** stored attachments (id → bytes), served at `attachments/<id>` through `fetch` */
  stored: new Map<string, Blob>(),
  /** the last turn's prompt carries this image attachment (set before mount) */
  turnImage: false,
  /** the session's agent is gone: no composer (set before mount) */
  noAgent: false,
  /** with `turnImage`: it is a terminal image, its marker in the prompt (terminal-prompt-images) */
  turnMark: false,
  fetched: [] as string[],
  posts: [] as { path: string; body: string }[],
  streams: [] as { on: (t: string, d: string, id?: string) => void; onState: (s: string) => void; open: boolean }[],
  openStreams: () => fake.streams.filter(s => s.open).length,
  emit(type: string, data: unknown, id?: string) { for (const s of fake.streams) if (s.open) s.on(type, JSON.stringify(data), id) },
  index() {
    return {
      id: 'embed-1', seq: 10, title: 'Embedded conversation', meta: { title: 'Embedded conversation', id: 'embed-1', workspace: '/w/repo', branch: 'main', repoUrl: null, pr: null },
      options: {}, turnCount: N, files: fake.review ? [{ path: REVIEW_PATH, turns: [N], edits: 1, isMarkdown: false }] : [],
      turns: Array.from({ length: N }, (_, i) => ({ n: i + 1, rev: 1, sealed: true, prompt: `Prompt of turn ${i + 1}`, failed: false, counts: { code: 1, diagrams: i + 1 === 4 ? 1 : 0 }, items: 1, ...(fake.turnImage && i + 1 === N ? { attachments: 1 } : {}) })),
      prompt: { reachable: !fake.noAgent, ops: { read: 'plugin', fill: 'plugin', submit: 'plugin', steer: null } },
      asks: [] as unknown[],
      ...(fake.review ? { protocol: { major: 1, minor: 3 } } : fake.protocol ? { protocol: fake.protocol } : {}),
      ...(fake.controls ? { controls: fake.controls } : {}),
      ...(fake.status ? { status: fake.status } : {}),
      ...(fake.agents ? { agents: { total: fake.agentList.length, running: fake.agentList.filter(a => a.status === 'running').length } } : {}),
    }
  },
}
const TURN_IMAGE = 'a'.repeat(32)
async function pngBlob(w: number, h: number): Promise<Blob> {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = '#c84'; g.fillRect(0, 0, w, h)
  g.fillStyle = '#248'; g.fillRect(0, h * 0.4, w, h * 0.2)
  return new Promise(r => c.toBlob(b => r(b!), 'image/png'))
}
const hex32 = async (b: Blob) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32)
/** The optional upload: progress as the host reports it, abort on the signal, the daemon's answer as a Response. */
async function upload(path: string, body: Blob, o: { signal?: AbortSignal; onProgress?(sent: number, total: number): void } = {}): Promise<Response> {
  const rec = { path, size: body.size, type: body.type, aborted: false, done: false }
  fake.uploads.push(rec)
  const abort = () => new DOMException('aborted', 'AbortError')
  if (o.signal?.aborted) { rec.aborted = true; throw abort() }
  o.onProgress?.(Math.round(body.size / 2), body.size)
  await new Promise<void>((resolve, reject) => {
    o.signal?.addEventListener('abort', () => { rec.aborted = true; reject(abort()) }, { once: true })
    if (fake.holdUploads) fake.held.push(resolve)
    else setTimeout(resolve, 30)
  })
  o.onProgress?.(body.size, body.size)
  rec.done = true
  if (fake.uploadStatus === 404) return new Response('', { status: 404 })
  if (fake.uploadStatus !== 201) return json({ error: 'unsupported', message: 'Refused' }, fake.uploadStatus)
  const id = await hex32(body)
  fake.stored.set(id, body)
  const name = new URLSearchParams(path.split('?')[1] ?? '').get('name') ?? 'file'
  const kind = body.type.startsWith('image/') ? 'image' : body.type === 'application/pdf' ? 'pdf' : 'text'
  return json({ id, name, kind, mediaType: body.type || 'text/plain', size: body.size }, 201)
}
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'content-type': 'application/json' } })
const transport = {
  async fetch(path: string, init: RequestInit = {}) {
    fake.fetched.push(path)
    if ((init.method ?? 'GET') !== 'GET') {
      fake.posts.push({ path, body: String(init.body ?? '') })
      if ((path === 'stop' || path === 'controls') && fake.holdControls) return new Promise<Response>(() => {})
      if (path === 'controls') return json({ result: 'done', state: (fake.controls as any)?.state })
      if (path === 'stop') return json({ result: 'idle' })
      return json({ ok: true, rev: 1, text: '' })
    }
    if (path === 'commands') return fake.noRoutes ? new Response('', { status: 404 }) : json({ rev: 'c1', commands: fake.commands }, 200)
    if (path.startsWith('paths?')) {
      if (fake.noRoutes) return new Response('', { status: 404 })
      const q = new URLSearchParams(path.slice(6)).get('q') ?? ''
      const sig = init.signal
      fake.pathReqs.push({ q, aborted: () => !!sig?.aborted })
      const items = ['src/app.ts', 'src/composer.tsx', 'README.md'].filter(p => p.toLowerCase().includes(q.toLowerCase())).map(p => ({ path: p, dir: false }))
      return new Promise<Response>((resolve, reject) => {
        const t = setTimeout(() => resolve(json({ root: '~/w/repo', items, truncated: false })), fake.pathsDelay)
        sig?.addEventListener('abort', () => { clearTimeout(t); reject(new DOMException('aborted', 'AbortError')) })
      })
    }
    if (path === 'index') return json(fake.index())
    const t = /^t\/(\d+)/.exec(path)
    if (t) {
      const n = Number(t[1])
      const marked = fake.turnImage && fake.turnMark && n === N
      const atts = fake.turnImage && n === N ? { attachments: [{ id: TURN_IMAGE, name: marked ? 'Image #1' : 'photo.png', kind: 'image', mediaType: 'image/png', size: 1000, ...(marked ? { mark: 1 } : {}) }] } : {}
      const agentCalls = fake.agents && n === N
        ? [{ kind: 'tools', calls: fake.agentList.map(a => ({ id: a.call, name: 'Agent', label: `Agent — ${a.description}`, status: 'done', inRef: AG_IN, outRef: AG_OUT, inBytes: 40, outBytes: 20, agent: a.id })) }]
        : []
      const edit = fake.review && n === N
        ? [{ kind: 'tools', calls: [{ id: 'ed1', name: 'Edit', label: `Edit — ${REVIEW_PATH}`, status: 'done', inRef: 'd'.repeat(40), outRef: 'e'.repeat(40), inBytes: 10, outBytes: 10, change: { ref: CHANGE_REF, add: 2, del: 1 } }] }]
        : []
      return json({ n, rev: 1, sealed: true, prompt: marked ? `Prompt of turn ${n} [Image #1]` : `Prompt of turn ${n}`, failed: false, items: [{ kind: 'text', md: turnMd(n) }, ...edit, ...agentCalls], ...atts })
    }
    const a = /^attachments\/([0-9a-f]{32})$/.exec(path)
    if (a) {
      if (a[1] === TURN_IMAGE && !fake.stored.has(TURN_IMAGE)) fake.stored.set(TURN_IMAGE, await pngBlob(240, 160))
      const b = fake.stored.get(a[1]!)
      return b ? new Response(b, { status: 200, headers: { 'content-type': b.type || 'application/octet-stream' } }) : new Response('', { status: 404 })
    }
    if (path === 'draft') return json({ text: '', rev: 0 })
    if (fake.agents) {
      if (path === `blob/${AG_IN}`) return new Response('{"description":"audit the routes","prompt":"Audit every route"}', { status: 200 })
      if (path === `blob/${AG_OUT}`) return new Response('The audit report: all routes checked.', { status: 200 })
      if (path === 'agents') return json({ agents: agentSummaries() })
      const ag = /^a\/([^/?]+)(\/r\/(\d+))?/.exec(path)
      if (ag) {
        const a = agentOf(decodeURIComponent(ag[1]!))
        if (fake.agentRoutes404 || !a) return new Response('', { status: 404 })
        const line = { n: 1, rev: a.rev, sealed: a.sealed, prompt: `Task of ${a.description}`, failed: false, counts: { code: 0, diagrams: 0 }, items: 2 }
        if (!ag[2]) return json({ ...a, runList: [line] })
        return json({ n: 1, rev: a.rev, sealed: a.sealed, prompt: `Task of ${a.description}`, failed: false, items: [{ kind: 'text', md: `Step one of ${a.description}.` }, { kind: 'text', md: 'Step two.' }] })
      }
    }
    if (fake.review) {
      if (path === `blob/${CHANGE_REF}`) return json(editChange)
      const ch = /^changes\/t\/(\d+)/.exec(path)
      if (ch) return json(turnChanges(Number(ch[1])))
      if (path.startsWith('git?')) return json({ unavailable: 'not-a-repo', message: 'The workspace is not a git repository.' })
    }
    return new Response('', { status: 404 })
  },
  events(_path: string, on: (t: string, d: string, id?: string) => void, onState: (s: string) => void) {
    const s = { on, onState, open: true }
    fake.streams.push(s)
    queueMicrotask(() => {
      if (!s.open) return
      onState('live')
      if (fake.agents) on('agents', JSON.stringify({ agents: agentSummaries() }))
    })
    return () => { s.open = false }
  },
}

// ---- the host
const events: unknown[] = []
const clicks: string[] = []
let handle: (() => void) | undefined
let base: Rec[] = []
w.__host = {
  fake, events, clicks, transport,
  workers: () => ({ made: workersMade, ended: workersEnded }),
  intervals: () => intervals.size,
  objectUrls: () => urlsHeld.size,
  observers: () => observing.size,
  observerInfo: () => [...observing.values()],
  /** listeners added since mount() that are still there (and reachable) */
  leftover: () => listeners.filter(l => !base.includes(l) && reachable(l.target) && !(l.target === window && (l.type === '__playwright_global_listeners_check__' || (l.capture && PW.has(l.type))))).map(l => `${name(l.target)}:${l.type}`),
  async mount(opts: Record<string, unknown> = {}) {
    if (!document.querySelector('link[data-embed]')) {
      const l = document.createElement('link')
      l.rel = 'stylesheet'; l.href = '/embed/mdp-embed.css'; l.dataset.embed = '1'
      document.head.append(l)
      await new Promise(r => { l.onload = l.onerror = () => r(null) })
    }
    const url = '/embed/mdp-embed.js' // built separately (the e2e web server copies dist/embed here), so not a module the harness build resolves
    const mod = await import(/* @vite-ignore */ url)
    base = [...listeners]
    handle = mod.mountConversation(document.getElementById('host')!, {
      session: 'embed-1',
      transport: fake.withUpload ? { ...transport, upload } : transport,
      actions: [{ id: 'terminal', label: 'Terminal', onClick: () => clicks.push('terminal') }, { id: 'back', label: 'Back', placement: 'start', onClick: () => clicks.push('back') }],
      on: {
        turn: (n: number, total: number) => events.push({ turn: [n, total] }),
        ask: (a: unknown[]) => events.push({ ask: a }),
        agent: (s: string) => events.push({ agent: s }),
        status: (s: string) => events.push({ status: s }),
        update: (i: unknown) => events.push({ update: i }),
      },
      ...opts,
    })
    return mod
  },
  openAsk: (id: string) => (handle as any)?.openAsk(id) as boolean,
  unmount() { handle?.(); handle = undefined },
}
