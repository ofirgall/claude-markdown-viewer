// A sent prompt's attachments (prompt-attachments UI U11): images as fixed square tiles, other files as chips, in a
// wrapping row under the prompt's text and outside its four-line collapse. Tiles have a fixed size, so the turn is as
// tall before the image loads as after (the list's stable scroll position needs no dimensions in the model). Bytes
// come through media.ts (the transport), fetched when the turn mounts, which the virtual list limits to nearby turns.
import { For, Match, Show, Switch, createSignal, onCleanup, onMount } from 'solid-js'
import type { Attachment } from '../../../shared/model'
import { useTransport, type Transport } from '../data/transport'
import { FileGlyph, ImageOffGlyph, PdfGlyph } from './glyphs'
import { hidePreview, prunePreview, restPreview, showPreview } from './ImagePreview'
import { getMedia, peekMedia, type Media } from './media'
import { accessibleName, fileSize, kindLabel, splitName } from './names'
import { openAttachment } from './Viewer'
import { isPhone } from '../layout'
import './view.css'

function Tile(p: { a: Attachment; images: () => Attachment[]; marked: number | undefined; transport: Transport }) {
  const [m, setM] = createSignal<Media | 'loading' | 'error'>(peekMedia(p.a.id) ?? 'loading')
  onMount(() => {
    if (m() !== 'loading') return
    getMedia(p.transport, p.a.id).then(setM, () => setM('error'))
  })
  const missing = () => { const v = m(); return typeof v === 'object' && v.state === 'missing' }
  const url = () => { const v = m(); return typeof v === 'object' && v.state === 'ready' ? v.url : '' }
  let el!: HTMLButtonElement
  const open = () => {
    if (missing()) return
    void openAttachment({ item: p.a, items: p.images(), opener: el, transport: p.transport }).catch(() => {})
  }
  // the preview shows what the tile cannot: not where there is no hover, nor for an image that is gone
  const previews = () => !isPhone() && !missing()
  onCleanup(() => queueMicrotask(prunePreview))
  return (
    <button
      ref={el}
      type="button"
      role="listitem"
      class="att-tile"
      classList={{ missing: missing(), loading: m() === 'loading', marked: p.a.mark !== undefined && p.a.mark === p.marked }}
      data-testid={missing() ? 'att-missing' : 'att-tile'}
      data-att-id={p.a.id}
      aria-disabled={missing() || undefined}
      aria-label={missing() ? `${p.a.name}, no longer available` : accessibleName(p.a)}
      // no tooltip where the preview shows: it would lie on top of it (terminal-prompt-images D10)
      title={missing() ? `${p.a.name} is no longer available` : previews() ? undefined : p.a.name}
      onClick={open}
      onPointerEnter={e => { if (previews() && e.pointerType !== 'touch') showPreview(el, p.a, 'pointer') }}
      onPointerMove={() => restPreview(el)}
      onPointerLeave={() => hidePreview(el, 'pointer')}
      onFocus={() => { if (previews()) showPreview(el, p.a, 'focus') }}
      onBlur={() => hidePreview(el, 'focus')}
    >
      <Switch>
        <Match when={missing()}>
          <span class="att-gone"><ImageOffGlyph /><span class="att-gone-name">{p.a.name}</span><span class="att-gone-note">No longer available</span></span>
        </Match>
        <Match when={url()}><img src={url()} alt="" draggable={false} /></Match>
      </Switch>
    </button>
  )
}

function FileChip(p: { a: Attachment; transport: Transport }) {
  const [gone, setGone] = createSignal(false)
  const [busy, setBusy] = createSignal(false)
  let el!: HTMLButtonElement
  const open = () => {
    if (gone() || busy()) return
    setBusy(true)
    openAttachment({ item: p.a, opener: el, transport: p.transport })
      .then(r => { if (r === 'missing') setGone(true) }, () => {})
      .finally(() => setBusy(false))
  }
  const n = () => splitName(p.a.name)
  return (
    <button
      ref={el}
      type="button"
      role="listitem"
      class={`att-file kind-${p.a.kind}`}
      classList={{ missing: gone() }}
      data-testid={gone() ? 'att-missing' : 'att-file'}
      data-att-id={p.a.id}
      aria-disabled={gone() || undefined}
      aria-label={gone() ? `${p.a.name}, no longer available` : `${accessibleName(p.a)}${p.a.kind === 'pdf' ? (isPhone() ? ', opens in the share sheet' : ', opens in a new tab') : ''}`}
      title={gone() ? `${p.a.name} is no longer available` : p.a.name}
      onClick={open}
    >
      <span class="att-file-icon">{p.a.kind === 'pdf' ? <PdfGlyph /> : <FileGlyph />}</span>
      <span class="att-file-text">
        <span class="att-file-name"><span class="att-name-head">{n().head}</span><span class="att-name-tail">{n().tail}</span></span>
        <span class="att-file-meta">{gone() ? 'No longer available' : `${kindLabel(p.a)} · ${fileSize(p.a.size)}`}</span>
      </span>
    </button>
  )
}

/** `marked`: the number whose chip in the text is hovered or focused; its tile is marked (terminal-prompt-images D9). */
export function PromptAttachments(p: { attachments: Attachment[]; marked?: number }) {
  const transport = useTransport()
  const images = () => p.attachments.filter(a => a.kind === 'image')
  return (
    <Show when={p.attachments.length}>
      <div class="prompt-atts" role="list" aria-label="Attachments" data-testid="prompt-attachments">
        <For each={p.attachments}>{a => (
          a.kind === 'image' ? <Tile a={a} images={images} marked={p.marked} transport={transport} /> : <FileChip a={a} transport={transport} />
        )}</For>
      </div>
    </Show>
  )
}
