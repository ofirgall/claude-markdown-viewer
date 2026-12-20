// @vitest-environment jsdom
// The strip's components (session-status 7.1, 7.3): the meters' lengths and own segment, and the model label calling a registered
// picker or, without one, opening the details. Layout-dependent checks (the 2 px minimum, positions) are in e2e/status.spec.ts.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { createComponent } from 'solid-js'
import { createStore } from 'solid-js/store'
import { render } from 'solid-js/web'
import type { Session } from '../data/session'
import type { SessionStatus } from '../../../shared/status-protocol'
import { registerModelPicker, resetUi, statusOpen } from '../ui'
import { Meter } from './Meter'
import { StatusStrip } from './StatusStrip'

beforeAll(() => {
  ;(globalThis as any).ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
})

const NOW = Date.now()
const status = (over: Partial<SessionStatus> = {}): SessionStatus => ({
  at: NOW, model: { id: 'claude-opus-5-5', name: 'Opus 5.5' }, effort: 'high',
  context: { tokens: 133_500, window: 1_000_000, fill: 50 }, compact: { window: 300_000, threshold: 267_000, enabled: true },
  limits: [
    { kind: 'five_hour', percentUsed: 62, resetsAt: new Date(NOW + 3600_000).toISOString(), readAt: NOW, share: 4.2 },
    { kind: 'seven_day', percentUsed: 41, resetsAt: new Date(NOW + 86400_000).toISOString(), readAt: NOW, share: null },
  ],
  email: 'me@example.com', ...over,
})
function mount(st: SessionStatus | null) {
  const [state] = createStore({ sessionStatus: st, index: { working: false } })
  const el = document.createElement('div')
  document.body.append(el)
  const dispose = render(() => createComponent(StatusStrip, { session: { state } as unknown as Session }), el)
  return { el, dispose: () => { dispose(); el.remove() } }
}
let cleanup: (() => void) | undefined
afterEach(() => { cleanup?.(); cleanup = undefined; resetUi() })

describe('Meter', () => {
  it('a 50% context bar: the fill is half the track, and the gradient spans the whole track', () => {
    const el = document.createElement('div')
    cleanup = render(() => createComponent(Meter, { kind: 'context', value: 50 }), el)
    const fill = el.querySelector<HTMLElement>('.meter-fill')!
    expect(fill.style.width).toBe('50%')
    expect(fill.style.getPropertyValue('--v')).toBe('50')
    expect(el.querySelector('.meter')!.getAttribute('aria-hidden')).toBe('true')
  })
  it('a 62% limit bar with a 4.2-point own segment as its leading part', () => {
    const el = document.createElement('div')
    cleanup = render(() => createComponent(Meter, { kind: 'five_hour', value: 62, own: 4.2, label: '5-hour limit', valueText: '62%, this session 4.2%' }), el)
    expect(el.querySelector<HTMLElement>('.meter-fill')!.style.width).toBe('62%')
    const own = el.querySelector<HTMLElement>('.meter-own')!
    expect(parseFloat(own.style.width)).toBeCloseTo((4.2 / 62) * 100, 4)
    const m = el.querySelector('.meter')!
    expect([m.getAttribute('role'), m.getAttribute('aria-valuenow'), m.getAttribute('aria-valuetext')]).toEqual(['meter', '62', '62%, this session 4.2%'])
  })
  it('no own segment when the share is unknown or zero', () => {
    const el = document.createElement('div')
    cleanup = render(() => createComponent(Meter, { kind: 'seven_day', value: 41 }), el)
    expect(el.querySelector('.meter-own')).toBeNull()
  })
})

describe('StatusStrip', () => {
  it('renders nothing and sets no --status-h without a status', () => {
    const m = mount(null)
    cleanup = m.dispose
    expect(document.querySelector('.status-strip')).toBeNull()
    expect(document.documentElement.style.getPropertyValue('--status-h')).toBe('')
  })

  it('the model label opens the details when no picker is registered', () => {
    const m = mount(status())
    cleanup = m.dispose
    const label = document.querySelector<HTMLButtonElement>('[data-testid=status-model]')!
    expect(label.getAttribute('aria-label')).toBe('Model: Opus 5.5, High. Opens the status details.')
    label.click()
    expect(statusOpen()).toBe(true)
    expect(document.querySelector('[data-testid=status-details]')).not.toBeNull()
    expect(document.querySelector('[data-testid=status-open]')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('the model label calls a registered picker, and its name says it changes the model', () => {
    const open = vi.fn(() => true)
    const off = registerModelPicker({ open, available: () => true })
    const m = mount(status())
    cleanup = () => { m.dispose(); off() }
    const label = document.querySelector<HTMLButtonElement>('[data-testid=status-model]')!
    expect(label.getAttribute('aria-label')).toBe('Model: Opus 5.5, High. Change…')
    label.click()
    expect(open).toHaveBeenCalledWith(label)
    expect(statusOpen()).toBe(false)
  })

  it('a registered picker that cannot act falls back to the details', () => {
    const open = vi.fn(() => false)
    const off = registerModelPicker({ open, available: () => false })
    const m = mount(status())
    cleanup = () => { m.dispose(); off() }
    document.querySelector<HTMLButtonElement>('[data-testid=status-model]')!.click()
    expect(open).not.toHaveBeenCalled()
    expect(statusOpen()).toBe(true)
  })

  it('the row button is named by the summary and controls the details', () => {
    const m = mount(status())
    cleanup = m.dispose
    const b = document.querySelector('[data-testid=status-open]')!
    expect(b.getAttribute('aria-label')).toBe('Opus 5.5, High. Context 50% of the auto-compact point. 5-hour limit 62%, this session 4.2%. Weekly limit 41%. Opens the status details.')
    expect(b.getAttribute('aria-controls')).toBe('status-details')
    expect(b.getAttribute('aria-expanded')).toBe('false')
    expect(document.querySelector('[data-testid=status-strip]')!.getAttribute('role')).toBe('group')
    expect(document.querySelector('[data-testid=status-live]')!.getAttribute('aria-live')).toBe('polite')
  })
})
