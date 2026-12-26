// Opening an attachment (prompt-attachments UI U14). One viewer layer per mounted conversation (<AttachmentViewer/>,
// mounted by App inside appRoot()); anything opens it through `openAttachment()`: a sent prompt's tiles and chips, and
// the composer's chips (which may pass a local `blob` before the file has an id).
//
//  - image: a dialog over the page (role=dialog, aria-modal, focus trapped, Esc / backdrop / Close close it, ←/→ step
//    through the given images, Download), focus back on the opener and the scroll position kept. `overlayOpen` is set,
//    so the page keymap and the phone's turn swipes stand down.
//  - text: the same dialog holding a <pre> whose content is a text node (never markup), first 256 KiB.
//  - pdf: no in-page renderer; the bytes become a blob URL typed application/pdf (from the kind, never the response)
//    opened in a new tab, where the browser's own sandboxed viewer shows it.
//
// The phone (layout-phone): the same dialog full screen on black with the controls in the safe areas. Images take the
// touch gestures of gestures.ts (pinch, double-tap, pan, a sideways swipe steps, a downward swipe dismisses); the bar
// fades after 2 s of zooming and a tap brings it back. Text is a full-screen sheet. A PDF goes to the system's share
// sheet (`navigator.share({ files })`: Quick Look, Save to Files); where that is not offered, or the tap's permission
// to share ran out while the bytes loaded, a small sheet offers Open (share) and Download.
import { Match, Show, Switch, createEffect, createResource, createSignal, on, onCleanup, onMount, type JSX } from 'solid-js'
import { Portal } from 'solid-js/web'
import type { Attachment } from '../../../shared/model'
import type { Transport } from '../data/transport'
import { isPhone } from '../layout'
import { appRoot, setOverlayOpen } from '../ui'
import { CloseGlyph, DownloadGlyph, NextGlyph, PdfGlyph, PrevGlyph } from './glyphs'
import { closePreview, focusQuietly } from './ImagePreview'
import { getMedia, peekMedia, type Media } from './media'
import { FIT, installGestures, type View as Zoom } from './gestures'
import { fileSize } from './names'

/** What the viewer shows: a stored attachment (`id`), or a composer file not uploaded yet (`blob`). */
export type ViewerItem = Omit<Attachment, 'id'> & { id?: string; blob?: Blob }

export const TEXT_MAX = 256 * 1024

type View =
  | { mode: 'image'; items: ViewerItem[]; index: number }
  | { mode: 'text'; item: ViewerItem }
  /** phone: a PDF the share sheet could not take right away */
  | { mode: 'pdf'; item: ViewerItem; blob: Blob }

const [view, setView] = createSignal<View | null>(null)
let transportRef: Transport | undefined
let opener: HTMLElement | null = null
let openerKey = ''
/** finds the opener again when the page rendered it anew (a chip, by its place) */
let openerAgain: (() => HTMLElement | null) | undefined
let scrollAt = 0

export const viewerOpen = (): boolean => view() !== null

/** The bytes of an item: its own blob, or the stored attachment through media.ts. */
async function load(item: ViewerItem): Promise<Media> {
  if (item.blob) return { state: 'ready', url: '', blob: item.blob }
  if (!item.id || !transportRef) return { state: 'missing' }
  return getMedia(transportRef, item.id)
}

const PDF_URL_LIFE = 60_000

/**
 * Open an attachment the way its kind wants (see the top of this file). `items` are the images to step through (the
 * prompt's or the composer's); `opener` gets the focus back on close. Answers `missing` when the daemon no longer has it
 * (the caller marks it unavailable); rejects on other failures. `back` finds the opener again if it was replaced.
 */
