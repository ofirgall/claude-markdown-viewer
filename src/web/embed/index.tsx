// The packaged entry (mobile-viewer D1): `mountConversation(el, options)` shows one session's conversation inside an element of
// the host application, with every byte of data coming through the host's Transport (D2). Solid is bundled inside, so the host
// never imports it. The viewer's CSS is scoped under the mount element (vite.embed.config.ts, scope-css.ts).
//
// One conversation can be mounted at a time: the conversation scrolls the host page (the list works on the window), so it
// is for a screen of its own, and a few document-level hooks (`#content`, `header`) are looked up by one instance.
import { Match, Switch, createEffect, createSignal, on as onChange } from 'solid-js'
import { render } from 'solid-js/web'
import '../styles/base.css'
import '../styles/markdown.css'
import '../styles/hljs.css'
import '../styles/diagrams.css'
import '../conversation/conversation.css'
import '../conversation/controls.css'
import '../conversation/phone.css'
import '../conversation/review.css'
import '../conversation/agents.css'
import '../conversation/island.css'
import './embed.css'
import { PROTOCOL, type Ask, type AskKind, type Protocol } from '../../shared/ask-protocol'
import { App } from '../conversation/App'
import { askTitle } from '../conversation/asks/forms'
import { openAsk } from '../conversation/asks/state'
import { createSessionRoot, type Session } from '../conversation/data/session'
import { TransportProvider, type Transport, type TransportState, type UploadOptions } from '../conversation/data/transport'
import { gone, resetDraft } from '../conversation/draft'
import { resetControls } from '../conversation/controls/state'
import { setHostActions, type HeaderAction } from '../conversation/host'
import { LayoutProvider, type Layout } from '../conversation/layout'
import { registerList } from '../conversation/nav'
import { initTheme, initWidth, setPrefsRoot, setTheme } from '../conversation/prefs'
import { currentTurn, resetUi, setAppRoot, setEmbedded, turnCount } from '../conversation/ui'
import { disposeDiagrams } from '../diagrams'
import { disposeWorker } from '../render/md'

export { fetchEvents } from '../conversation/data/fetch-events'
export { SSE_NAMES } from '../conversation/data/transport'
export type { Transport, TransportState, UploadOptions, HeaderAction, Layout, Protocol }

/** The data protocol major this build speaks (shared/ask-protocol.ts). Another major shows the "update" notice. */
export const SUPPORTED_PROTOCOL_MAJOR = PROTOCOL.major

export interface PendingAsk { id: string; kind: AskKind; answerable: boolean; /** one line, as the banner shows it */ title: string }
/** The state of the session's agent: its draft and prompt operations. */
export type AgentState = 'reachable' | 'unavailable' | 'ended'

export interface MountOptions {
  /** the session id (the transport's paths are relative to it) */
  session: string
  transport: Transport
  /** default `phone` */
  layout?: Layout
  /** header buttons, such as a "Terminal" action */
  actions?: HeaderAction[]
  /** set the colour mode; without it, the system's */
  theme?: 'dark' | 'light'
  on?: {
    /** the turn the reader is on (1-based, 0 before there are turns) and how many there are */
    turn?(n: number, total: number): void
    /** the asks open for the session, oldest first; called when they change (an empty list: none) */
    ask?(asks: PendingAsk[]): void
    /** the agent became reachable or unreachable, or the session ended (its draft is gone) */
    agent?(state: AgentState): void
    /** the event stream's state */
    status?(state: TransportState | 'missing'): void
    /** the daemon's data protocol is not one this build supports: the notice is showing, no data was rendered */
    update?(info: { daemon: Protocol | null; supported: number }): void
  }
}

/** Unmounts the conversation; also available as `.unmount()`. */
export type Unmount = (() => void) & {
  unmount(): void
  /** Open the ask form (desktop dialog or phone sheet) on the open ask with this id; false when no open ask has it. */
  openAsk(id: string): boolean
}

let active: (() => void) | undefined

function UpdateNotice() {
  return (
    <div class="mdp-update" role="alert" data-testid="update-notice">
      <h2>Update needed</h2>
      <p>This conversation view and the preview daemon on the computer speak different versions of the data protocol. Update the app (or the viewer on the computer) to see this conversation.</p>
    </div>
  )
}

