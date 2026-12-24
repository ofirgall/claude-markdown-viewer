// The review of changes over the conversation (change-review U1–U3, U7, U9, U11): one overlay with its own scroller, the
// conversation mounted and untouched underneath (so going back needs no restore and follow mode keeps running). A bar with
// the scope control, the file list on the left, every file of the scope stacked on the right.
import { For, Match, Show, Switch, createEffect, createMemo, createSignal, on, onCleanup, onMount, untrack } from 'solid-js'
import type { Session } from '../data/session'
import { changesFor } from '../data/changes'
import { useTransport } from '../data/transport'
import { relPath } from '../files'
import { diffView, headerPinned, toggleDiffView } from '../prefs'
import { appRoot } from '../ui'
import { waitFor } from '../viewport'
import { showInConversation } from './goto'
import { FileDiff } from './FileDiff'
import { FileList } from './FileList'
import { installLive } from './live'
import { installReviewKeys } from './keys'
import { createScope, type ListFile, type ScopeModel } from './scopes'
import {
  backToFile, closeReview, fileKey, fileUi, gitBase, installReviewHistory, isViewed, listOpen, retargetReview, reviewOpen, scopeUi,
  setFileUi, setListOpen, setViewedMark, turnOf, type ScopeKey,
} from './state'
import { listChanges, startCollapsed } from './model'
import { registerReviewHost } from '../cursor/hosts'
import { partTitle, reviewTotals, totalSets, useAgentParts, type AgentPart } from './agents'
import { revealAgentCall, revealAgentFromReview } from '../agents/reveal'

const SPLIT_MIN = 900
const LIST_MIN = 1000
const ANCHOR_MS = 1500

interface Anchor { path: string; old?: string; new?: string; offset: number }

