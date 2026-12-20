// A status bar (session-status U3, U4): a track and a fill, with an optional leading "own" segment (this session's share).
// The context fill is a window onto one gradient laid across the whole track, so a fuller bar reveals hotter colours. In the
// strip a meter is decoration (aria-hidden: the strip's button says the figures); in the details it is a `role="meter"`.
import { Show } from 'solid-js'

export type MeterKind = 'context' | 'five_hour' | 'seven_day'

export function Meter(p: {
  kind: MeterKind
  /** 0–100 */
  value: number
  /** points of `value` that are this session's (a stronger leading segment, at least 2 px when above zero) */
  own?: number
  muted?: boolean
  /** the details' full-width bar; otherwise the strip's fixed-width one */
  wide?: boolean
  /** with a label the meter is exposed (role="meter"); without, it is hidden from assistive technology */
  label?: string
  valueText?: string
  testid?: string
}) {
  const v = () => Math.min(100, Math.max(0, p.value || 0))
  const own = () => (p.own && p.own > 0 ? Math.min(v(), p.own) : 0)
  return (
    <span class={`meter meter-${p.kind}`} classList={{ 'meter-wide': !!p.wide, muted: !!p.muted }} data-testid={p.testid}
      {...(p.label ? { role: 'meter', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(v()), 'aria-valuetext': p.valueText } : { 'aria-hidden': 'true' as const })}>
      <span class="meter-fill" data-testid={p.testid ? `${p.testid}-fill` : undefined} style={{ width: `${v()}%`, '--v': String(Math.max(v(), 0.01)), visibility: v() > 0 ? undefined : 'hidden' }}>
        <Show when={own() > 0}>
          <span class="meter-own" data-testid={p.testid ? `${p.testid}-own` : undefined} style={{ width: `${(own() / v()) * 100}%` }} />
        </Show>
      </span>
    </span>
  )
}
