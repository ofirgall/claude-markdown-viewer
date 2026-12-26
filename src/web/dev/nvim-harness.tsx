// Dev/test only: the composer's vim drawing fed with states recorded from a real nvim (nvim-fixtures.make.ts).
//   dev/nvim-harness.html?f=<fixture>&theme=light
// window.__nv sets states and collects what the view tells.
import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import '../styles/base.css'
import '../conversation/conversation.css'
import '../conversation/controls.css'
import { ModeRow } from '../conversation/nvim/ModeRow'
import { NvimView, type NvimMetrics, type NvimMouse } from '../conversation/nvim/NvimView'
import type { NvimState } from '../../shared/nvim-protocol'
import fixtures from './nvim-fixtures.json'

const all = fixtures as unknown as Record<string, NvimState>
const query = new URLSearchParams(location.search)
document.documentElement.dataset.theme = query.get('theme') ?? 'dark'

const [state, setState] = createSignal<NvimState | null>(all[query.get('f') ?? 'normal'] ?? null)
const [maxRows, setMaxRows] = createSignal(12)
const mouse: NvimMouse[] = []
const metrics: NvimMetrics[] = []

let ta!: HTMLTextAreaElement
const show = (s: NvimState | null) => {
  if (ta && s) ta.value = s.text
  setState(s)
}

function App() {
  const [input, setInput] = createSignal<HTMLTextAreaElement>()
  return (
    <>
      <main style={{ padding: '60px 1.2rem 0', 'max-width': '70vw', margin: '0 auto' }}>
        <p>The conversation is behind the composer: a float may cover this text.</p>
        <p>Claude: the parser now keeps a position with every error.</p>
      </main>
      <div class="composer focused" data-testid="composer">
        <div class="composer-field">
          <div class="composer-lead" />
          <textarea ref={el => { ta = el; el.value = state()?.text ?? ''; queueMicrotask(() => { setInput(el); el.focus() }) }} rows="1" spellcheck={false}
            data-testid="composer-input" aria-label="Next prompt" placeholder="Write the next prompt (i)" />
          {input() && <NvimView state={state} input={input()!} maxRows={maxRows} onMouse={m => mouse.push(m)} onMetrics={m => metrics.push(m)} />}
          <div class="composer-trail" />
        </div>
        <div class="composer-row has-tools">
          <div class="composer-tools">
            <button type="button" class="ctl-chip mode-chip mode-default"><span class="ctl-chip-text">Default</span></button>
            <button type="button" class="ctl-chip model-chip"><span class="ctl-chip-text">Opus</span></button>
          </div>
          <ModeRow state={state} hint="⌘+Enter send · Esc leave" />
          <button type="button" class="btn btn-text composer-btn primary">Send</button>
        </div>
      </div>
    </>
  )
}

declare global {
  interface Window {
    __nv: {
      fixtures: Record<string, NvimState>
      load: (name: string) => void
      set: (s: NvimState | null) => void
      maxRows: (n: number) => void
      mouse: NvimMouse[]
      metrics: NvimMetrics[]
    }
  }
}
window.__nv = { fixtures: all, load: n => show(structuredClone(all[n]!)), set: show, maxRows: setMaxRows, mouse, metrics }
render(() => <App />, document.getElementById('app')!)
