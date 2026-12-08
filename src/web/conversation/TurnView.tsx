import { For, Index, Match, Show, Switch } from 'solid-js'
import type { Call, IndexTurn, Item } from '../../shared/model'
import type { Session } from './data/session'
import { Md } from './Md'
import { toolsOpen } from './ui'

function ToolsPlaceholder(p: { calls: Call[] }) {
  return (
    <details class="tool-group" open={toolsOpen()} data-testid="tool-group">
      <summary>{p.calls.length} tool call{p.calls.length === 1 ? '' : 's'}: {[...new Set(p.calls.map(c => c.name))].join(', ')}</summary>
      <ul>
        <For each={p.calls}>{c => <li class={`call-${c.status}`}><b>{c.name}</b> {c.label}</li>}</For>
      </ul>
    </details>
  )
}

/** One turn: its prompt and items. `entry` is the index row (always there); the body loads on demand.
 * The virtual list (7.x) mounts and unmounts these; the component only needs the turn number. */
export function TurnView(p: { session: Session; entry: IndexTurn }) {
  const rec = p.session.useTurn(() => p.entry.n)
  const turn = () => { const r = rec(); return r.state === 'data' ? r.turn : undefined }
  return (
    <section class="turn" id={`turn-${p.entry.n}`} data-n={p.entry.n} data-state={rec().state} data-testid="turn" classList={{ failed: p.entry.failed }}>
      <div class="user-prompt">
        <Show when={turn()} fallback={<div class="prompt-text">{p.entry.prompt}</div>}>{t => <Md class="prompt-text" text={t().prompt} />}</Show>
      </div>
      <div class="turn-items">
        <Index each={turn()?.items ?? []}>{(item: () => Item) => (
          <Switch>
            <Match when={item().kind === 'text'}>
              <div class="assistant-msg"><Md text={(item() as Extract<Item, { kind: 'text' }>).md} /></div>
            </Match>
            <Match when={item().kind === 'tools'}>
              <ToolsPlaceholder calls={(item() as Extract<Item, { kind: 'tools' }>).calls} />
            </Match>
          </Switch>
        )}</Index>
      </div>
    </section>
  )
}
