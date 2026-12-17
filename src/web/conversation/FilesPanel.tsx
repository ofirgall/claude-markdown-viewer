import { For, Show, createEffect, createMemo, createResource } from 'solid-js'
import type { Session } from './data/session'
import { fetchBlob } from './data/blobs'
import { useTransport } from './data/transport'
import { EDIT_TOOLS, filesAll, filesOf, filesVisible, inputPath, peekIn, peekOut, relPath, setFilesAll, showFile } from './files'
import { appRoot, currentTurn, filesPinned, openFile, toggleFilesPinned } from './ui'

/** The edit tools used on each path in turn `n`, read from the inputs of its edit calls (a Write or Edit's input names its file). */
function useTools(session: Session, n: () => number) {
  const transport = useTransport()
  const rec = session.useTurn(n)
  const [tools] = createResource(
    () => { const r = rec(); return r.state === 'data' ? ([n(), r.rev] as const) : undefined },
    async () => {
      const r = rec()
      const out = new Map<string, string[]>()
      if (r.state !== 'data') return out
      const calls = r.turn.items.flatMap(i => (i.kind === 'tools' ? i.calls : [])).filter(c => EDIT_TOOLS.has(c.name))
      await Promise.all(calls.map(async c => {
        const p = inputPath((await fetchBlob(transport, session.id, c.inRef).catch(() => ({ text: '' }))).text)
        if (!p) return
        const l = out.get(p) ?? []
        if (!l.includes(c.name)) l.push(c.name)
        out.set(p, l)
      }))
      return out
    },
  )
  return (path: string): string[] => tools()?.get(path) ?? []
}

/** The edited-files side panel: opens on hover over the edge strip or the header button, stays with `F`. */
export function FilesPanel(p: { session: Session }) {
  const idx = () => p.session.state.index
  const ws = () => idx()?.meta?.workspace
  const list = createMemo(() => filesOf(idx(), currentTurn(), filesAll()))
  const toolsOf = useTools(p.session, currentTurn)
  const total = () => idx()?.files.length ?? 0
  createEffect(() => { appRoot().classList.toggle('files-visible', filesVisible()) })
  return (
    <Show when={total() > 0}>
      <div class="files-edge" data-testid="files-edge" onMouseEnter={peekIn} onMouseLeave={peekOut} />
      <aside class="files-panel" classList={{ open: filesVisible(), pinned: filesPinned() }} data-testid="files-panel" aria-label="Edited files" aria-hidden={!filesVisible()}
        onMouseEnter={peekIn} onMouseLeave={peekOut}>
        <div class="fp-head">
          <span class="fp-title">{filesAll() ? 'All edited files' : `Edited in turn ${currentTurn()}`}</span>
          <button type="button" class="fp-btn" classList={{ active: filesAll() }} data-testid="files-all" title="Show the files of every turn" onClick={() => setFilesAll(!filesAll())}>All turns</button>
          <button type="button" class="fp-btn" classList={{ active: filesPinned() }} data-testid="files-pin" title="Keep open (F)" onClick={toggleFilesPinned}>Pin</button>
        </div>
        <Show when={list().length} fallback={<div class="fp-empty" data-testid="files-empty">No files edited in this turn.</div>}>
          <ul>
            <For each={list()}>{f => (
              <li>
                <button type="button" class="fp-file" classList={{ active: openFile() === f.path }} data-testid="files-item" title={f.path} onClick={() => showFile(f.path)}>
                  <span class="fp-path">{relPath(ws(), f.path)}</span>
                  <span class="fp-meta">
                    <Show when={!filesAll()} fallback={<>{f.edits}x, turn{f.turns.length > 1 ? 's' : ''} {f.turns.join(', ')}</>}>
                      {toolsOf(f.path).join(', ')}
                    </Show>
                    <Show when={!f.isMarkdown}><span class="fp-nomd">not Markdown</span></Show>
                  </span>
                </button>
              </li>
            )}</For>
          </ul>
        </Show>
      </aside>
    </Show>
  )
}
