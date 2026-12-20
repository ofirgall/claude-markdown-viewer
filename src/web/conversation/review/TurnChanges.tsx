// The turn change summary at the end of a turn (change-review U4, spec "Turn change summary"): built from what the page
// already holds (the index's edited files and the turn's calls), so nothing is fetched for it. Its counts are the sum of the
// turn's edits (not a net count), labelled as such; a turn stored before counts were recorded shows its files only.
import { For, Show, createMemo } from 'solid-js'
import type { Turn } from '../../../shared/model'
import type { Session } from '../data/session'
import { relPath } from '../files'
import { canReview, openReview } from './state'

/** Paths shown as buttons before "+N more". */
const MAX_PATHS = 6
const fmt = (n: number) => n.toLocaleString('en-US')

/** Sum of the turn's recorded edit counts; null when no call carries one (a turn stored before the feature). */
export function turnEditCounts(turn: Turn): { add: number; del: number; edits: number } | null {
  let add = 0, del = 0, edits = 0
  for (const it of turn.items) {
    if (it.kind !== 'tools') continue
    for (const c of it.calls) if (c.change) { add += c.change.add; del += c.change.del; edits++ }
  }
  return edits ? { add, del, edits } : null
}

export function TurnChanges(p: { session: Session; n: number; turn: Turn }) {
  const ws = () => p.session.state.index?.meta?.workspace
  const files = createMemo(() => (p.session.state.index?.files ?? []).filter(f => f.turns.includes(p.n)).map(f => f.path),
    undefined, { equals: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]) })
  const counts = createMemo(() => turnEditCounts(p.turn), undefined, { equals: (a, b) => a?.add === b?.add && a?.del === b?.del && a?.edits === b?.edits })
  const scope = () => `t:${p.n}` as const
  const label = () => {
    const n = files().length, c = counts()
    const head = `${n} file${n === 1 ? '' : 's'} changed`
    return c ? `${head}, ${c.add} line${c.add === 1 ? '' : 's'} added and ${c.del} removed in ${c.edits} edit${c.edits === 1 ? '' : 's'}: review the changes` : `${head}: review the changes`
  }
  return (
    <Show when={canReview(p.session.state) && files().length}>
      <div class="turn-changes" data-testid="turn-changes">
        <button type="button" class="tc-open" data-testid="tc-open" aria-label={label()} title="Review this turn's changes" onClick={() => openReview({ scope: scope() })}>
          <span class="tc-icon" aria-hidden="true">±</span>
          <span data-testid="tc-summary">
            {files().length} file{files().length === 1 ? '' : 's'} changed
            <Show when={counts()}>{c => <> <span class="add">+{fmt(c().add)}</span> <span class="del">−{fmt(c().del)}</span></>}</Show>
          </span>
          <Show when={counts()}>{c => <span class="tc-edits" aria-hidden="true">in {c().edits} edit{c().edits === 1 ? '' : 's'}</span>}</Show>
        </button>
        <ul class="tc-files" aria-label="Changed files">
          <For each={files().slice(0, MAX_PATHS)}>{path => (
            <li>
              <button type="button" class="tc-path" data-testid="tc-path" title={path} aria-label={`Review ${relPath(ws(), path)}`}
                onClick={() => openReview({ scope: scope(), path })}>{relPath(ws(), path)}</button>
            </li>
          )}</For>
          <Show when={files().length > MAX_PATHS}>
            <li><button type="button" class="tc-path tc-more" data-testid="tc-more" onClick={() => openReview({ scope: scope() })}>+{files().length - MAX_PATHS} more</button></li>
          </Show>
        </ul>
      </div>
    </Show>
  )
}
