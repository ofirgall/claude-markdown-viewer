// The block cursor (D5): one box in the view's scroller, sized to the character; no pointer events, hidden from screen readers.
import { LAYER_CLASS } from './buffer'

export function createBox() {
  const box = document.createElement('div')
  box.className = `${LAYER_CLASS} cursor-box`
  box.setAttribute('aria-hidden', 'true')
  box.dataset.testid = 'cursor-box'
  let host: HTMLElement | null = null
  const hide = () => { box.remove(); host?.classList.remove('cursor-host'); host = null }
  return {
    hide,
    /** put the box over `rect` (viewport coordinates), inside `root`; `clip` is the box the character can scroll out of */
    show(root: HTMLElement, rect: DOMRect, clip: Element | null) {
      const c = clip?.getBoundingClientRect()
      if (c && (rect.left < c.left - 1 || rect.left > c.right - 1)) return hide()
      if (host !== root) { hide(); host = root; root.classList.add('cursor-host') }
      if (box.parentElement !== root) root.appendChild(box)
      const r = root.getBoundingClientRect()
      const x = rect.left - r.left - root.clientLeft + root.scrollLeft
      const y = rect.top - r.top - root.clientTop + root.scrollTop
      // moved by a transform, not left/top: a move then needs no layout, and the next hit test (the list's scroll anchor)
      // does not repaint a long selection with it, about 18 ms over thirty big turns
      // rounded, and only when it changes: an identical move drawn again after every scroll would repaint the page once more
      const t = `translate(${Math.round(x * 4) / 4}px, ${Math.round(y * 4) / 4}px)`
      if (box.style.transform !== t) box.style.transform = t
      const w = `${rect.width || 8}px`, h = `${rect.height}px`
      if (box.style.width !== w) box.style.width = w
      if (box.style.height !== h) box.style.height = h
    },
  }
}
