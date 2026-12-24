// One file of the review (change-review U3, U6, U9, U12, U14): a sticky header (collapse, status, path, counts, markers,
// copy path, viewed, net/edits) and its diff, mounted when the section comes within a screen of the view and unmounted
// beyond three screens with its measured height kept, so a long review keeps a bounded DOM.
import { For, Match, Show, Switch, createEffect, createMemo, createSignal, onCleanup, onMount, untrack, type JSX } from 'solid-js'
import type { DiffStatus, EditEntry } from '../../../shared/model'
import { DiffBody, ROW_STEP, type DiffMode, type GapState } from './DiffBody'
import { rowCount, startCollapsed, STATUS_LETTER, STATUS_WORD } from './model'
import { netWhyText, type FileData, type ListFile, type Part, type ScopeModel } from './scopes'
import { fileKey, fileUi, isViewed, setFileUi, setViewedMark, type ScopeKey } from './state'

export interface FileDiffProps {
  scope: ScopeModel
  scopeKey: ScopeKey
  file: ListFile
  index: number
  mode: DiffMode
  /** the path as shown (relative to the workspace or the repository) */
  shown: string
  /** the absolute path, for the copy button's title */
  absolute: string
  scroller: () => HTMLElement | undefined
  onShowInConversation(n: number, call: string): void
  onOpenTurn(n: number, path: string): void
  onRendered(): void
}

const fmt = (n: number) => n.toLocaleString('en-US')
const counts = (add?: number, del?: number) => (add === undefined || add < 0 ? '' : `+${fmt(add)} −${fmt(del ?? 0)}`)

/** A marker in words that explains itself on hover, focus and (in the title) tap (spec "Markers"). */
function Marker(p: { text: string; why: string; testid?: string }) {
  return (
    <span class="rv-marker" tabindex="0" title={p.why} data-testid={p.testid ?? 'rv-marker'}>
      {p.text}<span class="sr-only">: {p.why}</span>
    </span>
  )
}

export function editMarkers(e: EditEntry | undefined): { text: string; why: string }[] {
  if (!e) return []
  const m: { text: string; why: string }[] = []
  if (!e.located) m.push({ text: 'position in file not known', why: 'Reconstructed from the call’s input: the lines are right, their place in the file is not known.' })
  if (e.note === 'previous-unknown') m.push({ text: 'previous content unknown', why: 'This Write replaced a file whose earlier content was not recorded: its whole content shows as added.' })
  if (e.userModified) m.push({ text: 'modified by the person', why: 'The person changed Claude’s proposed edit before accepting it; this is what was written.' })
  if (e.replaceAll) m.push({ text: 'replace all', why: 'The edit replaced every occurrence of a string.' })
  if (e.cell) m.push({ text: `cell ${e.cell.id ?? ''} ${e.cell.mode}`.replace(/\s+/g, ' '), why: 'A notebook cell edit: line numbers count from the cell’s first line.' })
  return m
}

/** A file's markers: an outside change, and each kind of marker its edits carry, once. */
export function fileMarkers(d: FileData | undefined): { text: string; why: string }[] {
  const out: { text: string; why: string }[] = []
  if (d?.outside) out.push({ text: 'also changed outside Claude’s edits', why: 'The file changed between Claude’s edits (a command, a formatter or the person); the net change includes that.' })
  const seen = new Set<string>()
  for (const e of d?.edits ?? []) for (const m of editMarkers(e.edit)) if (!seen.has(m.text)) { seen.add(m.text); out.push(m) }
  return out
}

/** Which of a file's diffs shows: its net change, or its edits (when there is no net, or the reader chose them). */
export function fileView(d: FileData | undefined, scope: ScopeKey, chosen: 'net' | 'edits' | undefined): 'net' | 'edits' {
  if (!d || !d.edits.length || scope.startsWith('g:')) return 'net'
  if (!d.net) return 'edits'
  return chosen ?? 'net'
}
/** The net/edits switch is offered: a net change and edits to switch to (several, or the session's per-turn changes). */
export const hasViewSwitch = (d: FileData | undefined, scope: ScopeKey): boolean =>
  !!d && !!d.net && d.edits.length > 0 && !scope.startsWith('g:') && (d.edits.length > 1 || scope === 's')

