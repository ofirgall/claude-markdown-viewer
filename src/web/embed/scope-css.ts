// Scopes the viewer's CSS under the embed's mount element (mobile-viewer D1), so it can't leak into the host's styles.
// The page's CSS is written for a whole document: `html`, `body` and `:root` stand for the app's root, which in the embed is
// the mount element itself (it carries the state classes: `turns-open`, `layout-phone`, `cv`, the `data-theme`).
// A PostCSS plugin object (no import needed) used by vite.embed.config.ts.

/** The root-ish selectors at the start of a compound: `html.cv`, `body.turns-open`, `:root`, `[data-theme=light]`. */
const ROOT = /^(?:html|body|:root)(?![\w-])/

/** Scope one complex selector (no top-level commas). */
export function scopeSelector(sel: string, scope: string): string {
  const s = sel.trim()
  if (!s || s.startsWith(scope)) return s // already scoped (the embed's own rules)
  if (ROOT.test(s)) return scope + s.replace(ROOT, '') // `body.turns-open #content` -> `.scope.turns-open #content`
  if (s.startsWith('[data-theme')) return scope + s // the theme attribute is on the root
  return `${scope} ${s}`
}

/** Split a selector list at top-level commas (not inside (), [] or strings). */
export function splitSelectors(list: string): string[] {
  const out: string[] = []
  let depth = 0, quote = '', cur = ''
  for (const ch of list) {
    if (quote) { if (ch === quote) quote = ''; cur += ch; continue }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue }
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue }
    cur += ch
  }
  if (cur.trim()) out.push(cur)
  return out
}

export const scopeSelectorList = (list: string, scope: string): string => splitSelectors(list).map(s => scopeSelector(s, scope)).join(',')

interface RuleLike { selector: string; parent?: { type?: string; name?: string } | null }

/** The PostCSS plugin. */
export function scopeCssPlugin(scope: string) {
  const done = new WeakSet<object>()
  return {
    postcssPlugin: 'mdp-scope-css',
    Rule(rule: RuleLike) {
      if (done.has(rule)) return
      done.add(rule)
      const p = rule.parent
      if (p && p.type === 'atrule' && /keyframes$/i.test(p.name ?? '')) return // `from`, `to`, `50%`
      rule.selector = scopeSelectorList(rule.selector, scope)
    },
  }
}
scopeCssPlugin.postcss = true
