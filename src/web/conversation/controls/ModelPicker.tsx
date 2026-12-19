// The model settings (composer-controls U8): models, effort levels and the thinking switch in one surface. A pick leaves it open
// with that row pending, so two settings can be changed in one visit. A queued effort shows as "high → low", waiting.
import { For, Show } from 'solid-js'
import { CheckIcon, ClockIcon } from '../icons'
import { REASON, SAVED_DEFAULT, effortText } from './labels'
import { cstate, pending, setEffort, setModel, setThinking } from './state'

function Row(p: { testid: string; label: string; sub?: string; checked: boolean; disabled: boolean; reason?: string; busy: boolean; onPick: () => void }) {
  return (
    <button type="button" role="menuitemradio" data-item class="ctl-opt" classList={{ off: p.disabled, on: p.checked }} data-testid={p.testid}
      aria-checked={p.checked ? 'true' : 'false'} aria-disabled={p.disabled ? 'true' : undefined} aria-busy={p.busy ? 'true' : undefined}
      onClick={() => { if (!p.disabled) p.onPick() }}>
      <span class="ctl-opt-text">
        <span class="ctl-opt-name">{p.label}</span>
        <Show when={p.sub}><span class="ctl-opt-desc">{p.sub}</span></Show>
        <Show when={p.reason}><span class="ctl-opt-reason">{p.reason}</span></Show>
      </span>
      <Show when={p.busy} fallback={<Show when={p.checked}><span class="ctl-opt-check"><CheckIcon /></span></Show>}><span class="ctl-spin" aria-hidden="true" /></Show>
    </button>
  )
}

export function ModelPicker() {
  const st = () => cstate()!
  const queued = () => (st().effort.pending && st().effort.pending !== effortText(st().effort.value) ? st().effort.pending : undefined)
  const numeric = () => typeof st().effort.value === 'number'
  return (
    <>
      <div class="ctl-group-title" id="ctl-g-model">Model</div>
      <div role="group" aria-labelledby="ctl-g-model" data-testid="model-group">
        <For each={st().model.options}>
          {o => (
            <Row testid={`model-opt-${o}`} label={o} sub={st().model.value === o ? st().model.id : undefined} checked={st().model.value === o}
              disabled={st().model.locked || pending.model !== undefined} reason={st().model.locked ? REASON.locked : undefined}
              busy={pending.model === o} onPick={() => { if (o !== st().model.value) void setModel(o) }} />
          )}
        </For>
      </div>
      <div class="ctl-group-title" id="ctl-g-effort">
        Effort
        <Show when={numeric()}><span class="ctl-group-note"> · now {String(st().effort.value)}</span></Show>
        <Show when={queued()}>
          {q => <span class="ctl-group-note" data-testid="effort-queued"> · {effortText(st().effort.value) || '—'} → {q()} <ClockIcon /> applies when Claude is idle</span>}
        </Show>
      </div>
      <div role="group" aria-labelledby="ctl-g-effort" data-testid="effort-group">
        <For each={st().effort.levels}>
          {l => (
            <Row testid={`effort-opt-${l}`} label={l} checked={st().effort.value === l} disabled={pending.effort !== undefined}
              busy={pending.effort === l} onPick={() => { if (l !== st().effort.value || queued()) void setEffort(l) }} />
          )}
        </For>
      </div>
      <Show when={st().thinking}>
        {th => (
          <>
            <div class="ctl-group-title">Thinking</div>
            <button type="button" role="switch" data-item class="ctl-opt ctl-switch" classList={{ off: th().locked }} data-testid="thinking-switch"
              aria-checked={th().value ? 'true' : 'false'} aria-disabled={th().locked || pending.thinking !== undefined ? 'true' : undefined}
              aria-busy={pending.thinking !== undefined ? 'true' : undefined}
              onClick={() => { if (!th().locked && pending.thinking === undefined) void setThinking(!th().value) }}>
              <span class="ctl-opt-text">
                <span class="ctl-opt-name">Thinking {th().value ? 'on' : 'off'}</span>
                <Show when={th().locked}><span class="ctl-opt-reason" data-testid="thinking-locked">{REASON.locked}</span></Show>
              </span>
              <Show when={pending.thinking !== undefined} fallback={<span class="sw-track ctl-sw" classList={{ on: th().value }}><span class="sw-thumb" /></span>}>
                <span class="ctl-spin" aria-hidden="true" />
              </Show>
            </button>
          </>
        )}
      </Show>
      <div class="ctl-foot" data-testid="model-default-note">{SAVED_DEFAULT}</div>
    </>
  )
}