/** Compatible when the daemon names our major, or names none (a daemon older than the protocol field). */
const compatible = (p: Protocol | undefined): boolean => !p || p.major === SUPPORTED_PROTOCOL_MAJOR

function Root(p: { session: Session; options: MountOptions }) {
  const [verdict, setVerdict] = createSignal<'pending' | 'ok' | 'update'>('pending')
  // decided once, from the first index the daemon returns (the index events that follow carry no protocol)
  createEffect(() => {
    if (verdict() !== 'pending') return
    const s = p.session.state
    if (!s.index && s.status !== 'missing') return
    const proto = s.index?.protocol
    if (compatible(proto)) return setVerdict('ok')
    setVerdict('update')
    p.session.close() // no turns, no stream
    p.options.on?.update?.({ daemon: proto ?? null, supported: SUPPORTED_PROTOCOL_MAJOR })
  })

  const cb = p.options.on ?? {}
  createEffect(onChange([currentTurn, turnCount], ([n, total]) => cb.turn?.(n, total)))
  createEffect(() => {
    const asks: PendingAsk[] = p.session.state.asks.map((a: Ask) => ({ id: a.id, kind: a.kind, answerable: a.answerable, title: askTitle(a) }))
    cb.ask?.(asks)
  })
  createEffect(onChange(() => (gone() ? 'ended' : p.session.state.prompt ? (p.session.state.prompt.reachable ? 'reachable' : 'unavailable') : undefined), s => { if (s) cb.agent?.(s) }))
  createEffect(onChange(() => p.session.state.status, s => cb.status?.(s)))

  return (
    <Switch>
      <Match when={verdict() === 'update'}><UpdateNotice /></Match>
      <Match when={verdict() === 'ok'}>
        <TransportProvider value={p.options.transport}>
          <LayoutProvider layout={p.options.layout ?? 'phone'}><App session={p.session} /></LayoutProvider>
        </TransportProvider>
      </Match>
    </Switch>
  )
}

export function mountConversation(el: HTMLElement, options: MountOptions): Unmount {
  if (active) throw new Error('a conversation is already mounted: unmount it first')
  const scroll = { x: window.scrollX, y: window.scrollY } // the host page's place, given back on unmount
  // the mount element is the app's root: state classes, theme and width live on it, not on the host's document
  el.classList.add('mdp-embed')
  if ((navigator as any).userAgentData) el.classList.add('cv') // content-visibility inside turns is only stable in Chromium
  setEmbedded(true)
  setAppRoot(el)
  setPrefsRoot(el)
  resetUi()
  setHostActions(options.actions ?? [])
  initWidth()
  if (options.theme) setTheme(options.theme)
  else initTheme()
  const session = createSessionRoot(options.session, { transport: options.transport, reload: () => {} /* version skew is the protocol check's, not a reload */ })
  const dispose = render(() => <Root session={session} options={options} />, el)

  let done = false
  const unmount = (): void => {
    if (done) return
    done = true
    active = undefined
    dispose() // the tree's effects and the listeners they own (list, keys, swipe, composer, files history)
    session.close() // the event stream, the retry timer, the session's own effects
    disposeDiagrams()
    disposeWorker()
    registerList(undefined)
    resetDraft()
    resetControls()
    resetUi()
    setHostActions([])
    const root = document.documentElement
    for (const v of ['--composer-h', '--ask-h', '--status-h', '--header-h', '--bar-top', '--kb']) root.style.removeProperty(v)
    ;(window as any).__list = undefined
    el.replaceChildren()
    el.classList.remove('mdp-embed', 'cv', 'layout-phone', 'turns-open', 'files-pinned', 'files-visible', 'file-open', 'review-open', 'mmd-locked', 'agent-open', 'agents-open')
    el.removeAttribute('data-theme')
    el.style.removeProperty('--w')
    for (const a of ['class', 'style']) if (!el.getAttribute(a)) el.removeAttribute(a) // no empty attributes left on the host's element
    setAppRoot(undefined)
    setEmbedded(false)
    setPrefsRoot(undefined)
    window.scrollTo(scroll.x, scroll.y)
    requestAnimationFrame(() => window.scrollTo(scroll.x, scroll.y)) // again once the host has put its own page back
  }
  active = unmount
  return Object.assign(unmount, { unmount, openAsk })
}
