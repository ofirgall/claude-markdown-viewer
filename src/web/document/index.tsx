import { render } from 'solid-js/web'
import '../styles/base.css'
import '../styles/markdown.css'
import '../styles/hljs.css'
import '../styles/diagrams.css'
import '../conversation/conversation.css' // the header, buttons and width control, as on the conversation page
import './document.css'
import { initWidth } from '../conversation/prefs'
import { createDocument } from './data'
import { loadThemeCss } from './theme'
import { toggleToc } from './DocView'
import { App } from './App'

const hash = location.pathname.match(/^\/f\/([0-9a-f]+)/)?.[1] ?? ''
const root = document.getElementById('root')!

async function boot() {
  if (!hash) { root.textContent = 'No document in the address.'; return }
  initWidth()
  const state = createDocument(hash) // fetches while the theme loads
  await loadThemeCss(hash)
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const t = e.target as HTMLElement
    if (t.closest('input,textarea,select,[contenteditable]')) return
    if (e.key === 't') toggleToc()
  })
  render(() => <App hash={hash} state={state} />, root)
}
void boot()
