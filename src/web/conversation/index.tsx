import { render } from 'solid-js/web'
import '../styles/base.css'
import '../styles/markdown.css'
import '../styles/hljs.css'
import './conversation.css'
import { createSessionRoot } from './data/session'
import { loadThemeCss, swapThemeCss } from './theme'
import { initWidth } from './prefs'
import { App } from './App'

const id = decodeURIComponent(location.pathname.match(/^\/s\/([^/]+)/)?.[1] ?? '')
const root = document.getElementById('root')!

async function boot() {
  if (!id) { root.textContent = 'No session in the address.'; return }
  initWidth()
  // the session fetch starts now and runs while theme.css loads, so the first paint has both
  const session = createSessionRoot(id)
  session.onStyle(() => void swapThemeCss(id))
  await loadThemeCss(id)
  ;(window as any).__session = session
  render(() => <App session={session} />, root)
}
void boot()
