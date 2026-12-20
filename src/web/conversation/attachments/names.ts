// Display text for attachments in sent prompts and the viewer: sizes, kinds, names cut in the middle, accessible names.
import type { Attachment } from '../../../shared/model'

/** `84 KB`, `1.2 MB` (binary units, one decimal from KB up). */
export function fileSize(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1048576) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`
  return `${(n / 1048576).toFixed(1)} MB`
}

export const kindLabel = (a: Pick<Attachment, 'kind'>): string => (a.kind === 'pdf' ? 'PDF' : a.kind === 'image' ? 'Image' : 'Text')

/**
 * A name split for a middle ellipsis: `head` may be cut by CSS (text-overflow), `tail` (the last few characters and
 * the extension) always shows, so `very-long-server-name.log` reads `very-long-ser….log`.
 */
export function splitName(name: string): { head: string; tail: string } {
  const dot = name.lastIndexOf('.')
  const ext = dot > 0 && name.length - dot <= 8 ? name.slice(dot) : ''
  const keep = Math.min(name.length - ext.length, 4)
  const cut = name.length - ext.length - keep
  return { head: name.slice(0, cut), tail: name.slice(cut) }
}

/** `wiring.jpg, image, 1.2 MB` */
export const accessibleName = (a: Pick<Attachment, 'name' | 'kind' | 'size'>): string =>
  `${a.name}, ${a.kind === 'pdf' ? 'PDF' : a.kind}, ${fileSize(a.size)}`
