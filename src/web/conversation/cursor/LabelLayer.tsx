// The labels' one fixed layer (D9): outside every view, no pointer events, so the page's layout and hit tests do not change.
import { For, Show } from 'solid-js'
import { LAYER_CLASS } from './buffer'
import './labels.css'

export interface LabelBox { key: number; rest: string; left: number; top: number; width: number }

export interface LayerState {
  labels: LabelBox[]
  /** the corner hint; '' when nothing shows */
  hint: string
  purpose: 'copy' | 'annotate'
  /** what screen readers are told */
  say: string
}

export function LabelLayer(p: { state: LayerState }) {
  return (
    <div class={`${LAYER_CLASS} labels`} data-testid="labels">
      <div aria-hidden="true">
        <For each={p.state.labels}>{l => (
          <span class="label" data-testid="label" data-key={l.key} style={{ left: `${l.left}px`, top: `${l.top}px`, width: `${l.width}px` }}>{l.rest}</span>
        )}</For>
        <Show when={p.state.hint}>
          {/* the purpose in a word and a glyph, not by colour */}
          <div class="label-hint" data-testid="label-hint" data-purpose={p.state.purpose}>
            <span class="label-glyph">{p.state.purpose === 'copy' ? '⧉' : '✎'}</span> {p.state.hint}
          </div>
        </Show>
      </div>
      <div class="sr-only" role="status" aria-live="polite" data-testid="label-status">{p.state.say}</div>
    </div>
  )
}
