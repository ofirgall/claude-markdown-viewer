// A notice turn's prompt (U10, spec "Background-finish turns read as notices"): the turn a finished background agent opened shows the
// daemon's label as an event line, not as something the person wrote: the agent mark, `Background agent "audit the routes" finished`, the
// agent's duration, the notice's text under it as Markdown (collapsed after four lines, through PromptBox) and "Open agent". It keeps the
// prompt's classes, so the sticky bar, the list's stuck-prompt logic and the search's prompts filter treat it as the turn's prompt.
import { Show, createEffect } from 'solid-js'
import type { IndexTurn, Turn } from '../../../shared/model'
import type { Session } from '../data/session'
import { PromptBox } from '../TurnView'
import { elapsed } from './format'
import { openAgentView } from './state'
import { lifetime } from './status'

/** The agent glyph of a notice turn (sticky bar, turns list, the notice itself): an image named "agent notice". */
export function NoticeMark() {
  return <span class="ag-notice-mark" data-testid="agent-notice-mark" role="img" aria-label="agent notice" title="Agent notice">⚇</span>
}

const ENDED_WORD = { completed: 'finished', failed: 'failed', stopped: 'was stopped' } as const

export function NoticePrompt(p: { session: Session; n: number; entry: IndexTurn; turn: Turn | undefined; onSettled: () => void }) {
  const agent = () => p.turn?.notice?.agent ?? p.entry.agent!
  const sum = () => (p.session.agents.on() ? p.session.agents.summary(agent()) : undefined)
  const label = () => p.turn?.prompt || p.entry.prompt
  const text = () => p.turn?.notice?.text
  const status = () => p.turn?.notice?.status
  const dur = () => { const s = sum(); const d = s ? lifetime(s) : undefined; return d !== undefined && status() ? elapsed(d) : '' }
  let settled = false
  const once = () => { if (!settled) { settled = true; p.onSettled() } }
  // a notice without text has nothing more to render: the prompt is settled once the turn is here
  createEffect(() => { if (p.turn && !text()) once() })
  return (
    <div class="user-prompt ag-notice" classList={{ [`ag-notice-${status() ?? "pending"}`]: true }} data-testid="notice-prompt" data-agent={agent()}>
      <div class="ag-np-line">
        <NoticeMark />
        <span class="ag-np-label prompt-text" data-testid="notice-label">{label()}</span>
        <Show when={dur()}>{d => <span class="ag-np-time" data-testid="notice-time" title={status() ? `It ${ENDED_WORD[status()!]} after ${d()}` : undefined}>{d()}</span>}</Show>
        <Show when={p.session.agents.on()}>
          <button type="button" class="ag-act ag-np-open" data-testid="notice-open" onClick={e => openAgentView(agent(), e.currentTarget)}>Open agent</button>
        </Show>
      </div>
      <Show when={text()}>{t => (
        <PromptBox key={`n:${p.n}`} md={t()} class="ag-np-text" testid="notice-text" onSettled={once}>{null}</PromptBox>
      )}</Show>
    </div>
  )
}
