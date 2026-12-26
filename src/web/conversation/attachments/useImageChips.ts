// A prompt's chips and what they do (terminal-prompt-images D9, D10): the pass over the text after each render and when the
// attachments change, the preview, the marked tile, and the viewer opened by position (two markers may hold the same bytes).
import { createEffect, createSignal, onCleanup } from 'solid-js'
import type { Attachment } from '../../../shared/model'
import { useTransport } from '../data/transport'
import { appRoot } from '../ui'
import { chipImages } from './chips'
import { hidePreview, prunePreview, restPreview, showPreview } from './ImagePreview'
import { peekMedia } from './media'
import { openAttachment } from './Viewer'

export function useImageChips(attachments: () => Attachment[] | undefined) {
  const transport = useTransport()
  let body: HTMLElement | undefined
  const [hovered, setHovered] = createSignal<number>()
  const [focused, setFocused] = createSignal<number>()

  const images = () => (attachments() ?? []).filter(a => a.kind === 'image')
  const byMark = (mark: number) => images().find(a => a.mark === mark)
  const pass = () => {
    const text = body?.querySelector('.md.prompt-text')
    if (!text) return
    chipImages(text, new Map(images().flatMap(a => (a.mark === undefined ? [] : [[a.mark, a.id] as const]))))
    prunePreview()
  }
  createEffect(pass)
  onCleanup(() => queueMicrotask(prunePreview))

  const chipOf = (t: EventTarget | null): HTMLElement | null => (t instanceof Element ? t.closest<HTMLElement>('.img-chip') : null)
  const activate = (chip: HTMLElement) => {
    const item = byMark(Number(chip.dataset.mark))
    if (!item || peekMedia(item.id)?.state === 'missing') return // as its tile does
    // the turn may be rendered anew while the viewer is open: find the chip again by its place in the turn
    const n = chip.closest('section.turn')?.getAttribute('data-n')
    const chips = () => [...appRoot().querySelectorAll<HTMLElement>(`section.turn[data-n="${n}"] .user-prompt .img-chip`)]
    const i = chips().indexOf(chip)
    void openAttachment({ item, items: images(), opener: chip, back: () => chips()[i] ?? null, transport }).catch(() => {})
  }
  let spaceOn: HTMLElement | null = null

  const listeners: { [K in keyof HTMLElementEventMap]?: (e: HTMLElementEventMap[K]) => void } = {
    pointerover(e) {
      const chip = chipOf(e.target)
      if (!chip || e.pointerType === 'touch' || chip.contains(e.relatedTarget as Node | null)) return
      const a = byMark(Number(chip.dataset.mark))
      if (!a) return
      setHovered(a.mark)
      showPreview(chip, a, 'pointer')
    },
    pointermove(e) {
      const chip = chipOf(e.target)
      if (chip) restPreview(chip)
    },
    pointerout(e) {
      const chip = chipOf(e.target)
      if (!chip || chip.contains(e.relatedTarget as Node | null)) return
      setHovered(undefined)
      hidePreview(chip, 'pointer')
    },
    focusin(e) {
      const chip = chipOf(e.target)
      const a = chip && byMark(Number(chip.dataset.mark))
      if (!chip || !a) return
      setFocused(a.mark)
      showPreview(chip, a, 'focus')
    },
    focusout(e) {
      const chip = chipOf(e.target)
      if (!chip) return
      setFocused(undefined)
      hidePreview(chip, 'focus')
    },
    click(e) {
      const chip = chipOf(e.target)
      // a drag that selected text in the chip is not a click
      const sel = document.getSelection()
      if (chip && !(sel && !sel.isCollapsed && sel.containsNode(chip, true))) activate(chip)
    },
    // Enter and Space press the chip, as a button's would, and reach no page key
    keydown(e) {
      const chip = chipOf(e.target)
      if (!chip || (e.key !== 'Enter' && e.key !== ' ') || e.metaKey || e.ctrlKey || e.altKey) return
      e.preventDefault()
      e.stopPropagation()
      if (e.key === ' ') spaceOn = chip
      else if (!e.repeat) activate(chip)
    },
    keyup(e) {
      const chip = chipOf(e.target)
      if (e.key === ' ' && chip && chip === spaceOn) activate(chip)
      if (e.key === ' ') spaceOn = null
    },
  }

  return {
    /** the prompt's body: the listeners are its own and go with it */
    ref(el: HTMLElement) {
      body = el
      for (const [type, fn] of Object.entries(listeners)) el.addEventListener(type, fn as EventListener)
    },
    pass,
    /** the number whose chip is hovered or focused */
    marked: () => hovered() ?? focused(),
  }
}
