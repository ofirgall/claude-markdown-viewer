// Writing the clipboard (D6). `execCommand` is the way left when the async API is refused, as it can be in herdr-app's web pane.

let byCommand = false
/** `execCommand` is putting our text on the clipboard: the page's own copy handlers stay out. */
export const clipboardByCommand = (): boolean => byCommand

/**
 * True when `text` is on the clipboard; false tells the caller to say it could not copy. A text still being fetched must be
 * passed as its promise, from inside the key event: WebKit refuses a write that starts after a wait. A rejected one puts
 * nothing on the clipboard.
 */
export async function writeClipboard(text: string | Promise<string>): Promise<boolean> {
  if (typeof text !== 'string') {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      const blob = text.then(t => new Blob([t], { type: 'text/plain' }))
      blob.catch(() => {}) // seen below, also when `write` never looked at it
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
        return true
      } catch { /* the ways for a text at hand */ }
    }
    try { return await writeClipboard(await text) } catch { return false }
  }
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return copyByCommand(text)
  }
}

function copyByCommand(text: string): boolean {
  let wrote = false
  const onCopy = (e: Event) => {
    const data = (e as ClipboardEvent).clipboardData
    if (!data) return
    data.setData('text/plain', text)
    e.preventDefault()
    // the page's own copy handlers must not put the selection there instead
    e.stopImmediatePropagation()
    wrote = true
  }
  addEventListener('copy', onCopy, true)
  byCommand = true
  try {
    if (document.execCommand('copy') && wrote) return true
    // some engines copy only with something selected: select a throwaway field, then put the reader's selection back
    const sel = document.getSelection()
    const kept = sel?.anchorNode && sel.focusNode ? [sel.anchorNode, sel.anchorOffset, sel.focusNode, sel.focusOffset] as const : null
    const focused = document.activeElement as HTMLElement | null
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('aria-hidden', 'true')
    field.style.cssText = 'position:fixed;left:-9999px;top:0'
    document.body.appendChild(field)
    try {
      field.focus({ preventScroll: true })
      field.select()
      return document.execCommand('copy') && wrote
    } finally {
      field.remove()
      focused?.focus?.({ preventScroll: true })
      if (kept) sel!.setBaseAndExtent(...kept)
    }
  } catch {
    return false
  } finally {
    byCommand = false
    removeEventListener('copy', onCopy, true)
  }
}
