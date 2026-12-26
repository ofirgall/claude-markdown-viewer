import { render } from 'solid-js/web'
import '../styles/base.css'
import '../styles/markdown.css'
import '../styles/hljs.css'
import '../styles/diagrams.css'
import './conversation.css'
import './controls.css'
import './phone.css'
import './review.css'
import './agents.css'
import './island.css'
import { createSessionRoot } from './data/session'
import { sameOrigin, TransportProvider } from './data/transport'
import { loadThemeCss, swapThemeCss } from './theme'
import { initWidth } from './prefs'
import { App } from './App'
import { LayoutProvider, type Layout } from './layout'
import { closeReview, openReview } from './review/state'

const id = decodeURIComponent(location.pathname.match(/^\/s\/([^/]+)/)?.[1] ?? '')
const root = document.getElementById('root')!

async function boot() {
  // content-visibility inside turns is only stable in Chromium (conversation.css)
  if ((navigator as any).userAgentData) document.documentElement.classList.add('cv')
  if (!id) { root.textContent = 'No session in the address.'; return }
  initWidth()
  // the session fetch starts now and runs while theme.css loads, so the first paint has both
  const transport = sameOrigin(id)
  // names this page load to the daemon: its composer's nvim is its own (composer-nvim D5)
  const page = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('')
  const session = createSessionRoot(id, { transport, page })
  session.onStyle(() => void swapThemeCss(id))
  await loadThemeCss(id)
  ;(window as any).__session = session
  ;(window as any).__review = { openReview, closeReview } // the review's entry API, for the page tests
  // the phone layout is chosen by the address (?layout=phone), never by the window width: the desktop page stays the desktop page
  const layout: Layout = new URLSearchParams(location.search).get('layout') === 'phone' ? 'phone' : 'desktop'
  render(() => <TransportProvider value={transport}><LayoutProvider layout={layout}><App session={session} /></LayoutProvider></TransportProvider>, root)
}
void boot()
