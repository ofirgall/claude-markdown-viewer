import { For, Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { useTransport } from './data/transport'
import { canSteer, conflict, elsewhere, focused, initComposer, installComposerSync, dismissUnsent, keepMine, problem, reachable, refresh, registerField, send, sending, setFocused, setText, setTextAt, takeTheirs, text, unsent, write } from './draft'
import { scrollToEnd } from './nav'
import { follow } from './ui'
import { useLayout } from './layout'
import { isStopKey } from './keys'
import { canControl, controlError, controlsOpen, confirming, dismissControlError, initControls, openSurface, setConfirming, setOpenSurface, setStopping, showStop, stop } from './controls/state'
import { ModeBadge, ModeChip, ModelChip } from './controls/ControlChips'
import { StopButton } from './controls/StopButton'
import { Surface } from './controls/Surface'
import { ConfirmMode, ModePicker } from './controls/ModePicker'
import { ModelPicker } from './controls/ModelPicker'
import { CompleteList, CompleteLive, LIST_ID, optionId } from './complete/CompleteList'
import { choose, closeList, commandHint, highlight, initComplete, listOpen, move, update } from './complete/state'

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** Pinned under the list, outside the virtual scroller. Its height is published as --composer-h, which the list's bottom padding adds. */
export function Composer(p: { session: Session }) {
  const transport = useTransport()
  const layout = useLayout()
  initComposer(p.session, transport)
  initControls(p.session, transport, layout() === 'phone' ? 'phone' : 'desktop')
  initComplete(transport)
  // the bar shows for a reachable agent (the field), and also for a session whose controls work without one (U14: Stop and the chips)
  return <Show when={reachable() || canControl() || showStop()}><ComposerBox phone={layout() === 'phone'} session={p.session} /></Show>
}

/** a send that is only a moment in the queue (Claude was idle) never shows: no flicker, no jump of the bar */
const SHOW_AFTER_MS = 400
const SHOWN = 2

/**
 * Sends Claude has not taken yet, and sends that never entered. One line each, ellipsized; at most two of each kind,
 * the rest as "+N". They sit inside the bar, so --composer-h (and the newest turn above it) follows them.
 */
function QueueNotes(p: { session: Session; onWaiting: (n: number) => void }) {
  const [shown, setShown] = createSignal<ReadonlySet<string>>(new Set())
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  createEffect(() => {
    const ids = new Set(p.session.state.queued.map(q => q.id))
    for (const q of p.session.state.queued) {
      if (shown().has(q.id) || timers.has(q.id)) continue
      timers.set(q.id, setTimeout(() => { timers.delete(q.id); setShown(s => new Set(s).add(q.id)) }, SHOW_AFTER_MS))
    }
    for (const [id, t] of timers) if (!ids.has(id)) { clearTimeout(t); timers.delete(id) }
  })
  onCleanup(() => { for (const t of timers.values()) clearTimeout(t) })
  const visible = () => p.session.state.queued.filter(q => shown().has(q.id))
  createEffect(() => p.onWaiting(visible().length))
  return (
    <>
      <Show when={visible().length}>
        <div class="composer-queue" data-testid="composer-queued">
          <For each={visible().slice(0, SHOWN)}>
            {(q, i) => (
              <div class="queue-row" data-testid="queued-send">
                <span class="queue-text">Queued — Claude is busy · {q.preview}</span>
                <Show when={i() === SHOWN - 1 && visible().length > SHOWN}><span class="queue-more" data-testid="queued-more">+{visible().length - SHOWN}</span></Show>
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={unsent().length}>
        <div class="composer-queue" data-testid="composer-unsent">
          <For each={unsent().slice(-SHOWN)}>
            {n => (
              <div class="queue-row err" role="alert" data-testid="unsent-send">
                <span class="queue-text">Not sent — {n.reason}{n.preview ? ` · ${n.preview}` : ''}</span>
                <button type="button" class="queue-x" aria-label="Dismiss" title="Dismiss" data-testid="unsent-dismiss" onMouseDown={e => e.preventDefault()} onClick={() => dismissUnsent(n.id)}>×</button>
              </div>
            )}
          </For>
          <Show when={unsent().length > SHOWN}><div class="queue-row err"><span class="queue-more">+{unsent().length - SHOWN} more</span></div></Show>
        </div>
      </Show>
    </>
  )
}
/** The conflict, "changed elsewhere" and error notes: the same on the page and on the phone (compact there). */
function ComposerNotes() {
  return (
    <>
      <Show when={conflict()}>
        {c => (
          <div class="composer-conflict" role="alert" data-testid="composer-conflict">
            <div class="cc-head">The draft changed elsewhere while you edited. Nothing was overwritten.</div>
            <div class="cc-cols">
              <div><div class="cc-label">Yours</div><pre data-testid="conflict-mine">{c().mine}</pre></div>
              <div><div class="cc-label">Theirs</div><pre data-testid="conflict-theirs">{c().theirs}</pre></div>
            </div>
            <div class="cc-actions">
              <button type="button" class="btn btn-text" data-testid="keep-mine" onClick={() => void keepMine()}>Keep mine</button>
              <button type="button" class="btn btn-text" data-testid="take-theirs" onClick={takeTheirs}>Take theirs</button>
            </div>
          </div>
        )}
      </Show>
      <Show when={elsewhere() && !conflict()}>
        <div class="composer-note" data-testid="composer-elsewhere">Changed elsewhere. Your text is kept; saving will ask which to keep.</div>
      </Show>
      <Show when={problem()}>
        <div class="composer-note err" role="alert" data-testid="composer-error">{problem()}</div>
      </Show>
      <Show when={controlError()}>
        {e => (
          <div class="composer-note err control-note" role="alert" data-testid="control-error">
            <span>{e().text}</span>
            <button type="button" class="queue-x" aria-label="Dismiss" title="Dismiss" data-testid="control-error-dismiss" onMouseDown={ev => ev.preventDefault()} onClick={dismissControlError}>×</button>
          </div>
        )}
      </Show>
    </>
  )
}


/**
 * The phone's bar sits at the bottom of the *visual* viewport: iOS leaves the layout viewport alone when the keyboard opens, so a
 * `bottom:0` bar would be under it. `--kb` is how far the visual viewport's bottom is above the layout viewport's.
 */
function trackKeyboard(onChange: () => void): () => void {
  const vv = window.visualViewport
  const root = document.documentElement
  if (!vv) { root.style.setProperty('--kb', '0px'); return () => root.style.removeProperty('--kb') }
  const apply = () => {
    root.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.offsetTop - vv.height))}px`)
    onChange()
  }
  apply()
  vv.addEventListener('resize', apply)
  vv.addEventListener('scroll', apply)
  return () => { vv.removeEventListener('resize', apply); vv.removeEventListener('scroll', apply); root.style.removeProperty('--kb') }
}

/** Phone: the bar grows in place, up to 40% of the visible viewport. Page: a third of the window. */
function ComposerBox(p: { phone: boolean; session: Session }) {
  const [waiting, setWaiting] = createSignal(0)
  let root!: HTMLDivElement
  let ta: HTMLTextAreaElement | undefined
  const field = () => reachable()
  const grow = () => {
    if (!ta) return
    ta.style.height = 'auto'
    const room = p.phone ? (window.visualViewport?.height ?? window.innerHeight) * 0.4 : window.innerHeight / 3
    ta.style.maxHeight = `${room}px`
    ta.style.height = `${Math.min(ta.scrollHeight, room)}px`
  }
  createEffect(() => { if (p.phone) onCleanup(trackKeyboard(() => queueMicrotask(grow))) })
  createEffect(() => { text(); focused(); queueMicrotask(grow) })
  // "Stopping…" lasts until the turn ends (Stop hides) or the request fails
  createEffect(() => { if (!showStop()) setStopping(false) })
  // the controls going away (the mod ended) closes a picker or the confirmation
  createEffect(() => { if (!canControl()) { setOpenSurface(null); setConfirming(null) } })

  // the list's bottom inset follows this element's height; in follow mode the newest line stays in view
  const ro = new ResizeObserver(() => {
    const h = root?.offsetHeight ?? 0
    document.documentElement.style.setProperty('--composer-h', `${h}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => ro.observe(root))
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--composer-h') })

  /** the word around the caret decides the autocomplete (complete/state.ts); no caret (a selection, or no focus): none */
  const sync = () => {
    if (!ta) return
    const at = document.activeElement === ta && ta.selectionStart === ta.selectionEnd ? ta.selectionStart : null
    update(ta.value, at)
  }
  const pick = (i?: number) => {
    if (!ta) return
    const ed = choose(ta.value, i)
    if (!ed) return
    setTextAt(ed.text, ed.caret)
    grow()
    sync()
  }
  const NAV = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape'])
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing) return
    // Cmd/Ctrl+. stops Claude's turn; the text and the focus stay (U3). Esc keeps its own job.
    if (isStopKey(e)) { e.preventDefault(); e.stopPropagation(); void stop(); return }
    // an open list takes ↑/↓, Enter and Tab (choose) and Esc (close the list only); Cmd/Ctrl+Enter still sends as typed (U12)
    if (listOpen() && !e.altKey && !e.metaKey && !e.ctrlKey) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); return }
      if ((e.key === 'Enter' && !e.shiftKey) || (e.key === 'Tab' && !e.shiftKey)) { e.preventDefault(); pick(); return }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeList(); return }
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); void write(); ta?.blur(); return }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send('submit') }
    else if (e.key === 'Enter' && e.altKey) { e.preventDefault(); if (canSteer()) void send('steer') }
  }
  // a sent prompt ends editing on the phone: the bar collapses and the conversation follows
  const submit = async (mode: 'submit' | 'steer') => {
    await send(mode)
    if (p.phone && !problem() && !text()) { ta?.blur(); scrollToEnd() }
  }
  const mod = isMac ? '⌘' : 'Ctrl'
  const title = () => p.session.state.index?.title || p.session.state.index?.meta?.title || ''
  // a `/name …` text: the command's description as the hint and "Run" on Send, or a note when the session has no such command (U10)
  const hint = () => (field() ? commandHint(text()) : null)
  const known = () => !!hint()?.entry
  return (
      <div ref={root} class="composer" classList={{ focused: focused(), sending: sending(), phone: p.phone, 'no-field': !field(), 'pop-open': controlsOpen() || listOpen() }} data-testid="composer">
        <ComposerNotes />
        <Show when={hint() && !hint()!.entry && !listOpen()}>
          <div class="composer-note cmd-unknown" data-testid="command-unknown"><code>/{hint()!.name}</code> is not a command of this session</div>
        </Show>
        <Show when={p.phone && focused() && known() && !listOpen()}>
          <div class="composer-note cmd-hint" data-testid="command-hint">{hint()!.entry!.description}</div>
        </Show>
        <QueueNotes session={p.session} onWaiting={setWaiting} />
        {/* the shared zones (design "The composer's layout"): [lead] field [trail]; prompt-attachments puts its attach button in the lead */}
        <Show when={field()}>
          <Field phone={p.phone} grow={grow} onKey={onKey} sync={sync} nav={NAV} setRef={el => { ta = el }} />
          <Show when={listOpen()}><CompleteList composer={root} field={() => ta?.parentElement ?? undefined} phone={p.phone} onChoose={pick} /></Show>
          <CompleteLive />
        </Show>
        <div class="composer-row" classList={{ 'has-tools': canControl() }}>
          {/* attach (prompt-attachments), then the mode and model chips; hidden on the phone's collapsed bar (the badge stands in) */}
          <div class="composer-tools">
            <Show when={canControl()}><ModeChip short={p.phone} /><ModelChip /></Show>
          </div>
          <div class="composer-hint" data-testid="composer-hint">
            <Show when={field() && focused()}>
              <Show when={known()} fallback={<>{mod}+Enter send{canSteer() ? ` · Alt+Enter steer` : ''} · Esc leave</>}>
                <span class="cmd-hint-text" data-testid="command-hint"><b>/{hint()!.name}</b> {hint()!.entry!.description}</span>
              </Show>
            </Show>
          </div>
          <Show when={!p.phone || !field()}><StopButton isMac={isMac} phone={p.phone} /></Show>
          <Show when={field()}>
            {/* mousedown is kept from taking the focus, so the box keeps its caret and the draft isn't written mid-click */}
            <Show when={canSteer()}>
              <button type="button" class="btn btn-text composer-btn" data-testid="composer-steer" title={`Steer the running turn (Alt+Enter)`} disabled={sending() || !text().trim()}
                onMouseDown={e => e.preventDefault()} onClick={() => void submit('steer')}>Steer</button>
            </Show>
            <button type="button" class="btn btn-text composer-btn primary" data-testid="composer-send"
              title={known() ? `Run /${hint()!.name} (${mod}+Enter)` : waiting() ? `Claude is busy: this will wait for its turn (${mod}+Enter)` : `Send (${mod}+Enter)`}
              aria-label={known() ? `Run /${hint()!.name}` : waiting() ? 'Send: waits for Claude' : undefined} data-waiting={waiting() ? '' : undefined} disabled={sending() || !text().trim()}
              onMouseDown={e => e.preventDefault()} onClick={() => void submit('submit')}>{known() ? 'Run' : waiting() ? 'Queue' : 'Send'}</button>
          </Show>
        </div>
        <Show when={canControl() && openSurface()} keyed>
          {o => (
            <Surface kind={o.kind} label={o.kind === 'mode' ? 'Permission mode' : 'Model settings'} composer={root}>
              <Show when={o.kind === 'mode'} fallback={<ModelPicker />}><ModePicker /></Show>
            </Surface>
          )}
        </Show>
        <Show when={canControl() && confirming()} keyed>{_ => <ConfirmMode title={title()} />}</Show>
      </div>
  )
}

