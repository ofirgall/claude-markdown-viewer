import { For, Show, createEffect, createMemo, createSignal, on, onCleanup, onMount, type JSX } from 'solid-js'
import type { Session } from './data/session'
import { useTransport } from './data/transport'
import { blocked, canSteer, conflict, currentField, elsewhere, focused, initComposer, installComposerSync, dismissUnsent, keepMine, notesWait, problem, reachable, refresh, registerField, send, sendable, sending, setFocused, setWaitingSend, takeTheirs, text, unsent, waitingSend, write } from './draft'
import { plainField } from './field'
import { ModeRow } from './nvim/ModeRow'
import { NvimView } from './nvim/NvimView'
import { attachNvim, detachNvim, installNvim, maxRows, nvimFailure, nvimFocused, nvimState, nvimStatus, onMetrics, onMouse, retry, usePlain } from './nvim/store'
import { scrollToEnd } from './nav'
import { follow, statusOpen, turnsOpen } from './ui'
import { useLayout } from './layout'
import { isStopKey } from './keys'
import { canControl, controlError, controlsOpen, confirming, dismissControlError, initControls, openSurface, setConfirming, setOpenSurface, setStopping, showStop, stop } from './controls/state'
import { ModeBadge, ModeChip, ModelChip } from './controls/ControlChips'
import { StopButton } from './controls/StopButton'
import { Surface } from './controls/Surface'
import { ConfirmMode, ModePicker } from './controls/ModePicker'
import { ModelPicker } from './controls/ModelPicker'
import { CompleteList, CompleteLive, LIST_ID, optionId } from './complete/CompleteList'
import { WordChips } from './complete/WordChips'
import { createComposeTap } from './complete/compose-tap'
import type { Edit } from './complete/insert'
import { rowKey } from './complete/source'
import { activeRow, arrowsMoveCaret, choose, commandHint, focusComplete, handleKey, initComplete, listKind, listOpen, listPassive, rows, turnChanged, update } from './complete/state'
import { addFiles, busy as attachmentsBusy, canAttach, count as attachmentCount, hasFailed, initAttachments, live as attachLive, noteProtocol } from './attachments/state'
import { AttachmentTray, AttachNotes } from './attachments/AttachmentTray'
import { AttachButton } from './attachments/AttachButton'
import { pastedFiles } from './attachments/intake'
import { AttachIcon, SendIcon, XIcon } from './icons'
import { composerShown } from './composer-shown'
import { StatusGauge } from './status/StatusStrip'
import { AgentsChip } from './agents/AgentsChip'
import { initNotes, notes } from './notes/state'
import { NotesRow } from './notes/NotesRow'

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/**
 * Pinned under the list, outside the virtual scroller. The phone has a bar that grows in place; the desktop has the island
 * (composer-island): one line while it rests, a card with a toolbar while it is used. Its height is published as --composer-h,
 * which the list's bottom padding adds.
 */