export async function openAttachment(o: { item: ViewerItem; items?: ViewerItem[]; opener?: HTMLElement | null; back?: () => HTMLElement | null; transport: Transport }): Promise<'ok' | 'missing'> {
  transportRef = o.transport
  const { item } = o
  closePreview()
  if (item.kind === 'pdf') return isPhone() ? openPdfPhone(item, o.opener) : openPdf(item)
  if (!view()) {
    opener = o.opener ?? (document.activeElement as HTMLElement | null)
    openerKey = item.id ?? ''
    openerAgain = o.back
    scrollAt = window.scrollY
  }
  if (item.kind === 'text') {
    setView({ mode: 'text', item })
  } else {
    const items = o.items?.length ? o.items : [item]
    // by position first: two images of a prompt may be the same bytes, and so the same id (terminal-prompt-images D7)
    const same = items.indexOf(item)
    const index = same >= 0 ? same : Math.max(0, items.findIndex(i => !!item.id && i.id === item.id))
    setView({ mode: 'image', items, index })
  }
  setOverlayOpen(true)
  return 'ok'
}

async function openPdf(item: ViewerItem): Promise<'ok' | 'missing'> {
  const typed = (b: Blob) => {
    const url = URL.createObjectURL(new Blob([b], { type: 'application/pdf' }))
    setTimeout(() => URL.revokeObjectURL(url), PDF_URL_LIFE)
    return url
  }
  const ready = item.blob ?? (item.id ? (h => (h?.state === 'ready' ? h.blob : undefined))(peekMedia(item.id)) : undefined)
  if (ready) { window.open(typed(ready), '_blank'); return 'ok' }
  // fetching takes a moment: open the tab inside the click (popup blockers), then point it at the PDF
  const w = window.open('', '_blank')
  try {
    const m = await load(item)
    if (m.state === 'missing') { w?.close(); return 'missing' }
    const url = typed(m.blob)
    if (w) w.location.href = url
    else window.open(url, '_blank')
    return 'ok'
  } catch (e) {
    w?.close()
    throw e
  }
}

const pdfFile = (item: ViewerItem, b: Blob) => new File([b], item.name || 'document.pdf', { type: 'application/pdf' })
const canShareFile = (f: File): boolean => {
  const n = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (typeof n.share !== 'function') return false
  try { return n.canShare ? n.canShare({ files: [f] }) : false } catch { return false }
}
/** Hand a PDF to the system: 'shared' (or cancelled by the reader), 'denied' when the share needs a fresh tap, 'none' when not offered. */
export async function sharePdf(item: ViewerItem, b: Blob): Promise<'shared' | 'denied' | 'none'> {
  const f = pdfFile(item, b)
  if (!canShareFile(f)) return 'none'
  try { await navigator.share({ files: [f], title: item.name }); return 'shared' } catch (e) {
    return e instanceof DOMException && e.name === 'AbortError' ? 'shared' : 'denied'
  }
}

/** Phone: the bytes, then the share sheet; when it is not offered (or the tap's permission ran out), the PDF sheet. */
async function openPdfPhone(item: ViewerItem, from?: HTMLElement | null): Promise<'ok' | 'missing'> {
  const cached = item.blob ?? (item.id ? (h => (h?.state === 'ready' ? h.blob : undefined))(peekMedia(item.id)) : undefined)
  let blob = cached
  if (!blob) {
    const m = await load(item)
    if (m.state === 'missing') return 'missing'
    blob = m.blob
  }
  const r = await sharePdf(item, blob)
  if (r === 'shared') return 'ok'
  if (!view()) { opener = from ?? (document.activeElement as HTMLElement | null); openerKey = item.id ?? ''; openerAgain = undefined; scrollAt = window.scrollY }
  setView({ mode: 'pdf', item, blob })
  setOverlayOpen(true)
  return 'ok'
}

export function closeViewer(): void {
  if (!view()) return
  setView(null)
  setOverlayOpen(false)
  if (Math.abs(window.scrollY - scrollAt) > 1) window.scrollTo({ top: scrollAt, behavior: 'instant' })
  let back = opener
  if (!back?.isConnected) back = openerAgain?.() ?? back
  openerAgain = undefined
  if (!back?.isConnected && openerKey) back = appRoot().querySelector<HTMLElement>(`[data-att-id="${openerKey}"]`)
  opener = null
  if (back) focusQuietly(back)
}