/** The field's row: `.composer-lead`, the textarea, `.composer-trail` (phone: the mode badge while collapsed, then Stop). */
function Field(p: { phone: boolean; grow: () => void; onKey: (e: KeyboardEvent) => void; sync: () => void; nav: Set<string>; setRef: (el: HTMLTextAreaElement | undefined) => void }) {
  let ta!: HTMLTextAreaElement
  onMount(() => {
    p.setRef(ta)
    registerField(ta)
    onCleanup(installComposerSync())
    onCleanup(() => { registerField(undefined); p.setRef(undefined) })
  })
  return (
    <div class="composer-field">
      <div class="composer-lead" />
      <textarea
        ref={ta}
        data-testid="composer-input"
        rows="1"
        spellcheck={false}
        placeholder={p.phone ? 'Write the next prompt' : 'Write the next prompt (i)'}
        aria-label="Next prompt"
        // the combobox of the autocomplete (U12): the list is its listbox, the highlighted row its active descendant
        role={canControl() ? 'combobox' : undefined}
        aria-multiline={canControl() ? 'true' : undefined}
        aria-autocomplete={canControl() ? 'list' : undefined}
        aria-expanded={canControl() ? (listOpen() ? 'true' : 'false') : undefined}
        aria-controls={canControl() ? LIST_ID : undefined}
        aria-activedescendant={listOpen() ? optionId(highlight()) : undefined}
        value={text()}
        onInput={e => { setText(e.currentTarget.value); p.grow(); p.sync() }}
        onFocus={() => { setFocused(true); void refresh(); p.sync() }}
        onBlur={() => { setFocused(false); p.sync(); void write() }}
        onKeyDown={p.onKey}
        onKeyUp={e => { if (!p.nav.has(e.key)) p.sync() }}
        onClick={p.sync}
      />
      <div class="composer-trail">
        <Show when={p.phone}>
          <Show when={canControl() && !focused()}><ModeBadge /></Show>
          <StopButton isMac={isMac} phone />
        </Show>
      </div>
    </div>
  )
}
