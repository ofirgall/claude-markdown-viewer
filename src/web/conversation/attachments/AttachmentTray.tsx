// The chip row of the composer (prompt-attachments UI U15, "Look"): the tray is a list of chips, one row that scrolls
// sideways, with roving focus (Tab enters at one chip, ←/→ move, Delete/Backspace removes and focus goes to a neighbour,
// or to the field when none is left). Every control keeps the composer's mousedown rule (no blur of the field).
import { For, Show, createMemo, createSignal } from 'solid-js'
import { useTransport } from '../data/transport'
import { FileKindIcon, RetryIcon, XIcon } from '../icons'
import { accessibleName, fileSize, kindLabel, splitName } from './names'
import { openAttachment, type ViewerItem } from './Viewer'
import { chips, notes, percent, remove, retry, stateText, type Chip } from './state'
import './composer.css'

const keep = (e: MouseEvent) => e.preventDefault()

/** A still or turning ring over an image chip (uploading: the share sent; preparing: indeterminate). */
function Ring(p: { c: Chip }) {
  const R = 14, C = 2 * Math.PI * R
  return (
    <span class="atc-ring" classList={{ spin: p.c.state === 'preparing' }} aria-hidden="true">
      <svg viewBox="0 0 36 36" width="36" height="36">
        <circle cx="18" cy="18" r={R} class="atc-ring-track" />
        <circle cx="18" cy="18" r={R} class="atc-ring-arc" stroke-dasharray={String(C)}
          stroke-dashoffset={String(p.c.state === 'preparing' ? C * 0.7 : C * (1 - percent(p.c) / 100))} />
      </svg>
      <Show when={p.c.state === 'uploading'}><span class="atc-pct">{percent(p.c)}%</span></Show>
    </span>
  )
}

export function AttachmentTray(p: { onEmpty: () => void }) {
  const transport = useTransport()
  const [cur, setCur] = createSignal(0)
  let el!: HTMLDivElement
  const at = createMemo(() => Math.max(0, Math.min(cur(), chips().length - 1)))
  const openers = () => [...el.querySelectorAll<HTMLButtonElement>('.atc-open')]
  const focusAt = (i: number) => {
    const list = openers()
    if (!list.length) { p.onEmpty(); return }
    const j = Math.max(0, Math.min(i, list.length - 1))
    setCur(j)
    list[j]!.focus()
  }
  const removeAt = (i: number) => {
    const c = chips()[i]
    if (!c) return
    const hadFocus = el.contains(document.activeElement)
    remove(c.key)
    if (!hadFocus) return
    // the next chip, else the previous one, else the field
    queueMicrotask(() => { if (chips().length) focusAt(i < chips().length ? i : chips().length - 1); else p.onEmpty() })
  }
  const indexOf = (t: EventTarget | null) => {
    const item = (t as HTMLElement | null)?.closest?.('[role=listitem]')
    return item ? [...el.querySelectorAll('[role=listitem]')].indexOf(item) : -1
  }
  const onKey = (e: KeyboardEvent) => {
    const i = indexOf(e.target)
    if (i < 0) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); focusAt(i + (e.key === 'ArrowRight' ? 1 : -1)) }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); focusAt(e.key === 'Home' ? 0 : chips().length - 1) }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); removeAt(i) }
  }
  const items = (): ViewerItem[] => chips().filter(c => c.state === 'ready' && c.att && c.kind === 'image').map(c => ({ ...c.att! }))
  const open = (c: Chip, opener: HTMLElement) => {
    if (c.state !== 'ready' || !c.att) return
    const list = items()
    const item = list.find(x => x.id === c.att!.id) ?? { ...c.att }
    void openAttachment({ item, items: c.kind === 'image' ? list : undefined, opener, transport }).catch(() => {})
  }
  return (
    <div ref={el} class="composer-tray" role="list" aria-label="Attachments" data-testid="attach-tray" onKeyDown={onKey}>
      <For each={chips()}>
        {(c, i) => {
          const name = () => splitName(c.name)
          const tab = () => (i() === at() ? 0 : -1)
          const busy = () => c.state === 'preparing' || c.state === 'uploading'
          return (
            <div role="listitem" class="atc-chip" classList={{ thumb: !!c.thumb, file: !c.thumb, [`st-${c.state}`]: true }} data-testid="attach-chip" data-state={c.state} data-name={c.name}>
              <button type="button" class="atc-open" tabindex={tab()} data-testid="attach-open"
                aria-label={`${accessibleName(c)}, ${stateText(c)}`} title={c.reason ? `${c.name} — ${c.reason}` : c.name}
                onMouseDown={keep} onFocus={() => setCur(i())} onClick={e => open(c, e.currentTarget)}>
                <Show when={c.thumb} fallback={
                  <span class="atc-file">
                    <FileKindIcon kind={c.kind} />
                    <span class="atc-meta">
                      <span class="atc-name"><span class="atc-head">{name().head}</span><span class="atc-tail">{name().tail}</span></span>
                      <span class="atc-sub">{kindLabel(c)} · {fileSize(c.size)}</span>
                    </span>
                    <Show when={busy()}><span class="atc-bar" classList={{ spin: c.state === 'preparing' }}><span style={{ width: `${c.state === 'uploading' ? percent(c) : 30}%` }} /></span></Show>
                  </span>
                }>
                  <img class="atc-img" src={c.thumb} alt="" draggable={false} />
                  <Show when={busy()}><Ring c={c} /></Show>
                </Show>
              </button>
              <Show when={c.state === 'failed' && c.retryable}>
                <button type="button" class="atc-retry" tabindex={tab()} data-testid="attach-retry" aria-label={`Retry ${c.name}`} title="Retry"
                  onMouseDown={keep} onClick={() => retry(c.key)}><RetryIcon size={c.thumb ? 18 : 14} /></button>
              </Show>
              <button type="button" class="atc-x" tabindex={tab()} data-testid="attach-remove" aria-label={`Remove ${c.name}`} title="Remove"
                onMouseDown={keep} onClick={() => removeAt(i())}><XIcon /></button>
            </div>
          )
        }}
      </For>
    </div>
  )
}

/** The reasons under the tray: a failed chip's (a 56 px tile cannot hold a sentence) and the page's refusals. */
export function AttachNotes() {
  const failed = () => chips().filter(c => c.state === 'failed')
  return (
    <>
      <For each={failed()}>{c => <div class="composer-note err atc-note" data-testid="attach-error">{c.name} — {c.reason}</div>}</For>
      <For each={notes()}>{n => <div class="composer-note err atc-note" role="status" data-testid="attach-refused">{n}</div>}</For>
    </>
  )
}