export function ReviewView(p: { session: Session }) {
  const transport = useTransport()
  const client = changesFor(transport)
  let box!: HTMLDivElement
  let bar!: HTMLDivElement
  let col!: HTMLDivElement
  let heading!: HTMLHeadingElement
  const [model, setModel] = createSignal<ScopeModel | null>(null)
  const [current, setCurrent] = createSignal<string | undefined>()
  const [colW, setColW] = createSignal(0)
  const [boxW, setBoxW] = createSignal(1200)
  const [dropdown, setDropdown] = createSignal(false)
  const [announce, setAnnounce] = createSignal('')
  const [now, setNow] = createSignal(Date.now())
  const [refreshing, setRefreshing] = createSignal(false)
  const [barH, setBarH] = createSignal(48)

  const target = reviewOpen
  const scope = (): ScopeKey | null => target()?.scope ?? null
  const ws = () => p.session.state.index?.meta?.workspace
  const list = () => model()?.list() ?? { state: 'loading' as const, files: [] }
  const files = () => list().files
  // sections are keyed by path (a refreshed list brings new objects; an unchanged file must keep its DOM)
  const paths = createMemo(() => files().map(f => f.path), undefined, { equals: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]) })
  const fileOf = (path: string) => files().find(f => f.path === path) ?? { path }
  const wide = () => colW() >= SPLIT_MIN
  const mode = () => (diffView() === 'split' && wide() ? 'split' : 'unified')
  const narrow = () => boxW() < LIST_MIN
  const showList = () => listOpen() && !narrow()
  const base = () => { const s = scope(); return s ? gitBase(s) : null }
  const shown = (path: string) => (base() ? path : relPath(ws(), path))
  const absolute = (path: string) => (base() ? `${list().root ?? ''}/${path}` : path)
  /** turns that changed files (the turn scope's ‹ ›) */
  const changedTurns = createMemo(() => [...new Set((p.session.state.index?.files ?? []).flatMap(f => f.turns))].sort((a, b) => a - b))

  // ---- the scroller's geometry (Claude's own files: the agents' parts below them are not the list's, subagent-view U16)
  const line = () => box.getBoundingClientRect().top + bar.getBoundingClientRect().height
  const sections = () => [...col.querySelectorAll<HTMLElement>('.rv-files section.rv-file')]
  const sectionOf = (path: string) => sections().find(s => s.dataset.path === path)

  // ---- anchor: the row at the top of the view stays at the same place on the screen across updates (U9)
  let anchor: Anchor | null = null
  /** a jump's corrections in flight (ended by the reader's own move or a newer jump) */
  let jumpTok = 0
  let anchorUntil = 0
  function takeAnchor(): Anchor | null {
    const y = line()
    for (const s of sections()) {
      const r = s.getBoundingClientRect()
      if (r.bottom <= y) continue
      // the first row the reader sees: under the file's own sticky header when it is stuck
      const head = s.querySelector('.rv-fhead')?.getBoundingClientRect()
      const seen = head && r.top < y ? head.bottom : y
      for (const tr of s.querySelectorAll<HTMLElement>('tr.dl')) {
        const tb = tr.getBoundingClientRect()
        if (tb.top >= seen - 1) return { path: s.dataset.path!, old: tr.dataset.old, new: tr.dataset.new, offset: tb.top - y }
      }
      return { path: s.dataset.path!, offset: r.top - y }
    }
    return null
  }
  function findAnchor(a: Anchor): HTMLElement | undefined {
    const s = sectionOf(a.path)
    if (!s) return undefined
    if (a.old === undefined && a.new === undefined) return s
    const sel = `tr.dl${a.old !== undefined ? `[data-old="${a.old}"]` : ''}${a.new !== undefined ? `[data-new="${a.new}"]` : ''}`
    return s.querySelector<HTMLElement>(sel) ?? s
  }
  function restore(): void {
    if (!anchor || performance.now() > anchorUntil) { anchor = null; return }
    const el = findAnchor(anchor)
    if (!el) return
    const want = el.matches('section') && (anchor.old !== undefined || anchor.new !== undefined) ? 0 : anchor.offset
    const d = el.getBoundingClientRect().top - line() - want
    if (Math.abs(d) >= 1) box.scrollTop += d
  }
  /** Keep the reader's place while `fn` changes what shows (a live update, the view switch). */
  function keepPlace(fn?: () => void): void {
    if (!anchor || performance.now() > anchorUntil) anchor = takeAnchor()
    anchorUntil = performance.now() + ANCHOR_MS
    fn?.()
    queueMicrotask(restore)
    requestAnimationFrame(restore)
  }
  const userMoved = () => { anchor = null; jumpTok++ }

  // ---- live updates: the changed files are announced politely; the reader's place is kept
  let changed = new Set<string>()
  let announceTimer: ReturnType<typeof setTimeout> | undefined
  const announceChange = (path: string) => {
    changed.add(path)
    clearTimeout(announceTimer)
    announceTimer = setTimeout(() => {
      const k = changed.size
      changed = new Set()
      setAnnounce(`Updated: ${k} file${k === 1 ? '' : 's'} changed`)
    }, 200)
  }
  const onChange = (path: string) => {
    keepPlace()
    announceChange(path)
  }
  // the file list itself: a file added or removed by a live update, or its counts changed (files not on screen included)
  let lastList: { m: ScopeModel; files: readonly ListFile[] } | null = null
  createEffect(() => {
    const m = model()
    const l = m?.list()
    if (!m || l?.state !== 'ready') return
    const prev = lastList?.m === m ? lastList.files : null
    lastList = { m, files: l.files }
    if (prev) for (const path of listChanges(prev, l.files)) announceChange(path)
  })

  // ---- the scope's model, made when the scope changes; nothing runs while the review is closed
  createEffect(on(scope, s => {
    const prev = untrack(model)
    prev?.dispose()
    if (!s) { setModel(null); return }
    const m = createScope(s, { session: p.session, client, onChange })
    setModel(m)
    setCurrent(scopeUi(s).current)
    void m.refresh()
    const stopLive = installLive(m, p.session)
    onCleanup(() => { stopLive(); m.dispose() })
    // restore the scroll position of this scope (or go to the target file) once its list shows
    const t = untrack(target)
    void waitFor(() => (m.list().state !== 'loading' || m.list().files.length) && col.isConnected, 8000).then(() => {
      if (scope() !== s) return
      if (t?.agent) jumpToAgent(t.agent, t.path)
      else if (t?.path) jumpTo(t.path)
      else box.scrollTop = scopeUi(s).scroll
    })
  }))
  // a new target file on the same scope (an entry point naming a file)
  createEffect(on(() => target()?.path, (path, was) => { if (path && was !== undefined && path !== was && !target()?.agent) jumpTo(path) }, { defer: true }))
  // an agent's `Changes` on the same turn: its part comes into view (subagent-view U16)
  createEffect(on(() => target()?.agent, (a, was) => { if (a && a !== was && was !== undefined) jumpToAgent(a, target()?.path) }, { defer: true }))
  const parts = useAgentParts(p.session, scope, client, onChange)

  // focus into the review on open, the previous scope's scroll kept on close
  createEffect(on(() => !!target(), open => {
    appRoot().classList.toggle('review-open', open)
    if (open) queueMicrotask(() => heading?.focus({ preventScroll: true }))
  }))
  onCleanup(() => appRoot().classList.remove('review-open'))
  const onScroll = () => { const s = scope(); if (s) scopeUi(s).scroll = box.scrollTop }

  // ---- current file: the last section whose sentinel is above the line under the bar
  onMount(() => {
    onCleanup(installReviewHistory())
    const ro = new ResizeObserver(() => {
      setColW(col.clientWidth); setBoxW(box.clientWidth)
      const h = bar.getBoundingClientRect().height
      box.style.setProperty('--rv-bar-h', `${h}px`)
      setBarH(h)
      restore()
    })
    ro.observe(col)
    ro.observe(box)
    ro.observe(bar)
    const inner = new ResizeObserver(() => restore())
    inner.observe(col.querySelector('.rv-files')!)
    onCleanup(() => { ro.disconnect(); inner.disconnect() })
    const tick = setInterval(() => setNow(Date.now()), 5000)
    onCleanup(() => clearInterval(tick))
  })
  let io: IntersectionObserver | undefined
  const above = new Set<string>()
  createEffect(() => {
    files()
    if (!target()) return
    io?.disconnect()
    above.clear()
    const top = Math.ceil(barH()) // the observer's line follows the bar's height (the base label, notes)
    io = new IntersectionObserver(es => {
      for (const e of es) {
        const path = (e.target as HTMLElement).dataset.path!
        if (!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0)) above.add(path)
        else above.delete(path)
      }
      const order = files().map(f => f.path)
      let cur = order[0]
      for (const pth of order) if (above.has(pth)) cur = pth
      setCurrent(cur)
      const s = scope()
      if (s) scopeUi(s).current = cur
    }, { root: box, rootMargin: `-${top + 2}px 0px 0px 0px`, threshold: [0, 1] })
    queueMicrotask(() => { for (const s of col.querySelectorAll('.rv-files .rv-sentinel')) io!.observe(s) })
  })
  onCleanup(() => io?.disconnect())

  /** Bring a file's header under the bar, correcting while the sections above it mount and settle. */
  function jumpTo(path: string): void {
    userMoved()
    setDropdown(false)
    const my = ++jumpTok
    let tries = 0
    const put = () => {
      if (my !== jumpTok) return
      const s = sectionOf(path)
      if (!s) return tries++ < 30 ? requestAnimationFrame(put) : undefined
      const d = s.getBoundingClientRect().top - line()
      if (Math.abs(d) >= 1) box.scrollTop += d
      setCurrent(path)
      if (tries++ < 20) setTimeout(put, 50)
    }
    put()
  }
  /** Bring an agent's part (or one of its files) under the bar, once it shows (subagent-view U16). */
  function jumpToAgent(agent: string, path?: string): void {
    userMoved()
    const my = ++jumpTok
    const find = () => {
      const part = col.querySelector<HTMLElement>(`[data-agent-part="${CSS.escape(agent)}"]`)
      if (!part || !path) return part
      return [...part.querySelectorAll<HTMLElement>('section.rv-file')].find(x => x.dataset.path === path) ?? null
    }
    void waitFor(() => (my === jumpTok ? find() : null) || (my !== jumpTok ? 'gone' : null), 8000).then(el => {
      if (!el || el === 'gone' || my !== jumpTok) return
      let tries = 0
      const put = () => {
        if (my !== jumpTok) return
        const e = find()
        if (!e) return
        const d = e.getBoundingClientRect().top - line()
        if (Math.abs(d) >= 1) box.scrollTop += d
        if (tries++ < 20) setTimeout(put, 50)
      }
      put()
    })
  }
  /** The current file measured now (a key press acts on what is on screen, not on the observer's last word). */
  function measureCurrent(): string | undefined {
    const y = line() + 2
    let cur: string | undefined = files()[0]?.path
    for (const s of sections()) {
      if (s.getBoundingClientRect().top <= y) cur = s.dataset.path
      else break
    }
    if (cur && cur !== current()) setCurrent(cur)
    return cur
  }
  const curIndex = () => Math.max(0, files().findIndex(f => f.path === measureCurrent()))

  /** `]`/`[`: the next/previous hunk across files, placed under the file's header; a collapsed or unmounted file is opened and waited for. */
  let stepping = 0
  async function stepHunk(dir: 1 | -1, from?: Element): Promise<HTMLElement | null> {
    const my = ++stepping
    const y = line()
    const pos = (h: HTMLElement) => {
      const head = h.closest('section')?.querySelector('.rv-fhead')
      return h.getBoundingClientRect().top - y - (head?.getBoundingClientRect().height ?? 36)
    }
    const land = (h: HTMLElement) => { jumpTok++; box.scrollTop += pos(h); const path = h.closest('section')?.getAttribute('data-path'); if (path) setCurrent(path); return h }
    const order = files()
    // cursor mode: "next" is from the cursor's hunk, not from what is at the top of the view
    const at = from?.closest<HTMLElement>('.rv-files section.rv-file')
    const ci = at ? Math.max(0, order.findIndex(f => f.path === at.dataset.path)) : curIndex()
    const here = sectionOf(order[ci]?.path ?? '')
    const hs = here ? [...here.querySelectorAll<HTMLElement>('.diff-hunk-head')] : []
    const before = from ? hs.filter(h => h.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_FOLLOWING) : []
    const inFile = from
      // backwards, the last head before the cursor is its own hunk's
      ? (dir > 0 ? hs.find(h => from.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) : before.at(-2))
      : dir > 0 ? hs.find(h => pos(h) > 2) : [...hs].reverse().find(h => pos(h) < -2)
    if (inFile) return land(inFile)
    for (let i = ci + dir; i >= 0 && i < order.length; i += dir) {
      const f = order[i]!
      const k = fileKey(scope()!, f.path)
      if (fileUi(k).collapsed ?? startCollapsed({ path: f.path, status: f.status, add: f.add ?? 0, del: f.del ?? 0 })) setFileUi(k, { collapsed: false })
      jumpTok++
      const s0 = sectionOf(f.path)
      if (s0) box.scrollTop += s0.getBoundingClientRect().top - line() // into the view once: it mounts and fetches
      const h = await waitFor(() => {
        const s = sectionOf(f.path)
        const st = model()?.file(f.path)
        if (!s || !st || st.state === 'loading') return null
        const all = [...s.querySelectorAll<HTMLElement>('.diff-hunk-head')]
        if (all.length) return dir > 0 ? all[0]! : all.at(-1)!
        return st.state === 'ready' && !st.data.net?.hunks.length && !st.data.edits.some(e => e.hunks.length) ? 'none' as const : null
      }, 4000, () => my !== stepping)
      if (my !== stepping || !h) return null
      if (h === 'none') continue
      await new Promise(r => requestAnimationFrame(r))
      return land(h)
    }
    return null
  }
  onCleanup(registerReviewHost({ step: stepHunk, userMoved }))

  // ---- the key API
  onMount(() => {
    let stop: (() => void) | undefined
    createEffect(on(() => !!target(), open => {
      stop?.(); stop = undefined
      if (open) stop = installReviewKeys({
        close: closeReview,
        file: dir => { const f = files()[curIndex() + dir]; if (f) jumpTo(f.path) },
        hunk: dir => void stepHunk(dir),
        scrollBy: dy => box.scrollBy({ top: dy, behavior: 'instant' }),
        top: () => box.scrollTo({ top: 0, behavior: 'instant' }),
        bottom: () => box.scrollTo({ top: box.scrollHeight, behavior: 'instant' }),
        page: () => box.clientHeight - bar.getBoundingClientRect().height - 24,
        toggleSplit: () => keepPlace(toggleDiffView),
        collapseCurrent: () => {
          const c = measureCurrent()
          if (!c) return
          const k = fileKey(scope()!, c)
          const f = files().find(x => x.path === c)
          const was = fileUi(k).collapsed ?? startCollapsed({ path: c, status: f?.status, add: f?.add ?? 0, del: f?.del ?? 0 })
          setFileUi(k, { collapsed: !was })
          if (!was) jumpTo(c)
        },
        toggleAll: () => {
          const s = scope()!
          const anyOpen = files().some(f => !(fileUi(fileKey(s, f.path)).collapsed ?? startCollapsed({ path: f.path, status: f.status, add: f.add ?? 0, del: f.del ?? 0 })))
          keepPlace(() => { for (const f of files()) setFileUi(fileKey(s, f.path), { collapsed: anyOpen }) })
        },
        markViewed: () => {
          const c = measureCurrent()
          const st = c ? model()?.file(c) : undefined
          if (!c || st?.state !== 'ready') return
          const k = fileKey(scope()!, c)
          if (isViewed(k, st.data.sig)) { setViewedMark(k, null); setFileUi(k, { collapsed: false }) } else { setViewedMark(k, st.data.sig); setFileUi(k, { collapsed: true }); jumpTo(c) }
        },
        toggleList: () => { if (narrow()) setDropdown(!dropdown()); else setListOpen(!listOpen()) },
        switchBase: () => retargetReview({ scope: scope() === 'g:head' ? 'g:branch' : 'g:head' }),
        refresh: () => void refresh(),
        userMoved,
      })
    }))
    onCleanup(() => stop?.())
  })

  async function refresh(): Promise<void> {
    const m = model()
    if (!m) return
    setRefreshing(true)
    try { await m.refresh() } finally { setRefreshing(false) }
  }

  // ---- totals
  // Claude's files and the agents' parts together (live check bug 7)
  const totals = createMemo(() => reviewTotals(totalSets(model(), scope(), files(), parts())))
  const ago = () => {
    const t = list().fetchedAt
    if (!t) return ''
    const s = Math.max(0, Math.round((now() - t) / 1000))
    return s < 5 ? 'fetched just now' : s < 60 ? `fetched ${s} s ago` : `fetched ${Math.round(s / 60)} min ago`
  }

  const stepTurn = (dir: 1 | -1) => {
    const n = turnOf(scope()!)
    if (n === null) return
    const ts = changedTurns()
    const next = dir > 0 ? ts.find(t => t > n) : [...ts].reverse().find(t => t < n)
    if (next !== undefined) retargetReview({ scope: `t:${next}` })
  }
  const turnScopeKey = (): ScopeKey => {
    const s = scope()
    if (s && turnOf(s) !== null) return s
    const ts = changedTurns()
    return `t:${ts.at(-1) ?? 1}`
  }
  const scopeLabel = () => {
    const s = scope()
    if (!s) return ''
    const n = turnOf(s)
    return n !== null ? `Turn ${n}` : s === 's' ? 'Session' : s === 'g:head' ? 'Working tree' : 'Branch'
  }

  const listEl = () => (
    <FileList files={files()} current={current()} shown={shown} onPick={jumpTo} total={list().total} truncated={!!list().truncated}
      viewed={path => { const st = model()?.file(path); return st?.state === 'ready' && isViewed(fileKey(scope()!, path), st.data.sig) }} />
  )

  return (
    <div ref={box} class="review-view" classList={{ 'rv-flush': !headerPinned() }} hidden={!target()} data-testid="review-view" role="region" aria-label="Review of changes" onScroll={onScroll}
      onWheel={e => { e.stopPropagation(); userMoved() }} onTouchStart={userMoved}>
      <div ref={bar} class="rv-bar" data-testid="rv-bar">
        <div class="rv-bar-row">
          <button type="button" class="btn btn-text" data-testid="review-back" title="Back to the conversation (Esc)" onClick={closeReview}>← Conversation</button>
          <h2 ref={heading} class="rv-title" tabindex="-1" data-testid="rv-title">Changes: {scopeLabel()}</h2>
          <Show when={target()?.fromFile && target()?.path}>{path => (
            <div class="rv-seg" role="group" aria-label="Rendered file or its diff">
              <button type="button" class="rv-seg-btn" aria-pressed="false" data-testid="rv-rendered" onClick={() => backToFile(path())}>Rendered</button>
              <button type="button" class="rv-seg-btn" aria-pressed="true" data-testid="rv-diff">Diff</button>
            </div>
          )}</Show>
          <div class="rv-seg rv-scopes" role="group" aria-label="Scope">
            <span class="rv-turn-step">
              <button type="button" class="rv-seg-btn" aria-pressed={turnOf(scope() ?? 's') !== null} data-testid="rv-scope-turn" onClick={() => retargetReview({ scope: turnScopeKey() })}>
                Turn {turnOf(turnScopeKey())}
              </button>
              <Show when={turnOf(scope() ?? 's') !== null}>
                <button type="button" class="rv-icon" data-testid="rv-turn-prev" aria-label="Previous turn that changed files" disabled={!changedTurns().some(t => t < turnOf(scope()!)!)} onClick={() => stepTurn(-1)}>‹</button>
                <button type="button" class="rv-icon" data-testid="rv-turn-next" aria-label="Next turn that changed files" disabled={!changedTurns().some(t => t > turnOf(scope()!)!)} onClick={() => stepTurn(1)}>›</button>
              </Show>
            </span>
            <button type="button" class="rv-seg-btn" aria-pressed={scope() === 's'} data-testid="rv-scope-session" onClick={() => retargetReview({ scope: 's' })}>Session</button>
            <button type="button" class="rv-seg-btn" aria-pressed={scope() === 'g:head'} data-testid="rv-scope-head" onClick={() => retargetReview({ scope: 'g:head' })}>Working tree</button>
            <button type="button" class="rv-seg-btn" aria-pressed={scope() === 'g:branch'} data-testid="rv-scope-branch" onClick={() => retargetReview({ scope: 'g:branch' })}>Branch</button>
          </div>
          <span class="rv-totals" data-testid="rv-totals">
            {totals().files} file{totals().files === 1 ? '' : 's'}
            <Show when={totals().known}> <span class="add">+{totals().add.toLocaleString('en-US')}</span> <span class="del">−{totals().del.toLocaleString('en-US')}</span></Show>
            <span class="rv-dim" data-testid="rv-viewed-count"> · {totals().viewed} of {totals().files} viewed</span>
          </span>
          <span class="rv-spacer" />
          <Show when={narrow() || !listOpen()}>
            <button type="button" class="rv-btn" data-testid="rv-list-btn" aria-expanded={dropdown()} onClick={() => (narrow() ? setDropdown(!dropdown()) : setListOpen(true))} title="Files (t)">Files</button>
          </Show>
          <Show when={wide()}>
            <div class="rv-seg" role="group" aria-label="Diff view">
              <button type="button" class="rv-seg-btn" aria-pressed={mode() === 'unified'} data-testid="rv-unified" onClick={() => { if (diffView() !== 'unified') keepPlace(toggleDiffView) }}>Unified</button>
              <button type="button" class="rv-seg-btn" aria-pressed={mode() === 'split'} data-testid="rv-split" onClick={() => { if (diffView() !== 'split') keepPlace(toggleDiffView) }}>Split</button>
            </div>
          </Show>
          <Show when={base()}>
            <span class="rv-dim rv-ago" data-testid="rv-ago">{ago()}</span>
            <button type="button" class="rv-btn" data-testid="rv-refresh" disabled={refreshing()} title="Refresh (r)" onClick={() => void refresh()}>{refreshing() ? 'Refreshing…' : 'Refresh'}</button>
          </Show>
        </div>
        <Show when={base() && list().base}>{b => <div class="rv-base rv-dim" data-testid="rv-base">Compared with {b().label}</div>}</Show>
        <Show when={dropdown() && narrow()}>
          <div class="rv-dropdown" data-testid="rv-dropdown" onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setDropdown(false) } }}>{listEl()}</div>
        </Show>
      </div>
      <div class="rv-body" classList={{ 'with-list': showList() }}>
        <Show when={showList()}><div class="rv-side">{listEl()}</div></Show>
        <div ref={col} class="rv-col" data-testid="rv-col">
          <Switch>
            <Match when={list().state === 'unavailable' || (list().state === 'error' && !files().length)}>
              <div class="rv-empty" data-testid="rv-unavailable" role="status">
                {list().notServed ? 'The review is not available through this app version.' : list().message || 'The changes could not be loaded.'}
                {' '}<button type="button" class="rv-btn" data-testid="rv-retry" onClick={() => void refresh()}>Retry</button>
              </div>
            </Match>
            <Match when={list().state === 'loading' && !files().length}><div class="rv-empty rv-dim" data-testid="rv-list-loading">Loading…</div></Match>
            <Match when={!files().length && !parts().length}><div class="rv-empty rv-dim" data-testid="rv-no-changes">No changes in {scopeLabel().toLowerCase()}.</div></Match>
          </Switch>
          <Show when={list().state === 'error' && files().length}>
            <div class="rv-note rv-err" data-testid="rv-refresh-failed">{list().message} <button type="button" class="rv-btn" onClick={() => void refresh()}>Retry</button></div>
          </Show>
          <Show when={parts().length}>
            <h3 class="rv-part-head" data-testid="rv-claude-head">Claude<span class="rv-dim"> · {files().length ? `${files().length} file${files().length === 1 ? '' : 's'}` : 'no files changed'}</span></h3>
          </Show>
          <div class="rv-files">
            <Show when={model()} keyed>{m => (
              <For each={paths()}>{(path, i) => (
                <FileDiff scope={m} scopeKey={m.key} file={fileOf(path)} index={i()} mode={mode()} shown={shown(path)} absolute={absolute(path)}
                  scroller={() => box} onShowInConversation={(n, c) => void showInConversation(p.session, n, c)}
                  onOpenTurn={(n, path) => retargetReview({ scope: `t:${n}`, path })} onRendered={restore} />
              )}</For>
            )}</Show>
          </div>
          <For each={parts()}>{part => (
            <AgentPartView session={p.session} part={part} mode={mode()} shown={shown} absolute={absolute} scroller={() => box} onRendered={restore} />
          )}</For>
        </div>
      </div>
      <div class="sr-only" role="status" aria-live="polite" data-testid="rv-live">{announce()}</div>
    </div>
  )
}

