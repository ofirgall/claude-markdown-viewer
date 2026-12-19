// The page's view of the session controls (composer-controls design "State flow", U5): what the chips show comes from the session
// store (`state.controls`, the daemon's last word); this module holds only what is local: one pending request per key, the error
// note, which surface is open, and the request helpers. Module-level signals, as draft.ts, reset by `resetControls()`.
import { batch, createSignal } from 'solid-js'
import { createStore, reconcile } from 'solid-js/store'
import type { ControlError, ControlErrorCode, ControlsBody, Mode, PublicControlsState, StopResult, Surface } from '../../../shared/controls-protocol'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { errorText } from './labels'

export type Key = 'mode' | 'model' | 'effort' | 'thinking'
export interface PendingState { mode?: { from: Mode; to: Mode }; model?: string; effort?: string; thinking?: boolean; stop?: true }

const [sessionSig, setSession] = createSignal<Session | undefined>()
let transport: Transport | undefined
let surface: Surface = 'desktop'

/** One request per key at a time; cleared by the answer, never by an event (U5). */
export const [pending, setPending] = createStore<PendingState>({})
/** The one note for a failed request: shown in the composer, cleared by the next success, dismissal or 8 s. */
export const [controlError, setControlErrorSig] = createSignal<{ key: Key | 'stop'; text: string } | null>(null)
let errTimer: ReturnType<typeof setTimeout> | undefined
const ERROR_MS = 8000
export function setControlError(e: { key: Key | 'stop'; text: string } | null): void {
  clearTimeout(errTimer)
  setControlErrorSig(e)
  if (e) errTimer = setTimeout(() => setControlErrorSig(null), ERROR_MS)
}
export const dismissControlError = (): void => setControlError(null)

/** A Stop was pressed and the turn has not ended yet ("Stopping…"). Cleared when the request fails, answers `idle`, or Stop hides. */
export const [stopping, setStopping] = createSignal(false)

export type SurfaceKind = 'mode' | 'model'
/** The open picker, with the element it is anchored to (the chip or the phone's badge); null when none. */
export const [openSurface, setOpenSurface] = createSignal<{ kind: SurfaceKind; anchor?: HTMLElement } | null>(null)
/** The confirmation for a looser mode (U7): the mode it would request. */
export const [confirming, setConfirming] = createSignal<Mode | null>(null)
/** A picker or the confirmation is open: the page's keymap stands down (keys.ts), as it does for an ask form. */
export const controlsOpen = (): boolean => !!openSurface() || !!confirming()

export function initControls(s: Session, t: Transport, from: Surface): void {
  setSession(s)
  transport = t
  surface = from
}

/** The controls view: null for an older daemon or host (no `controls` on the index). */
export const view = () => sessionSig()?.state.controls ?? null
/** The state to show, only while the controls are available. */
export const cstate = (): PublicControlsState | undefined => { const v = view(); return v?.available ? v.state : undefined }
/** The chips and pickers can show and act (the link `session-status` uses: openControl when true). */
export const canControl = (): boolean => !!cstate()
/** Claude works on a turn (the controls' `turn`, or live-turn's `working` before the first controls event of a turn). */
export const working = (): boolean => !!cstate()?.turn || !!sessionSig()?.state.index?.working
/** Stop shows while the controls are available and Claude works (U1, U2). */
export const showStop = (): boolean => !!view()?.available && working()

let rid = 0
const requestId = (): string => (globalThis.crypto?.randomUUID?.() ?? `r${Date.now().toString(36)}${(++rid).toString(36)}`)

type Answer = { ok: true; body: any } | { ok: false; code: ControlErrorCode | 'network' | 'http'; status?: number; message?: string; state?: PublicControlsState }
async function post(path: 'stop' | 'controls', body: object): Promise<Answer> {
  if (!transport) return { ok: false, code: 'network' }
  let r: Response
  try {
    r = await transport.fetch(path, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', 'x-request-id': requestId() } })
  } catch { return { ok: false, code: 'network' } }
  const d = (await r.json().catch(() => ({}))) as Partial<ControlError> & Record<string, unknown>
  if (r.ok) return { ok: true, body: d }
  // a host or an older daemon without the route: the same as no control channel
  if (r.status === 404) return { ok: false, code: 'unavailable', status: 404 }
  const code = (typeof d.error === 'string' ? d.error : 'http') as ControlErrorCode | 'http'
  return { ok: false, code, status: r.status, message: typeof d.message === 'string' ? d.message : undefined, state: d.state }
}
const applyState = (st: PublicControlsState | undefined): void => { if (st) sessionSig()?.applyControlsState(st) }

/** Stop the running turn (one request; a second press while one is in flight does nothing). */
export async function stop(): Promise<StopResult | null> {
  if (pending.stop || !showStop()) return null
  batch(() => { setPending('stop', true); setStopping(true) })
  const a = await post('stop', { from: surface })
  batch(() => {
    setPending('stop', undefined)
    if (a.ok) {
      setControlError(null)
      if (a.body.result === 'idle') setStopping(false)
    } else {
      setStopping(false)
      setControlError({ key: 'stop', text: `Could not stop: ${errorText(a.code, { message: a.message, status: a.status })}` })
    }
  })
  return a.ok ? (a.body.result as StopResult) : null
}

/** Send one control change. False when a request for the key is already in flight (nothing sent). */
async function change(body: ControlsBody, mark: () => void, target?: Mode): Promise<boolean> {
  const key = body.key
  if (pending[key] !== undefined) return false
  mark()
  const a = await post('controls', { ...body, from: surface })
  batch(() => {
    if (a.ok) applyState(a.body.state)
    else applyState(a.state)
    setPending(key, undefined)
    if (a.ok) setControlError(null)
    else setControlError({ key, text: errorText(a.code, { key, target, reported: a.state?.mode.value, message: a.message, status: a.status }) })
  })
  return true
}

export function setMode(to: Mode, confirm = false): Promise<boolean> {
  const from = cstate()?.mode.value
  if (!from || from === to) return Promise.resolve(false)
  return change({ key: 'mode', value: to, ...(confirm ? { confirm: true as const } : {}) }, () => setPending('mode', { from, to }), to)
}
export const setModel = (value: string): Promise<boolean> => change({ key: 'model', value }, () => setPending('model', value))
export const setEffort = (value: string): Promise<boolean> => change({ key: 'effort', value }, () => setPending('effort', value))
export const setThinking = (value: boolean): Promise<boolean> => change({ key: 'thinking', value }, () => setPending('thinking', value))

/** Open a picker (the `m`/`M` keys, a chip, the status line's model label). Does nothing when the controls can't act. */
export function openControl(kind: SurfaceKind, anchor?: HTMLElement): boolean {
  if (!canControl()) return false
  if (kind === 'mode' && cstate()!.mode.switchable === 'no') return false
  setConfirming(null)
  setOpenSurface({ kind, anchor })
  return true
}
export const closeControl = (): void => { setOpenSurface(null) }

const resetHooks: (() => void)[] = []
/** Run `fn` on resetControls() too (the completion's path request and catalogue: complete/state.ts). */
export const onResetControls = (fn: () => void): void => { resetHooks.push(fn) }

/** Forget everything (the embed's unmount): close any surface, drop pending requests, abort the completion's requests. */
export function resetControls(): void {
  for (const fn of resetHooks) fn()
  batch(() => {
    setPending(reconcile({}))
    setControlError(null)
    setStopping(false)
    setOpenSurface(null)
    setConfirming(null)
    setSession(undefined)
  })
  transport = undefined
  surface = 'desktop'
}
