// theme.css and custom.css for a document: /f/<hash>/{theme,custom}.css (a `?theme=` on the page address is passed on).
import { initTheme } from '../conversation/prefs'

const NAMES = ['theme', 'custom'] as const

export async function loadThemeCss(hash: string, timeoutMs = 1500): Promise<void> {
  const q = new URLSearchParams(location.search).get('theme')
  const ls = NAMES.map(n => {
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = `/f/${encodeURIComponent(hash)}/${n}.css${q ? `?theme=${encodeURIComponent(q)}` : ''}`
    document.head.append(l)
    return new Promise<void>(res => { l.addEventListener('load', () => res(), { once: true }); l.addEventListener('error', () => res(), { once: true }) })
  })
  await Promise.race([Promise.all(ls), new Promise(r => setTimeout(r, timeoutMs))])
  initTheme()
}