/** One agent's part of a turn's review (subagent-view U16): a heading (`Explore: find usages · 2 files +14 −3`), then its files. */
export function AgentPartView(p: {
  session: Session; part: AgentPart; mode: 'unified' | 'split'; shown(path: string): string; absolute(path: string): string
  scroller(): HTMLElement | undefined; onRendered(): void
}) {
  const sum = () => p.session.agents.state.agents[p.part.id]
  const list = () => p.part.model.list()
  const files = () => list().files
  const paths = createMemo(() => files().map(f => f.path), undefined, { equals: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]) })
  const fileOf = (path: string) => files().find(f => f.path === path) ?? { path }
  const totals = createMemo(() => {
    let add = 0, del = 0
    for (const f of files()) { const st = p.part.model.file(f.path); add += st?.state === 'ready' ? st.data.add : Math.max(0, f.add ?? 0); del += st?.state === 'ready' ? st.data.del : f.del ?? 0 }
    return { add, del }
  })
  return (
    <section class="rv-agent-part" data-testid="rv-agent-part" data-agent-part={p.part.id} aria-label={`Changes by ${partTitle(sum())}`}>
      <h3 class="rv-part-head" data-testid="rv-agent-head">
        <span class="rv-part-mark" aria-hidden="true">⚇</span> {partTitle(sum())}
        <span class="rv-dim"> · {files().length} file{files().length === 1 ? '' : 's'}</span>
        <Show when={files().length}> <span class="add">+{totals().add.toLocaleString('en-US')}</span> <span class="del">−{totals().del.toLocaleString('en-US')}</span></Show>
        <button type="button" class="rv-btn rv-part-show" data-testid="rv-agent-show" disabled={sum()?.turn === undefined}
          title={sum()?.turn === undefined ? 'not placed yet' : undefined} aria-label={`Show ${partTitle(sum())} in the conversation`}
          onClick={() => void revealAgentFromReview(p.session, p.part.id)}>Show in conversation</button>
      </h3>
      <Switch>
        <Match when={list().state === 'unavailable' || (list().state === 'error' && !files().length)}>
          <div class="rv-note rv-dim" data-testid="rv-agent-unavailable">{list().notServed ? 'This agent\'s changes are not available through this app version.' : list().message || 'The agent\'s changes could not be loaded.'}
            {' '}<button type="button" class="rv-btn" onClick={() => void p.part.model.refresh()}>Retry</button></div>
        </Match>
        <Match when={list().state === 'loading' && !files().length}><div class="rv-note rv-dim">Loading…</div></Match>
      </Switch>
      <For each={paths()}>{(path, i) => (
        <FileDiff scope={p.part.model} scopeKey={p.part.model.key} file={fileOf(path)} index={i()} mode={p.mode} shown={p.shown(path)} absolute={p.absolute(path)}
          scroller={() => p.scroller()!} onShowInConversation={(_n, c) => void revealAgentCall(p.session, p.part.id, c)}
          onOpenTurn={() => {}} onRendered={p.onRendered} />
      )}</For>
    </section>
  )
}