const STATUS_ORDER: DiffStatus[] = ['added', 'modified', 'deleted', 'renamed', 'untracked']
export function StatusLetter(p: { status?: DiffStatus }) {
  const s = () => (p.status && STATUS_ORDER.includes(p.status) ? p.status : undefined)
  return (
    <span class={`rv-status st-${s() ?? 'unknown'}`} title={s() ? STATUS_WORD[s()!] : 'changed'} aria-label={s() ? STATUS_WORD[s()!] : 'changed'} data-testid="rv-status">
      {s() ? STATUS_LETTER[s()!] : '•'}
    </span>
  )
}

export function FileDiff(p: FileDiffProps) {
  let section!: HTMLElement
  const fk = () => fileKey(p.scopeKey, p.file.path)
  const ui = () => fileUi(fk())
  const st = () => p.scope.file(p.file.path)
  const data = () => { const s = st(); return s?.state === 'ready' ? s.data : undefined }
  const sig = () => data()?.sig
  const viewed = () => isViewed(fk(), sig())
  const collapsed = () => ui().collapsed ?? (viewed() || startCollapsed({ path: p.file.path, status: data()?.status ?? p.file.status, add: data()?.add ?? p.file.add ?? 0, del: data()?.del ?? p.file.del ?? 0 }))
  const [near, setNear] = createSignal(false)
  const [kept, setKept] = createSignal<number | null>(null)
  const [copied, setCopied] = createSignal(false)

  // mount within one screen of the view, unmount beyond three (keeping the measured height)
  onMount(() => {
    const root = p.scroller() ?? null
    const io1 = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setNear(true); p.scope.want(p.file.path) } }, { root, rootMargin: '100% 0px' })
    const io3 = new IntersectionObserver(es => {
      for (const e of es) {
        if (e.isIntersecting || !near()) continue
        setKept(section.getBoundingClientRect().height)
        setNear(false)
        p.scope.unwant(p.file.path)
      }
    }, { root, rootMargin: '300% 0px' })
    io1.observe(section)
    io3.observe(section)
    onCleanup(() => { io1.disconnect(); io3.disconnect(); p.scope.unwant(p.file.path) })
  })
  createEffect(() => { if (near()) queueMicrotask(() => setKept(null)) })

  const toggle = () => setFileUi(fk(), { collapsed: !collapsed() })
  const markViewed = (on: boolean) => {
    if (on && sig()) { setViewedMark(fk(), sig()!); setFileUi(fk(), { collapsed: true }) } else { setViewedMark(fk(), null); setFileUi(fk(), { collapsed: false }) }
  }
  const copyPath = async () => {
    try { await navigator.clipboard.writeText(p.shown) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  const view = () => fileView(data(), p.scopeKey, ui().view)
  const multi = () => hasViewSwitch(data(), p.scopeKey)
  const markers = createMemo(() => fileMarkers(data()))
  const add = () => data()?.add ?? p.file.add
  const del = () => data()?.del ?? p.file.del
  const status = () => data()?.status ?? p.file.status
  const label = () => `${p.shown}, ${status() ? STATUS_WORD[status()!] : 'changed'}${add() !== undefined && add()! >= 0 ? `, ${add()} added, ${del() ?? 0} removed` : ''}`
  const estimate = () => {
    const d = data()
    // before the hunks are here: about the changed lines and three lines of context around them, from the list's counts
    if (!d) { const n = Math.max(0, p.file.add ?? 0) + Math.max(0, p.file.del ?? 0); return n ? 24 + Math.min(n + 6, ROW_STEP) * 20 : 64 }
    const rows = rowCount(view() === 'net' ? d.net?.hunks ?? [] : d.edits.flatMap(e => e.hunks))
    return 40 + Math.min(rows, ui().rows ?? ROW_STEP) * 20
  }

  return (
    <section ref={section} class="rv-file" classList={{ collapsed: collapsed(), viewed: viewed() }} data-testid="rv-file" data-path={p.file.path}
      aria-label={label()} style={kept() !== null ? { 'min-height': `${kept()}px` } : undefined}>
      <div class="rv-sentinel" data-path={p.file.path} />
      <div class="rv-fhead" data-testid="rv-fhead">
        <button type="button" class="rv-icon rv-collapse" data-testid="rv-collapse" aria-expanded={!collapsed()}
          aria-label={`${collapsed() ? 'Expand' : 'Collapse'} ${p.shown}`} title={collapsed() ? 'Expand (x)' : 'Collapse (x)'} onClick={toggle}>{collapsed() ? '▸' : '▾'}</button>
        <StatusLetter status={status()} />
        <span class="rv-fpath" title={p.absolute}>
          <Show when={data()?.oldPath ?? p.file.oldPath}>{o => <><span class="rv-old">{o()}</span> → </>}</Show>
          <span data-testid="rv-fpath">{p.shown}</span>
        </span>
        <span class="rv-counts" data-testid="rv-counts">
          <Show when={add() !== undefined && add()! >= 0} fallback={<Show when={p.file.edits}>{e => <span class="rv-dim">{e()} edit{e() === 1 ? '' : 's'}</span>}</Show>}>
            <span class="add">+{fmt(add()!)}</span> <span class="del">−{fmt(del() ?? 0)}</span>
          </Show>
        </span>
        <span class="rv-markers"><For each={markers()}>{m => <Marker text={m.text} why={m.why} />}</For></span>
        <span class="rv-spacer" />
        <button type="button" class="rv-btn" data-testid="rv-copy-path" aria-label={`Copy the path ${p.shown}`} title={p.absolute} onClick={copyPath}>{copied() ? 'Copied' : 'Copy path'}</button>
        <label class="rv-viewed" title="Mark viewed (m)">
          <input type="checkbox" data-testid="rv-viewed" checked={viewed()} disabled={!sig()} onChange={e => markViewed(e.currentTarget.checked)} aria-label={`Viewed ${p.shown}`} />
          <span aria-hidden="true">Viewed</span>
        </label>
        <Show when={multi()}>
          <div class="rv-seg" role="group" aria-label="Net change or individual edits">
            <button type="button" class="rv-seg-btn" aria-pressed={view() === 'net'} data-testid="rv-view-net" onClick={() => setFileUi(fk(), { view: 'net' })}>Net</button>
            <button type="button" class="rv-seg-btn" aria-pressed={view() === 'edits'} data-testid="rv-view-edits" onClick={() => setFileUi(fk(), { view: 'edits' })}>
              {p.scopeKey === 's' ? `${data()!.byTurn?.length ?? 0} turns` : `${data()!.edits.length} edits`}
            </button>
          </div>
        </Show>
      </div>
      <Show when={!collapsed()}>
        <div class="rv-fbody" style={!near() ? { height: `${estimate()}px` } : undefined}>
          <Show when={near()}>
            <Switch fallback={<div class="rv-note" data-testid="rv-loading" style={{ height: `${estimate()}px` }}>Loading…</div>}>
              <Match when={st()?.state === 'error' && st()}>
                {e => (
                  <div class="rv-note rv-err" data-testid="rv-file-error">
                    {(e() as { message: string }).message} <button type="button" class="rv-btn" data-testid="rv-retry-file" onClick={() => p.scope.refreshFiles([p.file.path])}>Retry</button>
                  </div>
                )}
              </Match>
              <Match when={data()}>{d => <FileContent {...p} data={d()} view={view()} />}</Match>
            </Switch>
          </Show>
        </div>
      </Show>
    </section>
  )
}

export function FileContent(p: FileDiffProps & { data: FileData; view: 'net' | 'edits' }) {
  const d = () => p.data
  return (
    <>
      <Show when={p.scopeKey === 's' && d().byTurn?.length}>
        <div class="rv-byturn" role="group" aria-label="By turn" data-testid="rv-byturn">
          <span class="rv-dim">By turn</span>
          <For each={d().byTurn}>{t => (
            <button type="button" class="rv-chip" data-testid="rv-byturn-btn" onClick={() => p.onOpenTurn(t.n, p.file.path)}>
              Turn {t.n} <span class="add">+{t.add}</span> <span class="del">−{t.del}</span>
            </button>
          )}</For>
        </div>
      </Show>
      <Switch>
        <Match when={d().binary}><div class="rv-note" data-testid="rv-binary">Binary file</div></Match>
        <Match when={d().add === -1}><div class="rv-note" data-testid="rv-too-large">New file, too large to show.</div></Match>
        <Match when={d().status === 'renamed' && !d().net?.hunks.length && !d().edits.length}>
          <div class="rv-note" data-testid="rv-renamed">Renamed without changes: {d().oldPath} → {d().path}</div>
        </Match>
        <Match when={p.view === 'net' && d().net}>{n => <PartView {...p} part={n()} />}</Match>
        <Match when={true}>
          <Show when={!d().net && !p.scopeKey.startsWith('g:')}>
            <div class="rv-note" data-testid="rv-net-why">Net change not available: {netWhyText(d().netWhy)}. The edits show in order.</div>
          </Show>
          <For each={d().edits}>{e => (
            <div class="rv-edit" data-testid="rv-edit" data-call={e.edit?.call}>
              <div class="rv-ehead">
                <span class="rv-elabel">{e.label}</span>
                <span class="rv-counts"><span class="add">+{e.add}</span> <span class="del">−{e.del}</span></span>
                <For each={editMarkers(e.edit)}>{m => <Marker text={m.text} why={m.why} />}</For>
                <span class="rv-spacer" />
                <Show when={e.call && e.n !== undefined}>
                  <button type="button" class="rv-btn" data-testid="rv-show-in-conv" onClick={() => p.onShowInConversation(e.n!, e.call!)}>Show in conversation</button>
                </Show>
              </div>
              <PartView {...p} part={e} />
            </div>
          )}</For>
        </Match>
      </Switch>
    </>
  )
}

function PartView(p: FileDiffProps & { data: FileData; part: Part }): JSX.Element {
  const fk = () => fileKey(p.scopeKey, p.file.path)
  const ui = () => fileUi(fk())
  const [busy, setBusy] = createSignal(false)
  const gapsKey = () => p.part.key
  const input = createMemo(() => ({
    hunks: p.part.hunks,
    located: p.part.located,
    path: p.file.path,
    mode: p.mode,
    expandable: !!p.part.expandable,
    status: p.part.status,
    loadFull: () => p.scope.fullContext(p.file.path, p.part.key),
    // revealed context is read once per build: DiffBody updates its own rows when the reader expands a gap
    gaps: untrack(() => (ui().gaps ?? {})[gapsKey()]) as GapState | undefined,
    onGaps: (g: GapState) => setFileUi(fk(), { gaps: { ...(untrack(() => ui().gaps) ?? {}), [gapsKey()]: g } }),
    rows: ui().rows ?? ROW_STEP,
    onMore: () => setFileUi(fk(), { rows: (ui().rows ?? ROW_STEP) + ROW_STEP }),
    sig: `${p.data.sig}#${p.part.key}`,
    scroller: p.scroller,
    onRendered: p.onRendered,
  }), undefined, {
    // a rebuild only when what shows changed (a refreshed list hands new objects with the same content)
    equals: (a, b) => a.hunks === b.hunks && a.located === b.located && a.path === b.path && a.mode === b.mode &&
      a.expandable === b.expandable && a.status === b.status && a.rows === b.rows && a.sig === b.sig,
  })
  const shownLines = () => p.part.hunks.reduce((s, h) => s + h.lines.length, 0)
  return (
    <Switch>
      <Match when={p.part.omitted}>
        <div class="rv-note" data-testid="rv-omitted">
          This {p.part.edit ? 'edit' : 'diff'} was left out of the answer to keep it small (+{p.part.add} −{p.part.del}).{' '}
          <button type="button" class="rv-btn" data-testid="rv-load-omitted" disabled={busy()} onClick={() => { setBusy(true); void p.scope.loadOmitted(p.file.path).finally(() => setBusy(false)) }}>{busy() ? 'Loading…' : 'Load'}</button>
        </div>
      </Match>
      <Match when={true}>
        <Show when={!p.part.located && p.part.hunks.length}><div class="rv-note rv-dim" data-testid="rv-unlocated">Position in file not known: the lines show without line numbers.</div></Show>
        <DiffBody input={input()} />
        <Show when={p.part.truncated}>
          {t => (
            <div class="rv-note" data-testid="rv-truncated">
              Showing {fmt(shownLines())} of {fmt(t().lines)} lines.{' '}
              <Show when={!ui().full} fallback={<span data-testid="rv-beyond-cap">The rest is too large to show.</span>}>
                <button type="button" class="rv-btn" data-testid="rv-show-full" disabled={busy()}
                  onClick={() => { setBusy(true); setFileUi(fk(), { full: true }); void p.scope.showFull(p.file.path).finally(() => setBusy(false)) }}>{busy() ? 'Loading…' : 'Show full'}</button>
              </Show>
            </div>
          )}
        </Show>
      </Match>
    </Switch>
  )
}

export { counts }