function step(d: -1 | 1): void {
  const v = view()
  if (v?.mode !== 'image') return
  const i = v.index + d
  if (i >= 0 && i < v.items.length) setView({ ...v, index: i })
}

/** Can `el` scroll further by `dy` (wheel) itself? Then the wheel is its; otherwise nothing behind the dialog moves. */
const canScroll = (el: Element | null, dy: number): boolean =>
  !!el && (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

const FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** The viewer layer: mount once per conversation, inside the app's root. */
export function AttachmentViewer() {
  let dialog: HTMLDivElement | undefined

  const onKey = (e: KeyboardEvent) => {
    if (!view() || e.isComposing) return
    if (e.key === 'Escape') closeViewer()
    else if (e.key === 'ArrowLeft' && !e.metaKey && !e.ctrlKey && !e.altKey) step(-1)
    else if (e.key === 'ArrowRight' && !e.metaKey && !e.ctrlKey && !e.altKey) step(1)
    else if (e.key === 'Tab' && dialog) {
      // focus stays inside the dialog
      const els = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.offsetParent !== null || el === document.activeElement)
      if (!els.length) { e.preventDefault(); dialog.focus(); return }
      const at = els.indexOf(document.activeElement as HTMLElement)
      const next = e.shiftKey ? (at <= 0 ? els.length - 1 : at - 1) : (at === -1 || at === els.length - 1 ? 0 : at + 1)
      els[next]!.focus()
    } else if (SCROLL_KEYS.has(e.key)) {
      // the page behind stays where it is: scrolling keys belong to the text view only
      const t = e.target as HTMLElement | null
      if (t?.closest('.att-text') || (e.key === ' ' && t?.closest('button, a'))) return
      e.preventDefault()
      return
    } else return
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  // the page is not scroll-locked with overflow (that loses the list's position): wheels over the dialog are eaten
  // unless the text view can scroll by them
  const onWheel = (e: WheelEvent) => {
    if (!canScroll((e.target as HTMLElement | null)?.closest('.att-text') ?? null, e.deltaY)) e.preventDefault()
  }
  createEffect(() => {
    if (!view()) return
    addEventListener('keydown', onKey, true)
    onCleanup(() => removeEventListener('keydown', onKey, true))
  })
  // focus moves into the dialog when it opens (Close is the first stop) and is pulled back if something takes it out
  createEffect(() => {
    if (!view()) return
    queueMicrotask(() => dialog?.querySelector<HTMLElement>('[data-att-close]')?.focus({ preventScroll: true }))
    const keep = (e: FocusEvent) => { if (dialog && e.target instanceof Node && !dialog.contains(e.target)) dialog.focus({ preventScroll: true }) }
    document.addEventListener('focusin', keep)
    onCleanup(() => document.removeEventListener('focusin', keep))
  })
  onCleanup(() => closeViewer())

  const current = (): ViewerItem | undefined => { const v = view(); return v ? (v.mode === 'image' ? v.items[v.index] : v.item) : undefined }
  const [media] = createResource(current, (it): Promise<Media> => {
    const v = view()
    if (v?.mode === 'pdf') return Promise.resolve({ state: 'ready', url: '', blob: v.blob })
    return load(it).catch((): Media => ({ state: 'missing' }))
  })
  // an item's own blob (a composer file) gets a URL that lives while it is shown
  const [localUrl, setLocalUrl] = createSignal('')
  createEffect(() => {
    const m = media()
    if (m?.state !== 'ready' || m.url) { setLocalUrl(''); return }
    const u = URL.createObjectURL(m.blob)
    setLocalUrl(u)
    onCleanup(() => URL.revokeObjectURL(u))
  })
  const url = () => { const m = media(); return m?.state === 'ready' ? m.url || localUrl() : '' }
  const [text] = createResource(
    () => { const v = view(); const m = media(); return v?.mode === 'text' && m?.state === 'ready' && !media.loading ? m.blob : undefined },
    async b => ({ text: await b.slice(0, TEXT_MAX).text(), more: b.size > TEXT_MAX }),
  )
  const phone = () => isPhone()
  // phone: the bar fades after 2 s of zooming (never under reduced motion); a tap shows it again, or hides it
  const [chrome, setChrome] = createSignal(true)
  let fadeTimer: ReturnType<typeof setTimeout> | undefined
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const onZoom = (z: Zoom) => {
    clearTimeout(fadeTimer)
    if (z.k <= 1.01) { setChrome(true); return }
    if (!reduced()) fadeTimer = setTimeout(() => setChrome(false), 2000)
  }
  onCleanup(() => clearTimeout(fadeTimer))
  createEffect(on(view, v => { if (!v) setChrome(true) }))
  const onBackdrop = (e: MouseEvent) => {
    if (phone()) return // a tap on the phone's stage belongs to the gestures
    const t = e.target as HTMLElement
    if (t === dialog || t.classList.contains('att-stage')) closeViewer()
  }

  return (
    <Show when={view()}>
      {v => (
        <Portal mount={appRoot()}>
          <div
            ref={el => { dialog = el; el.addEventListener('wheel', onWheel, { passive: false }) }}
            class={`att-viewer att-${v().mode}-view ${phone() ? 'layout-phone' : 'layout-desktop'}`}
            classList={{ 'chrome-off': phone() && !chrome() }}
            role="dialog"
            aria-modal="true"
            aria-label={current()?.name}
            tabindex="-1"
            data-testid="att-viewer"
            onClick={onBackdrop}
          >
            <div class="att-bar">
              <span class="att-v-name" data-testid="att-viewer-name" title={current()?.name}>{current()?.name}</span>
              <Show when={v().mode === 'image' && (v() as Extract<View, { mode: 'image' }>).items.length > 1}>
                <span class="att-v-count" data-testid="att-viewer-count">{(v() as Extract<View, { mode: 'image' }>).index + 1} / {(v() as Extract<View, { mode: 'image' }>).items.length}</span>
              </Show>
              <span class="att-v-size">{fileSize(current()?.size ?? 0)}</span>
              <span class="att-v-gap" />
              <Show when={url()}>
                <a class="att-v-btn" href={url()} download={current()?.name} data-testid="att-viewer-download" title="Download"><DownloadGlyph /><span>Download</span></a>
              </Show>
              <button type="button" class="att-v-btn" data-att-close data-testid="att-viewer-close" aria-label="Close" title="Close (Esc)" onClick={closeViewer}><CloseGlyph /></button>
            </div>
            <Switch>
              <Match when={v().mode === 'image' ? (v() as Extract<View, { mode: 'image' }>) : undefined}>
                {iv => (
                  <Stage phone={phone()} index={iv().index} dialog={() => dialog} onZoom={onZoom} onTap={() => setChrome(c => !c)}>
                    <Show when={iv().items.length > 1}>
                      <button type="button" class="att-v-nav prev" data-testid="att-viewer-prev" aria-label="Previous image" title="Previous (←)" disabled={iv().index === 0} onClick={() => step(-1)}><PrevGlyph /></button>
                    </Show>
                    <Switch>
                      <Match when={media.loading && !media.latest}><div class="att-v-note">Loading…</div></Match>
                      <Match when={media()?.state === 'missing'}><div class="att-v-note" data-testid="att-viewer-missing">This attachment is no longer available.</div></Match>
                      <Match when={url()}><img class="att-v-img" data-testid="att-viewer-img" src={url()} alt={current()?.name ?? ''} draggable={false} /></Match>
                    </Switch>
                    <Show when={iv().items.length > 1}>
                      <button type="button" class="att-v-nav next" data-testid="att-viewer-next" aria-label="Next image" title="Next (→)" disabled={iv().index === iv().items.length - 1} onClick={() => step(1)}><NextGlyph /></button>
                    </Show>
                  </Stage>
                )}
              </Match>
              <Match when={v().mode === 'pdf' ? (v() as Extract<View, { mode: 'pdf' }>) : undefined}>
                {pv => (
                  <div class="att-pdf-box" data-testid="att-viewer-pdf">
                    <PdfGlyph size={48} />
                    <div class="att-pdf-name">{pv().item.name}</div>
                    <div class="att-pdf-meta">PDF · {fileSize(pv().blob.size)}</div>
                    <div class="att-pdf-actions">
                      <Show when={canShareFile(pdfFile(pv().item, pv().blob))}>
                        <button type="button" class="att-v-btn att-pdf-open" data-testid="att-viewer-share" onClick={() => void sharePdf(pv().item, pv().blob).then(r => { if (r === 'shared') closeViewer() })}>Open</button>
                      </Show>
                      <Show when={url()}><a class="att-v-btn" href={url()} download={pv().item.name} data-testid="att-viewer-pdf-download"><DownloadGlyph /><span>Download</span></a></Show>
                    </div>
                  </div>
                )}
              </Match>
              <Match when={v().mode === 'text'}>
                <div class="att-text-box">
                  <Switch fallback={<div class="att-v-note">Loading…</div>}>
                    <Match when={media()?.state === 'missing'}><div class="att-v-note" data-testid="att-viewer-missing">This attachment is no longer available.</div></Match>
                    <Match when={text()}>
                      {t => (
                        <>
                          <pre class="att-text" data-testid="att-viewer-text" tabindex="0">{t().text}</pre>
                          <Show when={t().more}>
                            <div class="att-text-more">Showing the first {fileSize(TEXT_MAX)}. <a href={url()} download={current()?.name}>Download the rest</a></div>
                          </Show>
                        </>
                      )}
                    </Match>
                  </Switch>
                </div>
              </Match>
            </Switch>
          </div>
        </Portal>
      )}
    </Show>
  )
}

/**
 * The image stage. On the phone it takes the touch gestures (gestures.ts): the image is moved by a transform, the
 * stage's `data-zoom` says the scale, and a downward drag at fit moves the image and fades the backdrop.
 */
function Stage(p: { phone: boolean; index: number; dialog: () => HTMLDivElement | undefined; onZoom: (z: Zoom) => void; onTap: () => void; children: JSX.Element }) {
  let el!: HTMLDivElement
  const img = () => el.querySelector<HTMLElement>('.att-v-img')
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const animate = (on: boolean) => { el.classList.toggle('att-settle', on && !reduced()) }
  onMount(() => {
    if (!p.phone) return
    const g = installGestures({
      el,
      image: () => { const i = img(); return i ? { w: i.offsetWidth, h: i.offsetHeight } : null },
      view(z, o) {
        animate(o.animate)
        const i = img()
        if (i) i.style.transform = z.k === 1 && !z.x && !z.y ? '' : `translate(${z.x}px, ${z.y}px) scale(${z.k})`
        el.dataset.zoom = z.k.toFixed(2)
        p.onZoom(z)
      },
      drag(dy, o) {
        animate(o.animate)
        const i = img()
        if (i) i.style.transform = dy ? `translate(0, ${dy}px) scale(${Math.max(0.8, 1 - dy / 1500)})` : ''
        const d = p.dialog()
        if (d) d.style.backgroundColor = dy ? `rgba(0,0,0,${Math.max(0.25, 1 - dy / 400)})` : ''
        el.dataset.drag = String(Math.round(dy))
      },
      step,
      dismiss: closeViewer,
      tap: p.onTap,
      reducedMotion: reduced,
    })
    // another image: back to fit
    createEffect(on(() => p.index, () => g.reset(), { defer: true }))
    onCleanup(() => g.dispose())
  })
  return <div ref={el} class="att-stage" data-testid="att-viewer-stage" data-zoom={FIT.k.toFixed(2)}>{p.children}</div>
}
