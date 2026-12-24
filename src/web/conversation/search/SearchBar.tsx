import { For, Show, createEffect, createSignal, on } from 'solid-js'
import type { SearchKind } from '../../../shared/model'
import { SearchIcon } from '../icons'
import { searchOpen } from '../ui'
import { searchEnter } from '../cursor/flags'
import { closeSearch, focusTick, hasAgents, info, kinds, query, scope, setQuery, setScope, step, toggleKind } from './state'

interface KindDef { kind: SearchKind; label: string; key: string; code: string; tip: string; icon: () => any }
const ico = (children: any) => (
  <svg class="chip-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{children}</svg>
)
const DEFS: KindDef[] = [
  { kind: 'prompts', label: 'Prompts', key: 'P', code: 'KeyP', tip: 'What you typed, from the purple blocks marked with “>”.', icon: () => ico(<><path d="m5 7 5 5-5 5" /><path d="M13 17h6" /></>) },
  { kind: 'responses', label: 'Responses', key: 'R', code: 'KeyR', tip: 'Claude’s replies, the text after each bullet, inline code included. Their code blocks and diagrams follow their own boxes.', icon: () => ico(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />) },
  { kind: 'tools', label: 'Tools', key: 'T', code: 'KeyT', tip: 'Tool calls: the name and summary line, the input and the output. A call with a match opens.', icon: () => ico(<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4 2.5-2.5Z" />) },
  { kind: 'code', label: 'Code', key: 'C', code: 'KeyC', tip: 'Fenced code blocks in prompts and replies. Inline code counts as text.', icon: () => ico(<><path d="m8 8-4 4 4 4" /><path d="m16 8 4 4-4 4" /><path d="m13.5 5-3 14" /></>) },
  { kind: 'diagrams', label: 'Diagrams', key: 'D', code: 'KeyD', tip: 'Mermaid diagrams, matched by their source; a matching diagram is outlined as one hit.', icon: () => ico(<><rect x="3" y="3" width="7" height="5" rx="1" /><rect x="14" y="16" width="7" height="5" rx="1" /><path d="M6.5 8v4.5h11V16" /></>) },
]
const SCOPE_TIP = 'Off: only the turn on screen. On: every turn; stepping past a turn’s last match opens the next turn that has one.'

export function SearchBar() {
  let input!: HTMLInputElement
  const [tip, setTip] = createSignal<{ title: string; text: string; focus: string } | null>(null)
  createEffect(on(focusTick, () => queueMicrotask(() => { input?.focus(); input?.select() }), { defer: true }))
  createEffect(on(searchOpen, open => { if (!open) { input?.blur(); setTip(null) } }, { defer: true }))

  const showKind = (d: KindDef) => setTip({ title: d.label, text: d.tip, focus: d.kind })
  const showScope = () => setTip({ title: scope() === 'all' ? 'Scope: all turns' : 'Scope: this turn', text: SCOPE_TIP, focus: scope() === 'all' ? 'all' : 'this' })
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSearch(); return }
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.code === 'KeyA') { e.preventDefault(); setScope(scope() === 'all' ? 'turn' : 'all'); return }
      const d = DEFS.find(x => x.code === e.code)
      if (d) { e.preventDefault(); toggleKind(d.kind) }
    }
  }
  const text = () => {
    const i = info()
    if (!query().trim()) return ''
    if (i.error) return 'search failed'
    if (i.busy && i.total === 0) return '…'
    if (i.total === 0) return '0/0'
    return `${i.cur || '–'}/${i.total}`
  }
  return (
    <Show when={searchOpen()}>
      <div id="searchBar" data-testid="search-bar" role="search" onKeyDown={onKey}
        onMouseLeave={() => { if (!document.querySelector('#searchBar [data-tip]:focus-within')) setTip(null) }}
        onFocusOut={e => { if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setTip(null) }}>
        <div class="search-row">
          <div class="search-field">
            <SearchIcon size={14} />
            <input ref={input} type="search" data-testid="search-input" autocomplete="off" aria-label="Search"
              placeholder={scope() === 'all' ? 'Search all turns…' : 'Search this turn…'}
              value={query()} onInput={e => setQuery(e.currentTarget.value)}
              onKeyDown={e => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                // in cursor mode Enter gives the keys back to the page, with the cursor on the match
                if (!e.shiftKey && !e.repeat && searchEnter()) return
                void step(e.shiftKey ? -1 : 1)
              }} />
            <span class="search-count" data-testid="search-count" title={info().turns ? `${info().turns} turn${info().turns === 1 ? '' : 's'} with matches` : ''}>{text()}</span>
          </div>
          <button class="btn" title="Previous match (Shift+Enter)" data-testid="search-prev" onClick={() => void step(-1)}>↑</button>
          <button class="btn" title="Next match (Enter)" data-testid="search-next" onClick={() => void step(1)}>↓</button>
          <button class="btn" title="Close (Esc)" data-testid="search-close" onClick={closeSearch}>✕</button>
        </div>
        <div class="search-section">
          <span class="search-heading">Scope</span>
          <label class="search-switch" data-tip onMouseEnter={showScope} onFocusIn={showScope}>
            <span class="sw-side sw-off">This turn</span>
            <input type="checkbox" data-testid="search-scope" checked={scope() === 'all'} onChange={e => { setScope(e.currentTarget.checked ? 'all' : 'turn'); showScope() }} />
            <span class="sw-track"><span class="sw-knob" /></span>
            <span class="sw-side sw-on">All turns</span>
            <kbd>⌥A</kbd>
          </label>
        </div>
        <div class="search-section">
          <span class="search-heading">Search in</span>
          <div class="search-chips">
            <For each={DEFS}>{d => (
              <label class="search-chip" data-tip onMouseEnter={() => showKind(d)} onFocusIn={() => showKind(d)}>
                <input type="checkbox" data-testid={`search-kind-${d.kind}`} checked={kinds()[d.kind]} onChange={() => { toggleKind(d.kind); showKind(d) }} />
                {d.icon()}<span>{d.label}</span><kbd>⌥{d.key}</kbd>
              </label>
            )}</For>
          </div>
        </div>
        <Show when={hasAgents()}>
          <div class="search-note" data-testid="search-agents-note">Agents' steps are not searched.</div>
        </Show>
        <Show when={tip()}>{t => (
          <div class="search-tip" data-testid="search-tip">
            <div class="tip-text"><strong>{t().title}</strong>{t().text}</div>
            <div class="tip-demo" aria-hidden="true" data-focus={t().focus}>
              <div class="demo-turn demo-cur">
                <div class="demo-prompt" data-part="prompts">&gt; why does the build fail?</div>
                <div class="demo-reply" data-part="responses"><i />The lockfile is out of date.</div>
                <div class="demo-tool" data-part="tools">🔧 Bash — npm ci</div>
                <div class="demo-code" data-part="code"><b>npm</b> install --save-dev</div>
                <div class="demo-diagram" data-part="diagrams"><span>lock</span><em /><span>build</span></div>
              </div>
              <div class="demo-turn demo-other"><div /><div /><div /></div>
              <div class="demo-turn demo-other"><div /><div /></div>
            </div>
          </div>
        )}</Show>
      </div>
    </Show>
  )
}