export function Composer(p: { session: Session }) {
  const transport = useTransport()
  const layout = useLayout()
  initComposer(p.session, transport)
  initControls(p.session, transport, layout() === 'phone' ? 'phone' : 'desktop')
  initComplete(transport, () => layout() === 'phone')
  // the words the composer offers are asked for again once a turn has changed (composer-sources D2)
  p.session.onActivity(turnChanged)
  initAttachments(p.session.id, transport)
  // notes are the desktop layout's (cursor-copy-annotate D11): the phone, which cannot show them, sends none
  if (layout() !== 'phone') initNotes(p.session.id)
  // attaching needs the daemon's protocol 1.2 (U2): the first index names it
  createEffect(() => noteProtocol(p.session.state.index?.protocol))
  // the bar shows for a reachable agent (the field), and also for a session whose controls work without one (U14: Stop and the chips)
  return <Show when={composerShown()}><ComposerBox phone={layout() === 'phone'} session={p.session} /></Show>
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
                <span class="queue-text">Queued — Claude is busy · <Show when={q.attachments}>{k => <span class="queue-att" role="img" aria-label={`${k()} attachment${k() === 1 ? '' : 's'}`} data-testid="queued-attachments"><AttachIcon size={11} />{k()}</span>}</Show>{q.preview}</span>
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
                <span class="queue-text">Not sent — {n.reason}{n.preview ? ` · ${n.preview}` : ''}{n.kept ? ` · ${n.kept} attachment${n.kept === 1 ? '' : 's'} not restored` : ''}</span>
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

/** the island's room by the page's width: its parts drop by these classes (conversation.css), never wrap */
const TURNS_W = 280
const roomClass = (w: number): 's' | 'm' | 'l' | 'xl' => (w < 470 ? 's' : w < 620 ? 'm' : w < 820 ? 'l' : 'xl')

/**
 * Whether the island is open: while the field has the focus or holds something to send. Once open it also stays open while the focus
 * is anywhere in it or one of its popovers is up, so a chip never moves away from the picker it opened, nor Attach from Tab.
 * `within` falls only after a pressed pointer is released: folding moves the page, which must not happen between press and click.
 */
function createOpen(root: () => HTMLElement | undefined) {
  const [within, setWithin] = createSignal(false)
  let pressed = false
  const settle = () => { if (!pressed) setWithin(!!root()?.contains(document.activeElement)) }
  const later = () => setTimeout(settle, 0)
  const down = () => { pressed = true }
  const up = () => { pressed = false; later() }
  document.addEventListener('pointerdown', down, true)
  document.addEventListener('pointerup', up, true)
  document.addEventListener('pointercancel', up, true)
  onCleanup(() => {
    document.removeEventListener('pointerdown', down, true)
    document.removeEventListener('pointerup', up, true)
    document.removeEventListener('pointercancel', up, true)
  })
  const holds = () => !!text() || attachmentCount() > 0 || sendable() // notes go out without a text
  const open = createMemo<boolean>(was => focused() || (reachable() && holds()) || (was && (within() || controlsOpen() || !!confirming() || statusOpen())), false)
  return { open, onFocusIn: () => setWithin(true), onFocusOut: later }
}

/**
 * Phone: the bar grows in place, the field up to 40% of the visible viewport, less the attachment tray's height when there
 * is one, and the whole bar never past two thirds of it, so the conversation keeps a third (prompt-attachments U16).
 * Page: a third of the window.
 */
function ComposerBox(p: { phone: boolean; session: Session }) {
  const transport = useTransport()
  const [waiting, setWaiting] = createSignal(0)
  let root!: HTMLDivElement
  let ta: HTMLTextAreaElement | undefined
  const field = () => reachable()
  const isl = createOpen(() => root)
  const open = () => !p.phone && isl.open()
  const [winW, setWinW] = createSignal(window.innerWidth)
  const onResize = () => { setWinW(window.innerWidth); queueMicrotask(grow) }
  if (!p.phone) { window.addEventListener('resize', onResize); onCleanup(() => window.removeEventListener('resize', onResize)) }
  const room = () => roomClass(winW() - (turnsOpen() ? TURNS_W : 0))
  const working = () => showStop() || !!p.session.state.index?.working || waiting() > 0
  const MIN_FIELD = 36
  const grow = () => {
    const f = currentField()
    if (!ta || !f) return
    let room: number
    if (p.phone) {
      const vh = window.visualViewport?.height ?? window.innerHeight
      const tray = root?.querySelector<HTMLElement>('.composer-tray')?.offsetHeight ?? 0
      const rest = root ? root.offsetHeight - ta.offsetHeight : 0 // everything in the bar but the field
      room = Math.max(MIN_FIELD, Math.min(vh * 0.4 - tray, (vh * 2) / 3 - rest))
    } else room = window.innerHeight / 3
    f.grow(room)
  }
  createEffect(() => { if (p.phone) onCleanup(trackKeyboard(() => queueMicrotask(grow))) })
  createEffect(() => { text(); focused(); attachmentCount(); open(); room(); queueMicrotask(grow) })
  // "Stopping…" lasts until the turn ends (Stop hides) or the request fails
  createEffect(() => { if (!showStop()) setStopping(false) })
  // the controls going away (the mod ended) closes a picker or the confirmation
  createEffect(() => { if (!canControl()) { setOpenSurface(null); setConfirming(null) } })

  // the list's bottom inset follows this element's height; in follow mode the newest line stays in view
  let lastW = 0
  const ro = new ResizeObserver(() => {
    // the island widens as it opens: a draft's lines are counted again at the new width
    if (root && !p.phone && root.offsetWidth !== lastW) { lastW = root.offsetWidth; grow() }
    // the island floats: the space under it counts too
    const h = root ? root.offsetHeight + (p.phone ? 0 : parseFloat(getComputedStyle(root).bottom) || 0) : 0
    document.documentElement.style.setProperty('--composer-h', `${h}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => ro.observe(root))
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--composer-h') })

  /** the word around the caret decides the autocomplete (complete/state.ts); no caret (a selection, or no focus): none */
  const sync = () => {
    const f = currentField()
    if (f) update(f.text(), f.caret())
  }
  const changed = () => { grow(); sync() }
  // vim mode: the daemon's own page in the desktop layout, when the session's options turn it on (composer-nvim D9)
  const vim = createMemo(() => !p.phone && !!p.session.page && !!p.session.state.index?.vim)
  createEffect(() => { if (vim()) onCleanup(installNvim(p.session, transport)) })
  // in vim mode Esc leaves only from normal mode with nothing unfinished (composer-nvim D6)
  const escLeaves = () => { const s = nvimState(); return !!s && s.mode === 'normal' && !s.pending && !s.recording && !s.blocking }
  // the lists follow nvim's text and cursor
  createEffect(on(nvimState, s => { if (s) sync() }))
  const apply = (ed: Edit) => currentField()?.edit(ed)
  const pick = (i?: number) => {
    const f = currentField()
    if (!f) return
    const ed = choose(f.text(), i)
    if (ed) apply(ed)
  }
  // a tapped chip (D6, D7): the word is chosen from what the field holds now, which a composing keyboard may still be changing
  const tap = createComposeTap()
  createEffect(() => tap.changed(text()))
  const pickChip = (word: string) => {
    const f = currentField()
    if (!f) return
    sync()
    const i = rows().findIndex(r => rowKey(r) === word)
    const before = f.text()
    const composing = tap.composing()
    const ed = i < 0 ? undefined : choose(before, i)
    if (!ed) return
    tap.drop()
    apply(ed)
    // the edit replaced [from, caret) with the word, and nothing after it
    const from = ed.caret - word.length
    if (composing) tap.arm({ before, edit: ed, from, typed: before.slice(from, before.length - (ed.text.length - ed.caret)) })
  }
  const composition = {
    start: () => tap.start(),
    end: (e: CompositionEvent) => { const again = ta && tap.end(ta.value, e.data); if (again) apply(again) },
    input: (e: InputEvent) => tap.input(ta!.value, e.inputType ?? ''),
    blur: () => tap.blur(),
  }
  const chips = () => p.phone && listKind() === 'word'
  const NAV = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape'])
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing) return
    // Cmd/Ctrl+. stops Claude's turn; the text and the focus stay (U3). Esc keeps its own job.
    if (isStopKey(e)) { e.preventDefault(); e.stopPropagation(); void stop(); return }
    // an open list takes ↑/↓, Enter and Tab (choose) and Esc (close the list only); a passive list takes only Tab and Esc until
    // a row is highlighted (complete/list-keys.ts). Cmd/Ctrl+Enter still sends as typed (U12)
    if (!e.altKey && !e.metaKey && !e.ctrlKey) {
      const k = handleKey(e.key, e.shiftKey)
      if (k) {
        e.preventDefault()
        if (k === 'close') e.stopPropagation()
        if (k === 'choose') pick()
        return
      }
    }
    if (currentField()?.key(e)) return
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); void write(); ta?.blur(); return }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send('submit') }
    else if (e.key === 'Enter' && e.altKey) { e.preventDefault(); if (canSteer()) void send('steer') }
  }
  // a sent prompt ends editing on the phone: the bar collapses and the conversation follows
  const submit = async (mode: 'submit' | 'steer') => {
    tap.drop()
    await send(mode)
    if (p.phone && !problem() && !text() && !attachmentCount() && !waitingSend()) { ta?.blur(); scrollToEnd() }
  }
  // a waiting send (U9) goes once every attachment is ready; a failure (or nothing left to send) calls it off, keeping everything
  createEffect(() => {
    const m = waitingSend()
    if (!m) return
    if (hasFailed() || !sendable() || !field()) { setWaitingSend(null); return }
    if (!attachmentsBusy()) { setWaitingSend(null); queueMicrotask(() => void submit(m)) }
  })
  const why = () => (field() ? blocked() : null)
  const onPaste = (e: ClipboardEvent) => {
    if (p.phone || !canAttach()) return
    const files = pastedFiles(e.clipboardData)
    if (!files) return
    e.preventDefault()
    addFiles(files, { pasted: true })
  }
  const mod = isMac ? '⌘' : 'Ctrl'
  const title = () => p.session.state.index?.title || p.session.state.index?.meta?.title || ''
  // a `/name …` text: the command's description as the hint and "Run" on Send, or a note when the session has no such command (U10)
  const hint = () => (field() ? commandHint(text()) : null)
  const known = () => !!hint()?.entry
  const sendWord = () => (waitingSend() ? (p.phone ? 'Waiting…' : 'Sending when uploaded…') : known() ? 'Run' : waiting() ? 'Queue' : 'Send')
  /** the list of a command or a mention is open */
  const covered = () => listOpen() && !listPassive()
  return (
    <>
      <Show when={!p.phone}><div class="composer-fade" aria-hidden="true" /></Show>
      <div ref={root} class="composer" classList={{ island: !p.phone, open: open(), 'isl-s': !p.phone && room() === 's', 'isl-m': !p.phone && (room() === 's' || room() === 'm'), 'isl-xl': !p.phone && room() === 'xl', focused: focused(), sending: sending(), phone: p.phone, 'no-field': !field(), 'pop-open': controlsOpen() || listOpen(), 'has-att': field() && attachmentCount() > 0 }} data-testid="composer"
        onFocusIn={isl.onFocusIn} onFocusOut={isl.onFocusOut}
        onMouseDown={e => { if (!p.phone && field() && e.target === e.currentTarget) { e.preventDefault(); ta?.focus() } }}>
        <div class="composer-shelf">
        <ComposerNotes />
        {/* a passive list comes and goes while the reader writes: the notes stay, so the bar does not jump (composer-sources D5) */}
        <Show when={hint() && !hint()!.entry && !covered()}>
          <div class="composer-note cmd-unknown" data-testid="command-unknown"><code>/{hint()!.name}</code> is not a command of this session</div>
        </Show>
        <Show when={p.phone && focused() && known() && !covered()}>
          <div class="composer-note cmd-hint" data-testid="command-hint">{hint()!.entry!.description}</div>
        </Show>
        <QueueNotes session={p.session} onWaiting={setWaiting} />
        <Show when={!p.phone}><NotesRow /></Show>
        {/* the shared zones (design "The composer's layout"): tray, then [lead] field [trail]; the attach button is in the lead on the phone, in the tools on the desktop */}
        <Show when={field()}>
          <AttachNotes />
          <Show when={vim() && nvimStatus() === 'stuck'}>
            <div class="composer-note err" role="alert" data-testid="nvim-stuck">
              nvim is not answering. <button type="button" class="btn btn-text composer-btn" data-testid="nvim-use-plain" onMouseDown={e => e.preventDefault()} onClick={usePlain}>Use the plain box</button>
            </div>
          </Show>
          <Show when={vim() && nvimFailure()}>
            {why => (
              <div class="composer-note err" role="alert" data-testid="nvim-failed">
                Vim mode is off here: {why()} <button type="button" class="btn btn-text composer-btn" data-testid="nvim-retry" onMouseDown={e => e.preventDefault()} onClick={retry}>Try again</button>
              </div>
            )}
          </Show>
          <Show when={why()}><div class="composer-note err" id="composer-blocked" data-testid="send-blocked">{why()}</div></Show>
          <Show when={notesWait()}>
            <div class="composer-note" data-testid="notes-wait">A command is sent without your {notes().length === 1 ? 'note, which waits' : `${notes().length} notes, which wait`} for the next prompt</div>
          </Show>
          <Show when={attachmentCount()}><AttachmentTray onEmpty={() => ta?.focus()} /></Show>
        </Show>
        </div>
        <Show when={field()}>
          <Field phone={p.phone} changed={changed} onKey={onKey} sync={sync} nav={NAV} onPaste={onPaste} setRef={el => { ta = el }} composition={composition} vim={vim()}>
            <Show when={listOpen() && chips()}><WordChips onChoose={pickChip} /></Show>
          </Field>
          <Show when={listOpen() && !chips()}><CompleteList composer={root} field={() => ta?.parentElement ?? undefined} phone={p.phone} onChoose={pick} /></Show>
          <CompleteLive />
          <div class="sr-only" aria-live="polite" data-testid="attach-live">{attachLive()}</div>
        </Show>
        <div class="composer-row" classList={{ 'has-tools': canControl() || (!p.phone && field() && canAttach()) }}>
          {/* attach (prompt-attachments), then the mode and model chips; hidden on the phone's collapsed bar (the badge stands in) */}
          <div class="composer-tools">
            <Show when={!p.phone && field() && canAttach()}><AttachButton phone={false} /></Show>
            <Show when={canControl()}><ModeChip short={p.phone || !open() || room() === 's' || room() === 'm'} /><ModelChip /></Show>
            <Show when={!p.phone}><AgentsChip session={p.session} inline /></Show>
          </div>
          <Show when={vim() && field() && focused() && nvimState()} fallback={
            <div class="composer-hint" data-testid="composer-hint">
              <Show when={field() && focused()}>
                <Show when={known()} fallback={<span class="key-hint">{mod}+Enter send{canSteer() && (p.phone || working()) ? ` · Alt+Enter steer` : ''} · Esc leave</span>}>
                  <span class="cmd-hint-text" data-testid="command-hint"><b>/{hint()!.name}</b> {hint()!.entry!.description}</span>
                </Show>
              </Show>
            </div>
          }>
            <ModeRow state={nvimState} hint={hint()?.entry ? hint()!.entry!.description : `${mod}+Enter send${canSteer() && working() ? ' · Alt+Enter steer' : ''}${escLeaves() ? ' · Esc leave' : ''}`} />
          </Show>
          <Show when={!p.phone && field()}><span class="isl-key" aria-hidden="true"><kbd>i</kbd></span></Show>
          <Show when={!p.phone}><StatusGauge session={p.session} model={!canControl()} /></Show>
          <Show when={!p.phone || !field()}><StopButton isMac={isMac} phone={p.phone} /></Show>
          <Show when={field()}>
            {/* mousedown is kept from taking the focus, so the box keeps its caret and the draft isn't written mid-click */}
            <Show when={canSteer() && (p.phone || working())}>
              <button type="button" class="btn btn-text composer-btn" data-testid="composer-steer" title={`Steer the running turn (Alt+Enter)`} disabled={sending() || !sendable() || !!why()}
                aria-describedby={why() ? 'composer-blocked' : undefined}
                onMouseDown={e => e.preventDefault()} onClick={() => void submit('steer')}>Steer</button>
            </Show>
            <button type="button" class="btn btn-text composer-btn primary" data-testid="composer-send"
              title={why() ?? (waitingSend() ? 'Sends once the attachments are uploaded' : known() ? `Run /${hint()!.name} (${mod}+Enter)` : waiting() ? `Claude is busy: this will wait for its turn (${mod}+Enter)` : `Send (${mod}+Enter)`)}
              aria-label={waitingSend() ? 'Sending when uploaded' : known() ? `Run /${hint()!.name}` : waiting() ? 'Send: waits for Claude' : undefined} data-waiting={waiting() ? '' : undefined}
              data-armed={waitingSend() ? '' : undefined} aria-describedby={why() ? 'composer-blocked' : undefined}
              disabled={sending() || !sendable() || !!why()}
              onMouseDown={e => e.preventDefault()} onClick={() => void submit('submit')}>
              <Show when={!p.phone} fallback={sendWord()}><span class="send-word" classList={{ plain: sendWord() === 'Send' }}>{sendWord()}</span><SendIcon /></Show>
            </button>
            <Show when={waitingSend()}>
              <button type="button" class="queue-x composer-wait-x" data-testid="composer-wait-cancel" aria-label="Cancel the waiting send" title="Cancel the waiting send"
                onMouseDown={e => e.preventDefault()} onClick={() => setWaitingSend(null)}><XIcon size={12} /></button>
            </Show>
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
    </>
  )
}

/** The field's row: `.composer-lead`, the textarea, `.composer-trail` (phone: the mode badge while collapsed, then Stop). */
function Field(p: { phone: boolean; changed: () => void; onKey: (e: KeyboardEvent) => void; sync: () => void; nav: Set<string>; onPaste: (e: ClipboardEvent) => void; setRef: (el: HTMLTextAreaElement | undefined) => void
  composition: { start: () => void; end: (e: CompositionEvent) => void; input: (e: InputEvent) => void; blur: () => void }; vim: boolean; children?: JSX.Element }) {
  let ta!: HTMLTextAreaElement
  onMount(() => {
    p.setRef(ta)
    const plain = plainField(ta, p.changed)
    // nvim's field while vim mode is on and works; the plain one otherwise (composer-nvim D4, D8)
    const byNvim = createMemo(() => p.vim && nvimStatus() !== 'failed')
    registerField(plain)
    createEffect(() => {
      if (!byNvim()) return
      registerField(attachNvim(ta))
      if (document.activeElement === ta) nvimFocused()
      onCleanup(() => { detachNvim(); registerField(plain); queueMicrotask(p.changed) })
    })
    onCleanup(installComposerSync())
    onCleanup(() => { registerField(undefined); p.setRef(undefined) })
  })
  return (
    <div class="composer-field">
      <div class="composer-lead"><Show when={p.phone && canAttach()}><AttachButton phone /></Show></div>
      <textarea
        ref={ta}
        data-testid="composer-input"
        rows="1"
        spellcheck={false}
        placeholder="Write the next prompt"
        aria-label="Next prompt"
        // the combobox of the autocomplete (U12): the list is its listbox, the highlighted row its active descendant
        role={canControl() ? 'combobox' : undefined}
        aria-multiline={canControl() ? 'true' : undefined}
        aria-autocomplete={canControl() ? 'list' : undefined}
        aria-expanded={canControl() ? (listOpen() ? 'true' : 'false') : undefined}
        aria-controls={canControl() ? LIST_ID : undefined}
        aria-activedescendant={activeRow() === undefined ? undefined : optionId(activeRow()!)}
        value={text()}
        onInput={e => { p.composition.input(e); currentField()?.input() }}
        onFocus={() => { setFocused(true); nvimFocused(); void refresh(); focusComplete(); p.sync() }}
        onBlur={() => { p.composition.blur(); setFocused(false); p.sync(); void write() }}
        onKeyDown={p.onKey}
        onPaste={p.onPaste}
        onKeyUp={e => { if (!p.nav.has(e.key) || (e.key.startsWith('Arrow') && arrowsMoveCaret())) p.sync() }}
        onClick={p.sync}
        onCompositionStart={p.composition.start}
        onCompositionEnd={p.composition.end}
      />
      <Show when={p.vim && nvimStatus() !== 'failed'}>
        <NvimView state={nvimState} input={ta} maxRows={maxRows} onMouse={onMouse} onMetrics={onMetrics} />
      </Show>
      {p.children}
      <div class="composer-trail">
        <Show when={p.phone}>
          <Show when={canControl() && !focused()}><ModeBadge /></Show>
          <StopButton isMac={isMac} phone />
        </Show>
      </div>
    </div>
  )
}
