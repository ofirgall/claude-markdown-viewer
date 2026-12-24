// The agent view (U5): one agent over the conversation, which stays mounted and live underneath. Fixed under the header with its own
// scroller, as the file view and the review; its bar has the way back (to the conversation, or to the parent it was entered from), the
// type and description, status, model, times and the action bar; then all of the agent's runs, nesting again from zero. It follows its
// own end while the reader is at it (within 40 px) and offers "↓ Latest" otherwise (U13). Focus moves to its heading and back to the
// opener. Keys while it shows: Esc, j k d u Space g G and e (the page keymap stands down, keys.ts).
import { Show, createEffect, createSignal, on, onCleanup, onMount } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isPhone } from '../layout'
import { revealAgent } from './reveal'
import { changesSlot, stopSlot } from './slot'
import type { Session } from '../data/session'
import { toggleAllTools } from '../ui'
import { cursorOn } from '../cursor/flags'
import { formOpen } from '../asks/state'
import { controlsOpen } from '../controls/state'
import { overlayOpen } from '../ui'
import { ActionBar } from './ActionBar'
import { AgentStatus } from './AgentCall'
import { AgentRuns } from './AgentRuns'
import { AgentViewContext } from './ctx'
import { marks, modelShort } from './format'
import { agentOpen, confirmOpen, installAgentHistory, popAgentView, pushAgentView, viewAgent, viewStack } from './state'
import { rowStatus } from './status'

const AT_END = 40

const clock = (ms: number | undefined) => (ms === undefined ? '' : new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))

