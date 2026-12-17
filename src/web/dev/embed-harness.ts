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

// ---- the fake daemon behind the transport
const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(10)
const mermaid = '```mermaid\ngraph TD\n  A[Start] --> B{Cached?}\n  B -- yes --> C[Reuse]\n```'
function turnMd(k: number): string {
  return [para(k, 0), '```ts\nconst answer = 42\n```', k === 4 ? mermaid : para(k, 1), para(k, 2), para(k, 3)].join('\n\n')
}
const N = 6
const fake = {
  protocol: { major: 1, minor: 0 } as { major: number; minor: number } | undefined,
  fetched: [] as string[],
  posts: [] as { path: string; body: string }[],
  streams: [] as { on: (t: string, d: string, id?: string) => void; onState: (s: string) => void; open: boolean }[],
  openStreams: () => fake.streams.filter(s => s.open).length,
  emit(type: string, data: unknown, id?: string) { for (const s of fake.streams) if (s.open) s.on(type, JSON.stringify(data), id) },
  index() {
    return {
      id: 'embed-1', seq: 10, title: 'Embedded conversation', meta: { title: 'Embedded conversation', id: 'embed-1', workspace: '/w/repo', branch: 'main', repoUrl: null, pr: null },
      options: {}, turnCount: N, files: [],
      turns: Array.from({ length: N }, (_, i) => ({ n: i + 1, rev: 1, sealed: true, prompt: `Prompt of turn ${i + 1}`, failed: false, counts: { code: 1, diagrams: i + 1 === 4 ? 1 : 0 }, items: 1 })),
      prompt: { reachable: true, ops: { read: 'plugin', fill: 'plugin', submit: 'plugin', steer: null } },
      asks: [] as unknown[],
      ...(fake.protocol ? { protocol: fake.protocol } : {}),
    }
  },
}
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'content-type': 'application/json' } })
const transport = {
  async fetch(path: string, init: RequestInit = {}) {
    fake.fetched.push(path)
    if ((init.method ?? 'GET') !== 'GET') { fake.posts.push({ path, body: String(init.body ?? '') }); return json({ ok: true, rev: 1, text: '' }) }
    if (path === 'index') return json(fake.index())
    const t = /^t\/(\d+)/.exec(path)
    if (t) { const n = Number(t[1]); return json({ n, rev: 1, sealed: true, prompt: `Prompt of turn ${n}`, failed: false, items: [{ kind: 'text', md: turnMd(n) }] }) }
    if (path === 'draft') return json({ text: '', rev: 0 })
    return new Response('', { status: 404 })
  },
  events(_path: string, on: (t: string, d: string, id?: string) => void, onState: (s: string) => void) {
    const s = { on, onState, open: true }
    fake.streams.push(s)
    queueMicrotask(() => { if (s.open) onState('live') })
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
      transport,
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
