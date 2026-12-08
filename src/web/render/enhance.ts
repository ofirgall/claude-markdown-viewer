// Per-block DOM post-processing, ported from the old page (web/app.js):
// transformAlerts, enhanceCode (wrap + badge + copy), external link targets, addAnchors.

export const COPY_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
export const CHECK_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>'

export const slug = (s: string): string =>
  s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'

export function transformAlerts(root: ParentNode, doc: Document = document): void {
  root.querySelectorAll('blockquote').forEach(bq => {
    const p = bq.firstElementChild
    const m = p && p.tagName === 'P' && /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(p.innerHTML)
    if (!m || !p) return
    const kind = m[1]!.toLowerCase()
    p.innerHTML = p.innerHTML.slice(m[0].length)
    if (!p.innerHTML.trim()) p.remove()
    const div = doc.createElement('div')
    div.className = `markdown-alert markdown-alert-${kind}`
    div.innerHTML = `<p class="markdown-alert-title">${kind[0]!.toUpperCase() + kind.slice(1)}</p>`
    while (bq.firstChild) div.appendChild(bq.firstChild)
    bq.replaceWith(div)
  })
}

/** Wrap each code block (highlighting is already done by the worker) with the language badge and copy button. */
export function enhanceCode(root: ParentNode, doc: Document = document): void {
  root.querySelectorAll('pre > code').forEach(code => {
    const pre = code.parentElement!
    if (pre.parentElement?.classList.contains('code-wrap')) return
    const lang = /language-(\S+)/.exec(code.className)?.[1]
    const wrap = doc.createElement('div')
    wrap.className = 'code-wrap'
    pre.replaceWith(wrap)
    wrap.appendChild(pre)
    if (lang) {
      const badge = doc.createElement('span')
      badge.className = 'code-lang'
      badge.textContent = lang
      wrap.appendChild(badge)
    }
    const btn = doc.createElement('button')
    btn.className = 'copy-btn'
    btn.title = 'Copy'
    btn.innerHTML = COPY_ICON
    btn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code.textContent ?? '')
      } catch {
        return
      }
      btn.innerHTML = CHECK_ICON
      btn.classList.add('copied')
      setTimeout(() => {
        btn.innerHTML = COPY_ICON
        btn.classList.remove('copied')
      }, 1500)
    }
    wrap.appendChild(btn)
  })
}

export function externalLinks(root: ParentNode): void {
  root.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach(a => {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  })
}

/** Give h1-h4 slug ids (deduped across `container` in order) and a `#` anchor link.
 * Safe to call again after the container changes: it recomputes the ids from each heading's own text. */
export function addAnchors(container: ParentNode, doc: Document = document): void {
  const used = new Map<string, number>()
  container.querySelectorAll<HTMLElement>('h1,h2,h3,h4').forEach(h => {
    let base = h.dataset.slug
    if (base === undefined) {
      base = slug(h.textContent ?? '')
      h.dataset.slug = base
    }
    let id = base
    const n = used.get(base) ?? 0
    used.set(base, n + 1)
    if (n) id += `-${n}`
    h.id = id
    let a = h.querySelector<HTMLAnchorElement>(':scope > a.anchor-link')
    if (!a) {
      a = doc.createElement('a')
      a.className = 'anchor-link'
      a.textContent = '#'
      h.appendChild(a)
    }
    a.href = `#${id}`
  })
}

/** Everything that runs once on a freshly inserted block (anchors run container-wide afterwards). */
export function enhanceBlock(el: Element): void {
  transformAlerts(el, el.ownerDocument)
  enhanceCode(el, el.ownerDocument)
  externalLinks(el)
}
