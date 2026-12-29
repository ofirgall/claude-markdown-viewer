import { Show, createEffect } from 'solid-js'
import { cycleWidth, setWidth, theme, toggleTheme, width } from '../conversation/prefs'
import { MoonIcon, SunIcon, TurnsIcon, WidthIcon, WsIcon } from '../conversation/icons'
import { DocView, toggleToc, tocOpen } from './DocView'
import type { DocumentState } from './data'

export function App(p: { hash: string; state: DocumentState }) {
  const name = () => p.state.doc()?.name ?? 'Document'
  createEffect(() => { document.title = name() })
  const dir = () => { const f = p.state.doc()?.path ?? ''; return f ? f.split('/').slice(0, -1).join('/') || '/' : '' }
  return (
    <>
      {/* always pinned: this page has no pin button, and its headings list starts below a full header */}
      <header class="pinned">
        <div class="header-bar">
          <button class="btn" classList={{ active: tocOpen() }} title="Headings (t)" data-testid="toc-btn" onClick={toggleToc}><TurnsIcon /></button>
          <h1 data-testid="title">{name()}</h1>
          <div class="meta" data-testid="meta">
            <Show when={dir()}>
              <span class="meta-chip meta-ws" title={`Folder: ${dir()}`}><WsIcon /><span>{dir().split('/').filter(Boolean).at(-1) || dir()}</span></span>
            </Show>
            <Show when={p.state.doc()?.snapshot}><span class="meta-chip" title="Piped input: a snapshot that does not update">snapshot</span></Show>
          </div>
          <Show when={p.state.status() === 'offline'}><span class="updated" data-testid="conn">offline, reconnecting…</span></Show>
          <div class="width-ctl">
            <button class="btn btn-text" classList={{ active: width() > 50 }} title="Content width: click for 50 / 70 / 95%, hover for a slider" data-testid="width-btn" onClick={cycleWidth}>
              <WidthIcon /><span>{width()}%</span>
            </button>
            <div class="width-pop"><input type="range" min="50" max="100" step="1" value={width()} aria-label="Content width" onInput={e => setWidth(Number(e.currentTarget.value))} /></div>
          </div>
          <button class="btn" title="Toggle light/dark" data-testid="theme-btn" onClick={toggleTheme}>
            <Show when={theme() === 'dark'} fallback={<SunIcon />}><MoonIcon /></Show>
          </button>
        </div>
      </header>
      <DocView hash={p.hash} state={p.state} />
    </>
  )
}
