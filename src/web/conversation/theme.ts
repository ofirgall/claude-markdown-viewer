// Loads /s/<id>/theme.css and /s/<id>/custom.css as <link>s and swaps them in place on `style` events.
import { initTheme } from './prefs'

const NAMES = ['theme', 'custom'] as const

function link(session: string, name: string, bust?: number): HTMLLinkElement {
  const l = document.createElement('link')
  l.rel = 'stylesheet'
  l.href = `/s/${encodeURIComponent(session)}/${name}.css${bust ? `?t=${bust}` : ''}`
  return l
}

const loaded = (l: HTMLLinkElement) =>
  new Promise<void>(resolve => {
    l.addEventListener('load', () => resolve(), { once: true })
    l.addEventListener('error', () => resolve(), { once: true })
  })

/** Appends both links; resolves once they loaded (or after `timeoutMs`), so the first paint has the theme. */
export async function loadThemeCss(session: string, timeoutMs = 1500): Promise<void> {
  const ls = NAMES.map(n => {
    const l = link(session, n)
    l.dataset.mdp = n
    document.head.append(l)
    return l
  })
  await Promise.race([Promise.all(ls.map(loaded)), new Promise(r => setTimeout(r, timeoutMs))])
  initTheme()
}

/** Replace both links with cache-busted ones; each old link goes away only after its new one loaded. */
export async function swapThemeCss(session: string): Promise<void> {
  const bust = Date.now()
  await Promise.all(
    NAMES.map(async n => {
      const old = document.head.querySelector<HTMLLinkElement>(`link[data-mdp="${n}"]`)
      const fresh = link(session, n, bust)
      fresh.dataset.mdp = n
      const done = loaded(fresh)
      if (old) old.after(fresh)
      else document.head.append(fresh)
      await done
      old?.remove()
    }),
  )
  initTheme()
}
