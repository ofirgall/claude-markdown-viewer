// Vim mode's state for the composer (composer-nvim D5, D8): the page's one nvim, its status and fallback, and the field
// that drives it. Module-level signals, as draft.ts.
import { batch, createSignal } from 'solid-js'
import type { NvimItem, NvimMode, NvimState } from '../../../shared/nvim-protocol'
import { pastedFiles } from '../attachments/intake'
import { canAttach } from '../attachments/state'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { draftBase, noteSaved, saveOnClose, setText, text, write } from '../draft'
import { createClient, type Client, type Gone } from './client'
import { nvimField, type NvimField } from './field'
import type { NvimMetrics } from './NvimView'

export type NvimStatus = 'off' | 'starting' | 'on' | 'stuck' | 'failed'
export const [nvimStatus, setStatus] = createSignal<NvimStatus>('off')
export const [nvimState, setState] = createSignal<NvimState | null>(null)
/** why the composer is the plain box although vim mode is on */
export const [nvimFailure, setFailure] = createSignal<string | null>(null)

let el: HTMLTextAreaElement | undefined
let session: Session | undefined
let transport: Transport | undefined
let client: Client | undefined
let field: NvimField | undefined
let metrics: NvimMetrics | null = null
/** what nvim was last told */
let size = { cols: 0, maxRows: 0 }
/** the daemon ends an nvim it has no use for with these words; that is no failure */
const CLOSED = /^nvim was closed/

const focused = () => !!el && document.activeElement === el

/** The cells that fit, before the view has measured them: it starts only once there is a state. */
function measure(t: HTMLTextAreaElement): { cols: number; line: number } {
  const cs = getComputedStyle(t)
  const probe = document.createElement('span')
  probe.textContent = '0'.repeat(50)
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:.9rem var(--mono);font-variant-ligatures:none;font-kerning:none'
  t.parentElement!.append(probe)
  const cell = probe.getBoundingClientRect().width / 50
  probe.remove()
  const width = t.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)
  return { cols: cell ? Math.max(1, Math.floor(width / cell)) : 80, line: Math.round((parseFloat(cs.fontSize) || 14.4) * 1.4) }
}
const rowsFor = (line: number) => Math.max(1, Math.min(200, Math.floor(window.innerHeight / 3 / line)))
export const maxRows = (): number => rowsFor(metrics?.line ?? (el ? measure(el).line : 20))

function start(): void {
  if (client || !el || !session?.page || !transport || nvimStatus() === 'failed') return
  const m = measure(el)
  size = { cols: Math.min(500, metrics?.cols ?? m.cols), maxRows: rowsFor(metrics?.line ?? m.line) }
  setStatus('starting')
  const mine: Client = createClient({
    transport,
    start: { ...size, text: text(), page: session.page },
    hooks: {
      state: s => { if (client === mine) batch(() => { setState(s); field?.apply(s) }) },
      status: s => { if (client === mine) setStatus(s) },
      leave: () => { if (focused()) el!.blur() }, // the blur writes the draft
      write: () => void write(),
      gone: g => { if (client === mine) gone(g) },
      saved: noteSaved,
      lost: saveOnClose,
      online: () => session?.state.status === 'live',
    },
  })
  client = mine
}

function push(item: NvimItem): void {
  if (!client) {
    // a draft or a size needs no nvim: it starts with them
    if (item.t === 'set' || item.t === 'resize') return
    start()
  }
  client?.push(item)
}

function drop(): void {
  client = undefined
  setState(null)
}

function gone(g: Gone): void {
  const had = focused()
  drop()
  setText(g.text)
  if (g.left) { setStatus('off'); if (had) el!.blur(); return } // `:qa`: the next focus starts another
  if (CLOSED.test(g.message)) {
    setStatus('off')
    if (had) push({ t: 'enter' })
    return
  }
  plain(g.message, g.cursor)
}

function plain(why: string, cursor: number): void {
  batch(() => { setFailure(why); setStatus('failed') })
  queueMicrotask(() => el?.setSelectionRange(cursor, cursor))
}

/** the plain box, with what was typed, while nvim does not answer */
export function usePlain(): void {
  if (!client) return
  const p = client.projected()
  const c = client
  drop()
  setText(p.text)
  plain('nvim was not answering.', p.cursor)
  c.dispose() // last: a send waiting for nvim goes on with this text
}

export function retry(): void {
  batch(() => { setFailure(null); setStatus('off') })
  field?.focus()
}

/** the textarea got the focus, however */
export function nvimFocused(): void { if (field) start() }

export function onMouse(item: NvimItem): void { push(item) }
function resize(): void {
  if (!client || !metrics) return
  const next = { cols: Math.min(500, metrics.cols), maxRows: maxRows() }
  if (next.cols === size.cols && next.maxRows === size.maxRows) return
  size = next
  push({ t: 'resize', ...next })
}
export function onMetrics(m: NvimMetrics): void { metrics = m; resize() }

/** Vim mode takes over the textarea; returns the field to register. */
export function attachNvim(t: HTMLTextAreaElement): NvimField {
  el = t
  field = nvimField(t, {
    state: () => nvimState(),
    mode: (): NvimMode => client?.mode() ?? 'insert',
    push,
    settle: () => client?.settle(),
    text,
    show: setText,
    isAttachment: data => canAttach() && !!pastedFiles(data),
  })
  return field
}
export function detachNvim(): void { field?.detach(); field = undefined }

/** The session's side: its `nvim` events, reconnects and the page's closing. Returns the disposer. */
export function installNvim(s: Session, t: Transport): () => void {
  session = s
  transport = t
  const offEvent = s.onNvim(e => client?.event(e))
  const offAgain = s.onReconnect(() => client?.resync())
  // a key in flight is not lost: it goes again with a draft write that outlives the page
  const closing = () => {
    if (client?.settle() && !client.save({ base: draftBase() })) saveOnClose(client.projected().text)
  }
  window.addEventListener('pagehide', closing)
  window.addEventListener('resize', resize)
  // the daemon ends one with no input for 30 minutes: a composer someone sits in front of is in use
  const awake = setInterval(() => { if (focused() && !document.hidden) client?.push({ t: 'resize', ...size }) }, 10 * 60_000)
  return () => {
    clearInterval(awake)
    offEvent()
    offAgain()
    window.removeEventListener('pagehide', closing)
    window.removeEventListener('resize', resize)
    const c = client
    drop()
    c?.dispose()
    batch(() => { setStatus('off'); setFailure(null) })
    session = transport = el = undefined
    metrics = null
  }
}
