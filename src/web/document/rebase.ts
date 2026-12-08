// Relative links and images in a document point beside the file: send them through /api/f/<hash>/rel/.
const SKIP = /^([a-z][\w+.-]*:|#|\/)/i
const ATTRS: [string, string][] = [['img[src]', 'src'], ['a[href]', 'href'], ['source[src]', 'src'], ['video[src]', 'src'], ['audio[src]', 'src']]

export function relUrl(hash: string, v: string): string | null {
  if (!v || SKIP.test(v)) return null
  const i = v.search(/[?#]/)
  const p = i < 0 ? v : v.slice(0, i)
  const tail = i < 0 ? '' : v.slice(i)
  let enc: string
  try { enc = p.split('/').map(s => encodeURIComponent(decodeURIComponent(s))).join('/') } catch { return null }
  return `/api/f/${hash}/rel/${enc}${tail}`
}

/** Idempotent: rewritten values start with `/` and are skipped on the next pass. */
export function rebase(root: ParentNode, hash: string): void {
  for (const [sel, attr] of ATTRS) {
    root.querySelectorAll(sel).forEach(el => {
      const u = relUrl(hash, el.getAttribute(attr) ?? '')
      if (u) el.setAttribute(attr, u)
    })
  }
}
