// The phone's compact header: host actions, the turns button, the title with the branch and pull request under it,
// search and files as buttons, and a "more" menu for what the desktop has on keys (tools, theme).
import { For, Show, createEffect, createSignal } from 'solid-js'
import type { Session } from '../data/session'
import { toggleSearch } from '../search/state'
import { hostActions } from '../host'
import { theme, toggleTheme } from '../prefs'
import { embedded, filesPinned, searchOpen, setFilesPinned, setTurnsOpen, toggleAllTools, toggleFilesPinned, toolsOpen, turnsOpen } from '../ui'
import { BranchIcon, FilesIcon, MoonIcon, PrIcon, SearchIcon, SunIcon, TurnsIcon } from '../icons'
import { Chip, branchUrl } from '../Header'
import { canReview, openReview } from '../review/state'
import { setAgentsListOpen } from '../agents/state'

export function PhoneHeader(p: { session: Session }) {
  const idx = () => p.session.state.index
  const meta = () => idx()?.meta ?? null
  const title = () => idx()?.title || meta()?.title || 'Conversation'
  const [more, setMore] = createSignal(false)
  createEffect(() => { if (!embedded()) document.title = `${title()} - Markdown preview` })
  const actions = (where: 'start' | 'end') => hostActions().filter(a => (a.placement ?? 'end') === where)
  const action = (a: ReturnType<typeof hostActions>[number]) => (
    <button type="button" class="btn btn-text ph-action" title={a.title ?? a.label} data-testid={`action-${a.id}`} onClick={a.onClick}>{a.label}</button>
  )
  const status = () => p.session.state.status
  return (
    <header class="pinned phone-header" data-testid="header">
      <div class="header-bar">
        <div class="ph-row">
          <For each={actions('start')}>{action}</For>
          <button type="button" class="btn" classList={{ active: turnsOpen() }} title="Turns" aria-label="Turns" data-testid="turns-btn" onClick={() => setTurnsOpen(!turnsOpen())}><TurnsIcon /></button>
          <h1 data-testid="title">{title()}</h1>
          <button type="button" class="btn" classList={{ active: searchOpen() }} title="Search" aria-label="Search" data-testid="search-btn" onClick={toggleSearch}><SearchIcon /></button>
          <Show when={(idx()?.files.length ?? 0) > 0}>
            <button type="button" class="btn btn-text" classList={{ active: filesPinned() }} title="Files Claude edited" aria-label="Edited files" data-testid="files-btn" onClick={toggleFilesPinned}>
              <FilesIcon /><span>{idx()!.files.length}</span>
            </button>
          </Show>
          <For each={actions('end')}>{action}</For>
          <button type="button" class="btn" classList={{ active: more() }} title="More" aria-label="More" aria-expanded={more()} data-testid="more-btn" onClick={() => setMore(!more())}>⋯</button>
        </div>
        <Show when={meta()?.branch || meta()?.pr || status() === 'offline'}>
          <div class="ph-meta" data-testid="meta">
            <Show when={meta()?.branch}>{b => (
              <Chip cls="meta-branch" icon={<BranchIcon />} text={b()} title={`Branch: ${b()}`} href={meta()!.repoUrl ? branchUrl(meta()!.repoUrl!, b()) : undefined} />
            )}</Show>
            <Show when={meta()?.pr && /^https?:\/\//.test(meta()!.pr!.url) ? meta()!.pr! : undefined}>{pr => (
              <Chip cls={`meta-pr pr-${String(pr().state || '').toLowerCase()}`} icon={<PrIcon />} text={`#${pr().number}`} title={`PR #${pr().number}: ${pr().title}`} href={pr().url} />
            )}</Show>
            <Show when={status() === 'offline'}><span class="updated" data-testid="conn">offline, reconnecting…</span></Show>
          </div>
        </Show>
        <Show when={more()}>
          <div class="ph-more" data-testid="more-menu" role="menu">
            <Show when={canReview(p.session.state)}>
              <button type="button" class="btn btn-text" data-testid="review-btn" onClick={() => { setMore(false); setFilesPinned(false); setTurnsOpen(false); openReview() }}><span aria-hidden="true">±</span><span>Review changes</span></button>
            </Show>
            <Show when={p.session.agents.on() && p.session.agents.total() > 0}>
              {/* the agents list's way in (subagent-view U7, U8): a row here, nothing in the header's row */}
              <button type="button" class="btn btn-text" data-testid="more-agents" onClick={() => { setMore(false); setFilesPinned(false); setTurnsOpen(false); setAgentsListOpen(true) }}>
                <span aria-hidden="true">⚇</span><span>Agents · {p.session.agents.running() ? `${p.session.agents.running()} running` : p.session.agents.total()}</span>
              </button>
            </Show>
            <button type="button" class="btn btn-text" classList={{ active: toolsOpen() }} data-testid="tools-btn" onClick={() => { toggleAllTools(); setMore(false) }}>{toolsOpen() ? 'Collapse tool calls' : 'Expand tool calls'}</button>
            <button type="button" class="btn btn-text" data-testid="theme-btn" onClick={() => { toggleTheme(); setMore(false) }}>
              <Show when={theme() === 'dark'} fallback={<SunIcon />}><MoonIcon /></Show><span>{theme() === 'dark' ? 'Light theme' : 'Dark theme'}</span>
            </button>
          </div>
        </Show>
      </div>
    </header>
  )
}
