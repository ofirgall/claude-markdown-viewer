import { For, Show, createSignal, createEffect, type JSX } from 'solid-js'
import type { Session } from './data/session'
import { toggleFollow } from './nav'
import { hostActions } from './host'
import { peekIn, peekOut } from './files'
import { toggleSearch } from './search/state'
import { canReview, openReview } from './review/state'
import { agentsListOpen, toggleAgentsList } from './agents/state'
import { cycleWidth, headerPinned, setWidth, theme, toggleHeaderPinned, toggleTheme, width } from './prefs'
import {
  embedded, filesPinned, follow, searchOpen, setTurnsOpen, toggleFilesPinned, toggleAllTools, toolsOpen, turnsOpen,
} from './ui'
import {
  BranchIcon, FilesIcon, PinIcon, FollowIcon, IdIcon, MoonIcon, PrIcon, SearchIcon, SunIcon, TurnsIcon, WidthIcon, WsIcon,
} from './icons'

export function Chip(p: { cls: string; icon: JSX.Element; text: string; title: string; href?: string; onClick?: () => void; copied?: boolean }) {
  const inner = (
    <>
      {p.icon}
      <span>{p.text}</span>
    </>
  )
  if (p.href) return <a class={`meta-chip ${p.cls}`} href={p.href} target="_blank" rel="noopener noreferrer" title={p.title}>{inner}</a>
  if (p.onClick) return <button class={`meta-chip ${p.cls}`} classList={{ copied: p.copied }} title={p.title} onClick={p.onClick}>{inner}</button>
  return <span class={`meta-chip ${p.cls}`} title={p.title}>{inner}</span>
}

export const branchUrl = (repo: string, branch: string) => `${repo}/tree/${branch.split('/').map(encodeURIComponent).join('/')}`

export function Header(p: { session: Session }) {
  const idx = () => p.session.state.index
  const meta = () => idx()?.meta ?? null
  const id = () => meta()?.id || p.session.id
  const title = () => idx()?.title || meta()?.title || 'Conversation'
  const [copied, setCopied] = createSignal(false)
  createEffect(() => { if (!embedded()) document.title = `${title()} - Markdown preview` })

  const copyId = () => {
    void navigator.clipboard?.writeText(id()).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    }, () => {})
  }

  return (
    <header classList={{ pinned: headerPinned() }} data-testid="header">
      <div class="header-bar">
      <button class="btn" classList={{ active: turnsOpen() }} title="Turns (t)" data-testid="turns-btn" onClick={() => setTurnsOpen(!turnsOpen())}><TurnsIcon /></button>
      <h1 data-testid="title">{title()}</h1>
      <div class="meta" data-testid="meta">
        <Show when={meta()?.workspace}>{ws => (
          <Chip cls="meta-ws" icon={<WsIcon />} text={ws().split('/').filter(Boolean).at(-1) || ws()} title={`Workspace: ${ws()}`} />
        )}</Show>
        <Show when={meta()?.branch}>{b => (
          <Chip cls="meta-branch" icon={<BranchIcon />} text={b()} title={`Branch: ${b()}`} href={meta()!.repoUrl ? branchUrl(meta()!.repoUrl!, b()) : undefined} />
        )}</Show>
        <Show when={meta()?.pr && /^https?:\/\//.test(meta()!.pr!.url) ? meta()!.pr! : undefined}>{pr => {
          const state = () => String(pr().state || '').toLowerCase()
          return <Chip cls={`meta-pr pr-${state()}`} icon={<PrIcon />} text={`#${pr().number}`} title={`PR #${pr().number} (${state()}): ${pr().title}`} href={pr().url} />
        }}</Show>
        <Chip cls="meta-id" icon={<IdIcon />} text={id().slice(0, 8)} title={`Conversation ${id()}: click to copy`} onClick={copyId} copied={copied()} />
      </div>
      <Show when={p.session.state.status === 'offline' || p.session.state.status === 'connecting'}>
        <span class="updated" data-testid="conn">{p.session.state.status === 'offline' ? 'offline, reconnecting…' : ''}</span>
      </Show>
      <button class="btn btn-text" classList={{ active: toolsOpen() }} title="Expand / collapse all tool calls (e)" data-testid="tools-btn" onClick={toggleAllTools}>Tools</button>
      <div class="width-ctl">
        <button class="btn btn-text" classList={{ active: width() > 50 }} title="Content width: click for 50 / 70 / 95% (w), hover for a slider" data-testid="width-btn" onClick={cycleWidth}>
          <WidthIcon />
          <span data-testid="width-label">{width()}%</span>
        </button>
        <div class="width-pop">
          <input type="range" min="50" max="100" step="1" value={width()} aria-label="Content width" data-testid="width-slider" onInput={e => setWidth(Number(e.currentTarget.value))} />
        </div>
      </div>
      <button class="btn" classList={{ active: follow() }} title="Follow new messages (f)" data-testid="follow-btn" onClick={toggleFollow}><FollowIcon /></button>
      <Show when={(idx()?.files.length ?? 0) > 0}>
        <div class="files-ctl" onMouseEnter={peekIn} onMouseLeave={peekOut}>
          <button class="btn btn-text" classList={{ active: filesPinned() }} title="Files Claude edited: hover to peek, click or F to keep open" data-testid="files-btn" onClick={toggleFilesPinned}>
            <FilesIcon />
            <span>{idx()!.files.length}</span>
          </button>
        </div>
      </Show>
      <Show when={p.session.agents.on() && p.session.agents.total() > 0}>
        <button class="btn btn-text agents-btn" classList={{ active: agentsListOpen() }} title="Agents (A)" aria-label={`Agents: ${p.session.agents.total()}`}
          aria-expanded={agentsListOpen()} data-testid="agents-btn" onClick={toggleAgentsList}>
          <span aria-hidden="true">⚇</span>
          <span>{p.session.agents.total()}</span>
        </button>
      </Show>
      <Show when={canReview(p.session.state)}>
        <button class="btn btn-text review-btn" title="Review changes (c)" aria-label="Review changes" data-testid="review-btn" onClick={() => openReview()}>±</button>
      </Show>
      <button class="btn" classList={{ active: searchOpen() }} title="Search (/ or Ctrl+F)" data-testid="search-btn" onClick={toggleSearch}><SearchIcon /></button>
      <button class="btn" title="Toggle light/dark" data-testid="theme-btn" onClick={toggleTheme}>
        <Show when={theme() === 'dark'} fallback={<SunIcon />}><MoonIcon /></Show>
      </button>
      <For each={hostActions()}>{a => <button class="btn btn-text" title={a.title ?? a.label} data-testid={`action-${a.id}`} onClick={a.onClick}>{a.label}</button>}</For>
      <button class="btn" classList={{ active: headerPinned() }} title={headerPinned() ? 'Collapse the header to a strip that opens on hover (H)' : 'Keep the header open (H)'} data-testid="header-pin" onClick={toggleHeaderPinned}><PinIcon /></button>
      </div>
    </header>
  )
}
