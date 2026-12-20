// The review on the phone (change-review U3, U11, spec "Review on the phone"): two screens under the header, the scope's
// file list and one file at a time. The one-file screen has its bar (back to the list, the path, a `⋯` menu), the diff
// (unified, lines wrapped unless the reader turns that off) and a pager bar at the bottom; a sideways swipe steps between
// files. The composer is hidden while the review shows; an ask's banner stays over it. The scopes, their data and live
// updates are the desktop review's (scopes.ts, live.ts); only the layout differs.
import { For, Match, Show, Switch, createEffect, createMemo, createSignal, on, onCleanup, onMount, untrack } from 'solid-js'
import type { Session } from '../../data/session'
import { changesFor } from '../../data/changes'
import { useTransport } from '../../data/transport'
import { formOpen } from '../../asks/state'
import { relPath } from '../../files'
import { appRoot } from '../../ui'
import { FileContent, StatusLetter, fileMarkers, fileView, hasViewSwitch } from '../FileDiff'
import { FileList } from '../FileList'
import { showInConversation } from '../goto'
import { installLive } from '../live'
import { STATUS_WORD, listChanges } from '../model'
import { createScope, type ListFile, type ScopeModel } from '../scopes'
import {
  closeReview, fileKey, fileUi, gitBase, installReviewHistory, isViewed, retargetReview, reviewOpen, scopeUi, setFileUi,
  setViewedMark, setWrapLines, turnOf, wrapLines, type ScopeKey,
} from '../state'
import { installReviewSwipe } from './swipe'
import { partTitle, reviewTotals, totalSets, useAgentParts } from '../agents'
import { revealAgentCall, revealAgentFromReview } from '../../agents/reveal'
import { waitFor } from '../../viewport'

const ANCHOR_MS = 1500
const fmt = (n: number) => n.toLocaleString('en-US')

interface Anchor { old?: string; new?: string; offset: number }

