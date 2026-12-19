// The mode list and the confirmation for looser modes (composer-controls U5–U7). Options are judged with the shared
// `modePathAllowed` (labels.ts modeOption); modes the session has not been seen to offer are listed apart.
import { For, Show, onCleanup, onMount } from 'solid-js'
import { Portal } from 'solid-js/web'
import { needsConfirm, type Mode } from '../../../shared/controls-protocol'
import { CheckIcon } from '../icons'
import { appRoot } from '../ui'
import { ModeIcon } from './ControlChips'
import { MODE_INFO, MODE_ORDER, REASON, modeOption } from './labels'
import { giveFocusBack } from './Surface'
import { closeControl, confirming, cstate, openSurface, pending, setConfirming, setMode } from './state'

function ModeRow(p: { mode: Mode; unseen?: boolean; pick: (m: Mode) => void }) {
  const st = () => cstate()!
  const opt = () => modeOption(st(), p.mode, !!pending.mode)
  const info = () => MODE_INFO[p.mode]
  const current = () => st().mode.value === p.mode
  const id = `mode-opt-desc-${p.mode}`
  return (
    <button type="button" role="menuitemradio" data-item class={`ctl-opt ${info().cls}`} classList={{ off: opt().disabled, on: current() }}
      data-testid={`mode-opt-${p.mode}`} aria-checked={current() ? 'true' : 'false'} aria-disabled={opt().disabled ? 'true' : undefined} aria-describedby={id}
      onClick={() => { if (!opt().disabled) p.pick(p.mode) }}>
      <span class="ctl-opt-icon"><ModeIcon mode={p.mode} size={14} /></span>
      <span class="ctl-opt-text" id={id}>
        <span class="ctl-opt-name">{info().name}</span>
        <span class="ctl-opt-desc">{info().desc}</span>
        <Show when={opt().reason ?? (p.unseen ? REASON.unseen : undefined)}>{r => <span class="ctl-opt-reason" data-testid="mode-opt-reason">{r()}</span>}</Show>
      </span>
      <Show when={current()}><span class="ctl-opt-check"><CheckIcon /></span></Show>
    </button>
  )
}

export function ModePicker() {
  const st = () => cstate()!
  const seen = () => MODE_ORDER.filter(m => st().mode.offered.includes(m) || m === st().mode.value)
  const unseen = () => MODE_ORDER.filter(m => !seen().includes(m))
  const anchor = openSurface()?.anchor
  const pick = (m: Mode) => {
    if (m === st().mode.value) { closeControl(); giveFocusBack('mode', anchor); return }
    if (needsConfirm(m)) { closeControl(); setConfirming(m); return } // the focus goes back when the confirmation closes
    closeControl()
    giveFocusBack('mode', anchor)
    void setMode(m)
  }
  return (
    <>
      <div class="ctl-group-title">Permission mode</div>
      <For each={seen()}>{m => <ModeRow mode={m} pick={pick} />}</For>
      <Show when={unseen().length}>
        <div class="ctl-group-title" data-testid="mode-unseen">Not seen in this session</div>
        <For each={unseen()}>{m => <ModeRow mode={m} unseen pick={pick} />}</For>
      </Show>
    </>
  )
}

const CONFIRM_TEXT: Partial<Record<Mode, string>> = {
  bypassPermissions: 'Claude will run every tool (commands, edits, network) without asking, until you switch back.',
  auto: 'Claude will decide by itself which actions are safe to run without asking.',
}

/** U7: an alertdialog in the app root; Cancel is focused first; Esc and the backdrop cancel; only the confirm action sends. */
export function ConfirmMode(p: { title: string }) {
  const mode = confirming()!
  const info = MODE_INFO[mode]
  let cancelBtn!: HTMLButtonElement
  let okBtn!: HTMLButtonElement
  const done = (ok: boolean) => {
    setConfirming(null)
    giveFocusBack('mode')
    if (ok) void setMode(mode, true)
  }
  onMount(() => cancelBtn.focus())
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); done(false) }
    else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === cancelBtn ? okBtn : cancelBtn).focus() }
  }
  // the controls going away closes it, as it closes the pickers
  onCleanup(() => { if (confirming() === mode) setConfirming(null) })
  return (
    <Portal mount={appRoot()}>
      <div class="ctl-confirm-backdrop" data-testid="mode-confirm-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) { e.preventDefault(); done(false) } }}>
        <div class="ctl-confirm" classList={{ danger: mode === 'bypassPermissions' }} role="alertdialog" aria-modal="true" aria-labelledby="ctl-confirm-title" aria-describedby="ctl-confirm-body"
          data-testid="mode-confirm" onKeyDown={onKey}>
          <h2 id="ctl-confirm-title" class={info.cls}><ModeIcon mode={mode} size={16} /> Switch to {info.name.toLowerCase()}?</h2>
          <p id="ctl-confirm-body">
            <Show when={p.title}><span class="ctl-confirm-session">{p.title}</span></Show>
            {CONFIRM_TEXT[mode]}
          </p>
          <div class="ctl-confirm-actions">
            <button ref={cancelBtn} type="button" class="btn ctl-confirm-btn" data-testid="mode-confirm-cancel" onClick={() => done(false)}>Cancel</button>
            <button ref={okBtn} type="button" class="btn ctl-confirm-btn ok" classList={{ danger: mode === 'bypassPermissions' }} data-testid="mode-confirm-ok" onClick={() => done(true)}>
              Switch to {info.short}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  )
}