export function AgentView(p: { session: Session }) {
  let box!: HTMLDivElement
  let content!: HTMLDivElement
  let heading!: HTMLHeadingElement
  const [atEnd, setAtEnd] = createSignal(true)
  const id = viewAgent
  const sum = () => { const a = id(); return a ? p.session.agents.summary(a) : undefined }
  const parent = () => { const s = viewStack(); return s.length > 1 ? p.session.agents.summary(s[s.length - 2]!.agent) : undefined }
  const st = () => rowStatus(sum())

  // ---- its own follow rule (U13): at the end (within 40 px) new steps keep it there. Only the reader's own scrolling leaves the end:
  // a pin's scroll event can arrive after the content grew again, and must not read as "scrolled away".
  let following = true
  let intentUntil = 0
  /** a position to hold while the entry's content renders (coming back to a parent), until the reader scrolls */
  let hold: { top: number; until: number } | null = null
  const dist = () => box.scrollHeight - box.clientHeight - box.scrollTop
  const measureEnd = () => {
    const at = dist() <= AT_END
    if (at) following = true
    else if (performance.now() < intentUntil) following = false
    setAtEnd(following || at)
  }
  const toEnd = () => { hold = null; box.scrollTop = box.scrollHeight; following = true; setAtEnd(true) }
  const intent = () => { intentUntil = performance.now() + 800; hold = null }
  onMount(() => {
    const ro = new ResizeObserver(() => {
      if (!agentOpen()) return
      if (hold && performance.now() < hold.until) { if (Math.abs(box.scrollTop - hold.top) >= 1) box.scrollTop = hold.top; return }
      hold = null
      // output must not move the view under the reader's cursor (text-cursor "survives live updates")
      if (following && !cursorOn()) box.scrollTop = box.scrollHeight
      else setAtEnd(dist() <= AT_END)
    })
    ro.observe(content)
    onCleanup(() => ro.disconnect())
    onCleanup(installAgentHistory())
  })

  // open, a nested agent, back: the entry's scroll position (0 for a new one, the parent's when coming back), focus to the heading
  createEffect(on(() => viewStack().map(e => e.agent).join('/'), (k, prev) => {
    if (!k) { hold = null; return }
    const back = !!prev && prev.startsWith(`${k}/`)
    const top = viewStack().at(-1)!.scrollTop
    // a running agent opens at its live end and follows it; a finished one at its task; a parent where it was left
    following = !back && top === 0 && st().ticking
    hold = back ? { top, until: performance.now() + 1500 } : null
    queueMicrotask(() => {
      if (following) box.scrollTop = box.scrollHeight
      else if (box.scrollTop !== top) box.scrollTop = top
      setAtEnd(following || dist() <= AT_END)
      if (!prev) heading?.focus({ preventScroll: true })
    })
  }))
  const push = (agent: string) => { setMenu(false); pushAgentView(agent, box.scrollTop) }
  const back = () => { setMenu(false); popAgentView() }
  // the phone's sheet (U6): `⋯` holds "Show call" and "Changes"
  const [menu, setMenu] = createSignal(false)
  createEffect(on(viewAgent, () => setMenu(false)))

  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!agentOpen() || e.isComposing || overlayOpen() || formOpen() || controlsOpen() || confirmOpen()) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      if (e.key === 'Escape') {
        // the agents list closes itself first when it has the focus (AgentsPanel); the phone's menu before the view
        e.preventDefault()
        if (menu()) setMenu(false); else back()
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === ' ' && t && /^(BUTTON|SUMMARY|A)$/.test(t.tagName)) return
      if (t && t.closest('.agents-panel')) return // the list's own keys
      const page = box.clientHeight - 56
      const by = (dy: number) => { e.preventDefault(); box.scrollBy({ top: dy, behavior: 'instant' }) }
      switch (e.key) {
        case 'j': intent(); by(84); break
        case 'k': intent(); by(-84); break
        case 'd': intent(); by(box.clientHeight / 2); break
        case 'u': intent(); by(-box.clientHeight / 2); break
        case ' ': intent(); by(e.shiftKey ? -page : page); break
        case 'g': intent(); e.preventDefault(); box.scrollTo({ top: 0, behavior: 'instant' }); break
        case 'G': case 'End': e.preventDefault(); toEnd(); break
        case 'e': if (!e.repeat) { e.preventDefault(); toggleAllTools() } break
      }
    }
    addEventListener('keydown', onKey)
    onCleanup(() => removeEventListener('keydown', onKey))
  })

  const desktopBar = () => (
        <div class="av-bar" data-testid="agent-view-bar">
          <div class="av-row">
            <button type="button" class="btn btn-text av-back" data-testid="agent-view-back" title="Back (Esc)" onClick={back}>
              ← <Show when={parent()} fallback="Conversation">{a => <span class="av-back-to">{a().description || a().type}</span>}</Show>
            </button>
            <h2 ref={heading} class="av-title" tabindex="-1" data-testid="agent-view-title">
              <Show when={sum()?.type}><span class="ag-type">{sum()!.type}</span></Show>
              <span class="av-desc">{sum()?.description ?? ''}</span>
            </h2>
          </div>
          <div class="av-row av-meta">
            <AgentStatus st={st()} />
            {marks(sum()).map(m => <span class="ag-mark">{m}</span>)}
            <Show when={sum()?.name}><span class="av-name">@{sum()!.name}</span></Show>
            <Show when={modelShort(sum()?.model)}>{m => <span class="ag-model" title={sum()?.model}>{m()}</span>}</Show>
            <Show when={sum()?.startedAt}><span class="av-time">started {clock(sum()!.startedAt)}</span></Show>
            <Show when={sum()?.turn !== undefined}><span class="av-turn">turn {sum()!.turn}</span></Show>
            <ActionBar session={p.session} summary={sum()} place="view" />
          </div>
        </div>
  )
  return (
    <AgentViewContext.Provider value={{ push, scroller: () => box }}>
      <div ref={box} class="agent-view" classList={{ open: agentOpen() }} hidden={!agentOpen()} data-testid="agent-view" role="region" aria-label="Agent"
        onWheel={e => { e.stopPropagation(); intent() }} onTouchMove={intent} onPointerDown={e => { if (e.target === box) intent() }} onKeyDown={e => { if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End)$/.test(e.key)) intent() }}
        onScroll={measureEnd}>
        <Show when={isPhone()} fallback={desktopBar()}>
          {/* the phone's sheet bar (U6): row 1 the 44 px back, the type and the description; row 2 the status, the model and Stop; `⋯` */}
          <div class="av-bar av-phone" data-testid="agent-view-bar">
            <div class="av-row">
              <button type="button" class="av-back-ph" data-testid="agent-view-back" aria-label={parent() ? `Back to ${parent()!.description || parent()!.type}` : 'Back to the conversation'} onClick={back}>‹</button>
              <h2 ref={heading} class="av-title" tabindex="-1" data-testid="agent-view-title">
                <Show when={sum()?.type}><span class="ag-type">{sum()!.type}</span></Show>
                <span class="av-desc">{sum()?.description ?? ''}</span>
              </h2>
              <button type="button" class="av-more" data-testid="agent-view-more" aria-label="More" aria-haspopup="menu" aria-expanded={menu()} onClick={() => setMenu(!menu())}>⋯</button>
            </div>
            <div class="av-row av-meta">
              <AgentStatus st={st()} />
              <Show when={modelShort(sum()?.model)}>{m => <span class="ag-model" title={sum()?.model}>{m()}</span>}</Show>
              <span class="av-spacer" />
              <Show when={sum() && stopSlot()}><Dynamic component={stopSlot()} session={p.session} summary={sum()!} place="view" /></Show>
            </div>
            <Show when={menu() && sum()}>
              <div class="av-menu" role="menu" data-testid="agent-view-menu">
                <button type="button" role="menuitem" class="ag-act" data-testid="agent-show-call" disabled={sum()!.turn === undefined}
                  onClick={() => { setMenu(false); void revealAgent(p.session, sum()!.id) }}>{sum()!.turn === undefined ? 'Show call (not placed yet)' : 'Show call'}</button>
                <Show when={changesSlot()}><Dynamic component={changesSlot()} session={p.session} summary={sum()!} place="view" /></Show>
              </div>
            </Show>
          </div>
        </Show>
        <div ref={content} class="av-content">
          <Show when={id()} keyed>{a => (
            <Show when={!sum()?.statusOnly} fallback={<div class="ag-note" data-testid="agent-status-only">Steps are not recorded for this agent.</div>}>
              <AgentRuns session={p.session} agent={a} depth={0} />
            </Show>
          )}</Show>
        </div>
        <Show when={agentOpen() && !atEnd()}>
          <button type="button" class="av-latest" data-testid="agent-view-latest" onClick={toEnd}>↓ Latest</button>
        </Show>
      </div>
    </AgentViewContext.Provider>
  )
}