export function ReviewPhone(p: { session: Session }) {
  const client = changesFor(useTransport())
  let listBox!: HTMLDivElement
  let fileBox: HTMLDivElement | undefined
  let heading: HTMLHeadingElement | undefined
  const [model, setModel] = createSignal<ScopeModel | null>(null)
  const [open, setOpenPath] = createSignal<string | null>(null)
  /** the open file is one of this agent's (its part of a turn's review, subagent-view U16), or Claude's (null) */
  const [openPart, setOpenPart] = createSignal<string | null>(null)
  const [menu, setMenu] = createSignal(false)
  const [slide, setSlide] = createSignal<'next' | 'prev' | null>(null)
  const [announce, setAnnounce] = createSignal('')
  const [copied, setCopied] = createSignal(false)

  const target = reviewOpen
  const scope = (): ScopeKey | null => target()?.scope ?? null
  const ws = () => p.session.state.index?.meta?.workspace
  const list = () => model()?.list() ?? { state: 'loading' as const, files: [] }
  const files = () => list().files
  const base = () => { const s = scope(); return s ? gitBase(s) : null }
  const shown = (path: string) => (base() ? path : relPath(ws(), path))
  const absolute = (path: string) => (base() ? `${list().root ?? ''}/${path}` : path)
  const changedTurns = createMemo(() => [...new Set((p.session.state.index?.files ?? []).flatMap(f => f.turns))].sort((a, b) => a - b))
  // the file screen's model: Claude's scope, or the open agent part's
  const fm = (): ScopeModel | null => { const a = openPart(); return a ? parts().find(x => x.id === a)?.model ?? null : model() }
  const fkey = (): ScopeKey => fm()?.key ?? scope()!
  const ffiles = () => fm()?.list().files ?? []
  const index = () => ffiles().findIndex(f => f.path === open())
  const fileOf = (path: string) => ffiles().find(f => f.path === path) ?? { path }

  // ---- the open file keeps its top row on screen across live updates (U9), as the desktop review does
  let anchor: Anchor | null = null
  let anchorUntil = 0
  function takeAnchor(): Anchor | null {
    if (!fileBox) return null
    const y = fileBox.getBoundingClientRect().top, end = y + fileBox.clientHeight
    // the old side's line numbers do not move when Claude edits above the reader (the old side is the file before the turn,
    // or the base): the first row on screen that has one; an added row's new number only when the screen shows none
    let added: Anchor | null = null
    for (const tr of fileBox.querySelectorAll<HTMLElement>('tr.dl')) {
      const r = tr.getBoundingClientRect()
      if (r.top < y - 1) continue
      if (r.top > end) break
      if (tr.dataset.old !== undefined) return { old: tr.dataset.old, offset: r.top - y }
      if (!added && tr.dataset.new !== undefined) added = { new: tr.dataset.new, offset: r.top - y }
    }
    return added
  }
  function restore(): void {
    if (!anchor || performance.now() > anchorUntil || !fileBox) { anchor = null; return }
    const sel = anchor.old !== undefined ? `tr.dl[data-old="${anchor.old}"]` : `tr.dl[data-new="${anchor.new}"]`
    const el = fileBox.querySelector<HTMLElement>(sel)
    if (!el) return
    const d = el.getBoundingClientRect().top - fileBox.getBoundingClientRect().top - anchor.offset
    if (Math.abs(d) >= 1) fileBox.scrollTop += d
  }
  const keepPlace = () => {
    if (!anchor || performance.now() > anchorUntil) anchor = takeAnchor()
    anchorUntil = performance.now() + ANCHOR_MS
    queueMicrotask(restore)
    requestAnimationFrame(restore)
  }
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
    if (path === untrack(open)) keepPlace()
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
  onCleanup(() => clearTimeout(announceTimer))

  // ---- the scope's model; the file or the list it was left on comes back with it
  createEffect(on(scope, s => {
    untrack(model)?.dispose()
    setMenu(false)
    if (!s) { setModel(null); setOpenPath(null); return }
    const m = createScope(s, { session: p.session, client, onChange })
    setModel(m)
    void m.refresh()
    const stopLive = installLive(m, p.session)
    onCleanup(() => { stopLive(); m.dispose() })
    const t = untrack(target)
    const ui = scopeUi(s)
    const path = t?.agent ? null : t?.path ?? ui.open ?? null
    setSlide(null)
    setOpenPart(null)
    setOpenPath(path)
    if (t?.agent) showPart(t.agent)
    else if (!path) requestAnimationFrame(() => { listBox.scrollTop = ui.scroll })
  }))
  const parts = useAgentParts(p.session, scope, client, onChange)
  /** An agent's `Changes`: the list, with the agent's part at its top. */
  function showPart(agent: string): void {
    setOpenPath(null)
    setOpenPart(null)
    void waitFor(() => listBox.querySelector<HTMLElement>(`[data-agent-part="${CSS.escape(agent)}"]`), 8000).then(el => {
      if (el) listBox.scrollTop += el.getBoundingClientRect().top - listBox.getBoundingClientRect().top
    })
  }
  createEffect(on(() => target()?.agent, (a, was) => { if (a && a !== was && was !== undefined) showPart(a) }, { defer: true }))
  // an entry point naming another file on the same scope
  createEffect(on(() => target()?.path, (path, was) => { if (path && was !== undefined && path !== was && !target()?.agent) showFile(path) }, { defer: true }))
  // the open file is fetched (session and git scopes fetch per file) and remembered for reopening
  createEffect(on([open, fm], ([path, m]) => {
    const s = untrack(scope)
    if (s && !untrack(openPart)) scopeUi(s).open = path ?? undefined
    if (!path || !m) return
    m.want(path)
    onCleanup(() => m.unwant(path))
  }))

  createEffect(on(() => !!target(), on => {
    appRoot().classList.toggle('review-open', on)
    if (on) queueMicrotask(() => heading?.focus({ preventScroll: true }))
  }))
  onCleanup(() => appRoot().classList.remove('review-open'))
  onMount(() => onCleanup(installReviewHistory()))

  // Esc (a keyboard on a tablet): the menu, then the file, then the review
  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!target() || e.key !== 'Escape' || formOpen()) return
      e.preventDefault()
      if (menu()) setMenu(false)
      else if (open()) toList()
      else closeReview()
    }
    addEventListener('keydown', onKey)
    onCleanup(() => removeEventListener('keydown', onKey))
  })

  function showFile(path: string, dir: 'next' | 'prev' | null = null, part: string | null = untrack(openPart)): void {
    const s = scope()
    if (s && !open()) scopeUi(s).scroll = listBox.scrollTop
    anchor = null
    setMenu(false)
    setSlide(dir)
    setOpenPart(part)
    setOpenPath(path)
    queueMicrotask(() => { if (fileBox) fileBox.scrollTop = 0; heading?.focus({ preventScroll: true }) })
  }
  function toList(): void {
    const s = scope()
    const was = open()
    setMenu(false)
    setOpenPath(null)
    requestAnimationFrame(() => {
      if (s) listBox.scrollTop = scopeUi(s).scroll
      const li = was ? listBox.querySelector<HTMLElement>(`.rv-li[data-path="${CSS.escape(was)}"]`) : null
      ;(li ?? heading)?.focus({ preventScroll: true })
    })
  }
  const step = (dir: 1 | -1) => { const f = ffiles()[index() + dir]; if (f) showFile(f.path, dir > 0 ? 'next' : 'prev') }
  /** ▲ ▼: the previous or next hunk of the file, put at the top of the screen */
  function hunk(dir: 1 | -1): void {
    if (!fileBox) return
    const y = fileBox.getBoundingClientRect().top
    const hs = [...fileBox.querySelectorAll<HTMLElement>('.diff-hunk-head')]
    const pos = (h: HTMLElement) => h.getBoundingClientRect().top - y
    const h = dir > 0 ? hs.find(x => pos(x) > 2) : [...hs].reverse().find(x => pos(x) < -2)
    anchor = null
    if (h) fileBox.scrollTop += pos(h)
    else if (dir < 0) fileBox.scrollTop = 0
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
    return `t:${changedTurns().at(-1) ?? 1}`
  }
  const scopeLabel = () => {
    const s = scope()
    if (!s) return ''
    const n = turnOf(s)
    return n !== null ? `Turn ${n}` : s === 's' ? 'Session' : s === 'g:head' ? 'Working tree' : 'Branch'
  }
  // Claude's files and the agents' parts together (live check bug 7)
  const totals = createMemo(() => reviewTotals(totalSets(model(), scope(), files(), parts())))
  const viewedOf = (path: string) => { const st = model()?.file(path); return st?.state === 'ready' && isViewed(fileKey(scope()!, path), st.data.sig) }

  // ---- the one-file screen
  const fileState = () => { const m = fm(), path = open(); return m && path ? m.file(path) : undefined }
  const data = () => { const st = fileState(); return st?.state === 'ready' ? st.data : undefined }
  const fk = () => fileKey(fkey(), open()!)
  const view = () => fileView(data(), fkey(), fileUi(fk()).view)
  const viewedOpen = (path: string) => { const st = fm()?.file(path); return st?.state === 'ready' && isViewed(fileKey(fkey(), path), st.data.sig) }
  const copyPath = async () => {
    const path = open()
    if (!path) return
    try { await navigator.clipboard.writeText(shown(path)) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  const toggleViewed = () => {
    const d = data()
    if (!d) return
    if (isViewed(fk(), d.sig)) setViewedMark(fk(), null)
    else setViewedMark(fk(), d.sig)
    setMenu(false)
  }
  const label = () => {
    const path = open()
    if (!path) return ''
    const d = data(), f = fileOf(path)
    const st = d?.status ?? f.status, a = d?.add ?? f.add, del = d?.del ?? f.del
    return `${shown(path)}, ${st ? STATUS_WORD[st] : 'changed'}${a !== undefined && a >= 0 ? `, ${a} added, ${del ?? 0} removed` : ''}`
  }

  const bindFile = (el: HTMLDivElement) => {
    fileBox = el
    const stop = installReviewSwipe(el, { next: () => step(1), prev: () => step(-1) })
    onCleanup(() => { stop(); if (fileBox === el) fileBox = undefined })
  }

  return (
    <div class="review-view review-phone" classList={{ wrap: wrapLines() }} hidden={!target()} data-testid="review-view" role="region" aria-label="Review of changes">
      {/* screen 1: the list (kept mounted, so its place is easy to give back) */}
      <div class="rvp-screen" hidden={!!open()} data-testid="rvp-list-screen">
        <div class="rvp-bar" data-testid="rv-bar">
          <div class="rvp-row">
            <button type="button" class="rvp-back" data-testid="review-back" onClick={closeReview}>← Conversation</button>
            <Show when={!open()}><h2 ref={heading} class="rv-title" tabindex="-1" data-testid="rv-title">Changes: {scopeLabel()}</h2></Show>
          </div>
          <div class="rv-seg rvp-scopes" role="group" aria-label="Scope" data-testid="rvp-scopes">
            <button type="button" class="rv-seg-btn" aria-pressed={turnOf(scope() ?? 's') !== null} data-testid="rv-scope-turn" onClick={() => retargetReview({ scope: turnScopeKey() })}>Turn {turnOf(turnScopeKey())}</button>
            <Show when={turnOf(scope() ?? 's') !== null}>
              <button type="button" class="rv-seg-btn rvp-step" data-testid="rv-turn-prev" aria-label="Previous turn that changed files" disabled={!changedTurns().some(t => t < turnOf(scope()!)!)} onClick={() => stepTurn(-1)}>‹</button>
              <button type="button" class="rv-seg-btn rvp-step" data-testid="rv-turn-next" aria-label="Next turn that changed files" disabled={!changedTurns().some(t => t > turnOf(scope()!)!)} onClick={() => stepTurn(1)}>›</button>
            </Show>
            <button type="button" class="rv-seg-btn" aria-pressed={scope() === 's'} data-testid="rv-scope-session" onClick={() => retargetReview({ scope: 's' })}>Session</button>
            <button type="button" class="rv-seg-btn" aria-pressed={scope() === 'g:head'} data-testid="rv-scope-head" onClick={() => retargetReview({ scope: 'g:head' })}>Working tree</button>
            <button type="button" class="rv-seg-btn" aria-pressed={scope() === 'g:branch'} data-testid="rv-scope-branch" onClick={() => retargetReview({ scope: 'g:branch' })}>Branch</button>
          </div>
          <div class="rvp-totals" data-testid="rv-totals">
            {totals().files} file{totals().files === 1 ? '' : 's'}
            <Show when={totals().known}> <span class="add">+{fmt(totals().add)}</span> <span class="del">−{fmt(totals().del)}</span></Show>
            <span class="rv-dim" data-testid="rv-viewed-count"> · {totals().viewed} of {totals().files} viewed</span>
          </div>
          <Show when={base() && list().base}>{b => <div class="rv-base rv-dim" data-testid="rv-base">Compared with {b().label}</div>}</Show>
        </div>
        <div ref={listBox} class="rvp-scroll" data-testid="rvp-list" onScroll={() => { const s = scope(); if (s && !open()) scopeUi(s).scroll = listBox.scrollTop }}>
          <Switch>
            <Match when={list().state === 'unavailable' || (list().state === 'error' && !files().length)}>
              <div class="rv-empty" data-testid="rv-unavailable" role="status">
                {list().notServed ? 'The review is not available through this app version.' : list().message || 'The changes could not be loaded.'}
                {' '}<button type="button" class="rv-btn" data-testid="rv-retry" onClick={() => void model()?.refresh()}>Retry</button>
              </div>
            </Match>
            <Match when={list().state === 'loading' && !files().length}><div class="rv-empty rv-dim" data-testid="rv-list-loading">Loading…</div></Match>
            <Match when={!files().length && !parts().length}><div class="rv-empty rv-dim" data-testid="rv-no-changes">No changes in {scopeLabel().toLowerCase()}.</div></Match>
          </Switch>
          <Show when={parts().length}>
            <h3 class="rv-part-head" data-testid="rv-claude-head">Claude<span class="rv-dim"> · {files().length ? `${files().length} file${files().length === 1 ? '' : 's'}` : 'no files changed'}</span></h3>
          </Show>
          <FileList files={files()} current={openPart() ? undefined : open() ?? undefined} shown={shown} onPick={path => showFile(path, null, null)} total={list().total} truncated={!!list().truncated} viewed={viewedOf} />
          <For each={parts()}>{part => {
            const pf = () => part.model.list().files
            const pv = (path: string) => { const st = part.model.file(path); return st?.state === 'ready' && isViewed(fileKey(part.model.key, path), st.data.sig) }
            return (
              <section class="rv-agent-part" data-testid="rv-agent-part" data-agent-part={part.id}>
                <h3 class="rv-part-head" data-testid="rv-agent-head"><span class="rv-part-mark" aria-hidden="true">⚇</span> {partTitle(p.session.agents.state.agents[part.id])}<span class="rv-dim"> · {pf().length} file{pf().length === 1 ? '' : 's'}</span>
                  <button type="button" class="rv-btn rv-part-show" data-testid="rv-agent-show" disabled={p.session.agents.state.agents[part.id]?.turn === undefined}
                    aria-label={`Show ${partTitle(p.session.agents.state.agents[part.id])} in the conversation`}
                    onClick={() => void revealAgentFromReview(p.session, part.id)}>Show in conversation</button></h3>
                <Show when={part.model.list().state === 'unavailable' || part.model.list().state === 'error'}>
                  <div class="rv-note rv-dim" data-testid="rv-agent-unavailable">{part.model.list().notServed ? 'This agent\'s changes are not available through this app version.' : 'The agent\'s changes could not be loaded.'}</div>
                </Show>
                <FileList files={pf()} current={openPart() === part.id ? open() ?? undefined : undefined} shown={shown} onPick={path => showFile(path, null, part.id)} viewed={pv} />
              </section>
            )
          }}</For>
        </div>
      </div>

      {/* screen 2: one file */}
      <Show when={fm() && open()}>
        <div class="rvp-screen" data-testid="rvp-file-screen">
          <div class="rvp-bar">
            <div class="rvp-row">
              <button type="button" class="rvp-back" data-testid="rvp-back-list" aria-label="Back to the files" onClick={toList}>← Files</button>
              <h2 ref={heading} class="rvp-path" tabindex="-1" data-testid="rvp-path" title={absolute(open()!)}>{shown(open()!)}</h2>
              <button type="button" class="rvp-more" data-testid="rvp-menu-btn" aria-label="File actions" aria-haspopup="menu" aria-expanded={menu()} onClick={() => setMenu(!menu())}>⋯</button>
            </div>
            <Show when={menu()}>
              <div class="rvp-menu" role="menu" data-testid="rvp-menu" onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setMenu(false) } }}>
                <button type="button" role="menuitem" data-testid="rvp-copy-path" onClick={() => void copyPath()}>{copied() ? 'Copied' : 'Copy path'}</button>
                <button type="button" role="menuitemcheckbox" aria-checked={wrapLines()} data-testid="rvp-wrap" onClick={() => { setWrapLines(!wrapLines()); setMenu(false) }}>{wrapLines() ? 'Scroll long lines sideways' : 'Wrap long lines'}</button>
                <Show when={hasViewSwitch(data(), fkey())}>
                  <button type="button" role="menuitem" data-testid="rvp-view" onClick={() => { setFileUi(fk(), { view: view() === 'net' ? 'edits' : 'net' }); setMenu(false) }}>
                    {view() === 'net' ? (scope() === 's' ? 'Show each turn’s change' : 'Show the individual edits') : 'Show the net change'}
                  </button>
                </Show>
                <button type="button" role="menuitemcheckbox" aria-checked={viewedOpen(open()!)} data-testid="rvp-viewed" disabled={!data()} onClick={toggleViewed}>{viewedOpen(open()!) ? 'Mark not viewed' : 'Mark viewed'}</button>
              </div>
            </Show>
          </div>
          <div ref={bindFile} class="rvp-scroll rvp-file" data-testid="rvp-file" onTouchStart={() => { anchor = null }}>
            <Show when={open()} keyed>{path => (
              <section class="rvp-fbody" data-slide={untrack(slide) ?? undefined} data-path={path} aria-label={label()} data-testid="rv-file">
                <div class="rvp-fhead">
                  <StatusLetter status={data()?.status ?? fileOf(path).status} />
                  <Show when={(data()?.add ?? fileOf(path).add ?? -1) >= 0}>
                    <span class="rv-counts" data-testid="rv-counts"><span class="add">+{fmt(data()?.add ?? fileOf(path).add ?? 0)}</span> <span class="del">−{fmt(data()?.del ?? fileOf(path).del ?? 0)}</span></span>
                  </Show>
                  <Show when={viewedOpen(path)}><span class="rv-dim" data-testid="rvp-viewed-mark">✓ viewed</span></Show>
                  <For each={fileMarkers(data())}>{m => <span class="rv-marker" tabindex="0" title={m.why} data-testid="rv-marker">{m.text}<span class="sr-only">: {m.why}</span></span>}</For>
                </div>
                <Switch fallback={<div class="rv-note" data-testid="rv-loading">Loading…</div>}>
                  <Match when={fileState()?.state === 'error' && fileState()}>
                    {e => <div class="rv-note rv-err" data-testid="rv-file-error">{(e() as { message: string }).message} <button type="button" class="rv-btn" data-testid="rv-retry-file" onClick={() => fm()?.refreshFiles([path])}>Retry</button></div>}
                  </Match>
                  <Match when={data()}>{d => (
                    <FileContent scope={fm()!} scopeKey={fkey()} file={fileOf(path)} index={index()} mode="unified" shown={shown(path)} absolute={absolute(path)}
                      scroller={() => fileBox} onShowInConversation={(n, c) => { const a = openPart(); void (a ? revealAgentCall(p.session, a, c) : showInConversation(p.session, n, c)) }}
                      onOpenTurn={(n, f) => retargetReview({ scope: `t:${n}`, path: f })} onRendered={restore} data={d()} view={view()} />
                  )}</Match>
                </Switch>
              </section>
            )}</Show>
          </div>
          <div class="rvp-pager" role="group" aria-label="Files and hunks" data-testid="rvp-pager">
            <button type="button" data-testid="rvp-prev" aria-label="Previous file" disabled={index() <= 0} onClick={() => step(-1)}>‹ file</button>
            <span class="rvp-pos" data-testid="rvp-pos" aria-live="polite">{index() + 1} / {ffiles().length}</span>
            <button type="button" data-testid="rvp-next" aria-label="Next file" disabled={index() < 0 || index() >= ffiles().length - 1} onClick={() => step(1)}>file ›</button>
            <span class="rv-spacer" />
            <button type="button" data-testid="rvp-hunk-prev" aria-label="Previous hunk" onClick={() => hunk(-1)}>▲</button>
            <button type="button" data-testid="rvp-hunk-next" aria-label="Next hunk" onClick={() => hunk(1)}>▼</button>
          </div>
        </div>
      </Show>
      <div class="sr-only" role="status" aria-live="polite" data-testid="rv-live">{announce()}</div>
    </div>
  )
}
