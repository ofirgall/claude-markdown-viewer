// The review's changed-files list (change-review U3, U14): a <nav> of buttons with status letter (word in its name),
// the path (directory dimmed, the file name kept whole), counts and a viewed tick. Choosing one brings its diff to the top.
import { For, Show } from 'solid-js'
import { splitPath, STATUS_WORD } from './model'
import type { ListFile } from './scopes'
import { StatusLetter } from './FileDiff'

export interface FileListProps {
  files: ListFile[]
  current: string | undefined
  shown(path: string): string
  viewed(path: string): boolean
  onPick(path: string): void
  /** the list was cut by the daemon: how many files there are in all */
  total?: number
  truncated?: boolean
}

export function FileList(p: FileListProps) {
  return (
    <nav class="rv-list" aria-label="Changed files" data-testid="rv-list">
      <Show when={p.truncated}>
        <div class="rv-note rv-dim" data-testid="rv-list-cut">Showing {p.files.length.toLocaleString('en-US')} of {(p.total ?? 0).toLocaleString('en-US')} files: not all are listed.</div>
      </Show>
      <ul>
        <For each={p.files}>{f => {
          const [dir, name] = splitPath(p.shown(f.path))
          const counted = () => f.add !== undefined && f.add >= 0
          return (
            <li>
              <button type="button" class="rv-li" classList={{ current: p.current === f.path, viewed: p.viewed(f.path) }} data-testid="rv-li" data-path={f.path}
                aria-current={p.current === f.path ? 'true' : undefined}
                aria-label={`${p.shown(f.path)}, ${f.status ? STATUS_WORD[f.status] : 'changed'}${counted() ? `, ${f.add} added, ${f.del ?? 0} removed` : ''}${p.viewed(f.path) ? ', viewed' : ''}`}
                onClick={() => p.onPick(f.path)}>
                <StatusLetter status={f.status} />
                <span class="rv-li-path"><span class="rv-li-dir">{dir}</span><span class="rv-li-name">{name}</span></span>
                <span class="rv-li-counts">
                  <Show when={counted()} fallback={<Show when={f.edits}>{e => <span class="rv-dim">{e()} edit{e() === 1 ? '' : 's'} · turn{f.turns!.length === 1 ? '' : 's'} {f.turns!.join(', ')}</span>}</Show>}>
                    <span class="add">+{f.add}</span> <span class="del">−{f.del ?? 0}</span>
                  </Show>
                </span>
                <span class="rv-tick" aria-hidden="true">{p.viewed(f.path) ? '✓' : ''}</span>
              </button>
            </li>
          )
        }}</For>
      </ul>
    </nav>
  )
}
