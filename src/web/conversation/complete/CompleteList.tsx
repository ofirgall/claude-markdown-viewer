// The autocomplete list (composer-controls U9–U12): a listbox inside `.composer`, its bottom edge at the top of `.composer-field`,
// so it opens upward over the notes and the bottom of the conversation and never changes the bar's height (--composer-h).
// The field keeps the focus (it is the combobox; the highlighted row is its active descendant); rows are chosen by
// pointerdown-safe taps, so the field never blurs and the phone's keyboard stays open.
import { For, Show, createEffect, onCleanup, onMount } from 'solid-js'
import type { PathItem } from '../../../shared/controls-protocol'
import { headerH } from '../viewport'
import { sourceTag } from './commands'
import { marks } from './marks'
import type { Row } from './source'
import { announcement, emptyText, fileQuery, footNote, highlight, listKind, listLabel, listOpen, listPassive, pointAt, rows } from './state'

export const LIST_ID = 'cl-list'
export const optionId = (i: number): string => `cl-opt-${i}`
const ROW = { desktop: 32, phone: 44 }
const SHOW = { desktop: 8, phone: 4.5 }
const MAX_W = 640

/** The matched characters in `var(--accent)` and bold. */
export function Marked(p: { text: string; at: readonly number[] }) {
  const parts = () => {
    const set = new Set(p.at)
    const out: { t: string; m: boolean }[] = []
    for (let i = 0; i < p.text.length; i++) {
      const m = set.has(i)
      const last = out.at(-1)
      if (last && last.m === m) last.t += p.text[i]
      else out.push({ t: p.text[i]!, m })
    }
    return out
  }
  return <For each={parts()}>{s => (s.m ? <b class="cl-mark">{s.t}</b> : <>{s.t}</>)}</For>
}

function FileRow(p: { item: PathItem }) {
  const m = () => marks(p.item.path, fileQuery(), p.item.dir)
  return (
    <>
      <span class="cl-name" data-testid="cl-name"><Marked text={m().name} at={m().nameMarks} /></span>
      <Show when={m().dir}><span class="cl-dir" data-testid="cl-dir"><bdi><Marked text={m().dir} at={m().dirMarks} /></bdi></span></Show>
      <Show when={p.item.edited}><span class="cl-tag cl-edited" data-testid="cl-edited">edited</span></Show>
    </>
  )
}

const rowValue = (r: Row): string => (r.kind === 'command' ? r.c.name : r.kind === 'file' ? r.item.path : r.word)
function rowLabel(r: Row): string {
  if (r.kind === 'word') return r.word
  if (r.kind === 'command') return `/${r.c.name}, ${r.c.description}${sourceTag(r.c) ? `, ${sourceTag(r.c)}` : ''}`
  const { path, dir, edited } = r.item
  return `${path}${dir ? '/' : ''}${dir ? ', folder' : ''}${edited ? ', edited' : ''}`
}

function RowBody(p: { row: Row }) {
  const r = p.row
  if (r.kind === 'word') return <span class="cl-name" data-testid="cl-name"><Marked text={r.word} at={r.marks} /></span>
  if (r.kind === 'file') return <FileRow item={r.item} />
  return (
    <>
      <span class="cl-name" data-testid="cl-name">/{r.c.name}</span>
      <span class="cl-desc" data-testid="cl-desc">{r.c.description}</span>
      <Show when={sourceTag(r.c)}><span class="cl-tag" data-testid="cl-source">{sourceTag(r.c)}</span></Show>
    </>
  )
}

export function CompleteList(p: { composer: HTMLElement; field: () => HTMLElement | undefined; phone: boolean; onChoose: (i: number) => void }) {
  let el!: HTMLDivElement
  const kind = () => (p.phone ? 'phone' : 'desktop') as 'phone' | 'desktop'
  // above the field, as wide as it (up to 640 px on the desktop; the bar's width on the phone), never under the header
  const place = () => {
    const f = p.field()
    if (!el || !f) return
    const c = p.composer.getBoundingClientRect()
    const r = f.getBoundingClientRect()
    el.style.bottom = `${Math.round(c.bottom - r.top + 4)}px`
    if (p.phone) { el.style.left = '6px'; el.style.right = '6px'; el.style.width = 'auto' }
    else { el.style.left = `${Math.round(r.left - c.left)}px`; el.style.width = `${Math.round(Math.min(r.width, MAX_W))}px` }
    const vh = window.visualViewport?.height ?? window.innerHeight
    const room = vh - (c.bottom - r.top) - headerH() - 8 - 4
    const k = kind()
    el.style.maxHeight = `${Math.max(ROW[k], Math.min(ROW[k] * SHOW[k] + 8, room))}px`
  }
  onMount(() => {
    place()
    const ro = new ResizeObserver(place)
    ro.observe(p.composer)
    window.addEventListener('resize', place)
    window.visualViewport?.addEventListener('resize', place)
    onCleanup(() => { ro.disconnect(); window.removeEventListener('resize', place); window.visualViewport?.removeEventListener('resize', place) })
  })
  // the highlighted row stays in view
  createEffect(() => {
    const i = highlight()
    if (!listOpen()) return
    if (i < 0) { rows(); el.scrollTop = 0; return } // a passive list with nothing highlighted starts at its top
    queueMicrotask(() => el?.querySelector<HTMLElement>(`#${optionId(i)}`)?.scrollIntoView({ block: 'nearest' }))
  })
  const keep = (e: Event) => e.preventDefault()
  return (
      <div ref={el} id={LIST_ID} class="cl-list" classList={{ 'cl-files': listKind() === 'file', 'cl-words': listKind() === 'word', 'cl-passive': listPassive() }} role="listbox" data-testid="complete-list"
        aria-label={listLabel()} onPointerDown={keep} onMouseDown={keep}>
        <For each={rows()}>
          {(r, i) => (
            <div id={optionId(i())} role="option" class="cl-row" classList={{ hi: highlight() === i(), dir: r.kind === 'file' && r.item.dir }} aria-selected={highlight() === i() ? 'true' : 'false'}
              data-testid="complete-row" data-value={rowValue(r)} aria-label={rowLabel(r)}
              onPointerDown={keep} onMouseDown={keep} onPointerEnter={() => { if (!listPassive()) pointAt(i()) }} onClick={() => p.onChoose(i())}>
              <RowBody row={r} />
            </div>
          )}
        </For>
        <Show when={!rows().length && emptyText()}>{t => <div class="cl-empty" data-testid="complete-empty">{t()}</div>}</Show>
        <Show when={footNote()}>{t => <div class="cl-foot" data-testid="complete-truncated">{t()}</div>}</Show>
      </div>
  )
}

/** The polite live region: "12 commands", "No files match" (U12). Always in the bar, so a change is announced. */
export function CompleteLive() {
  return <div class="sr-only" aria-live="polite" data-testid="complete-live">{announcement()}</div>
}
