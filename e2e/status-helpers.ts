// The session status for the e2e specs (session-status): a full report as the mod sends it, posted to the test daemon's socket
// with DaemonHandle.status(). `configDir` must be an existing absolute directory: the daemon keeps the usage ledger there.
import type { DaemonHandle } from './daemon'

export const MIN = 60_000
export const iso = (msFromNow: number): string => new Date(Date.now() + msFromNow).toISOString()
export const EMAIL = 'me@example.com'

/** Opus 5.5, Thinking, Fast, High, 300K; 112400 of 267000 tokens (42%); 5h 62% (resets in 2h 14m), weekly 41%; $1.234; the email. */
export function statusReport(configDir: string, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    configDir,
    at: Date.now(),
    model: { id: 'claude-opus-5-5', name: 'Opus 5.5' },
    thinking: true,
    fast: true,
    effort: 'high',
    context: { tokens: 112_400, window: 1_000_000 },
    compact: { window: 300_000, threshold: 267_000, enabled: true },
    rateLimits: [
      { kind: 'five_hour', percentUsed: 62, resetsAt: iso((2 * 60 + 14) * MIN + 30_000) },
      { kind: 'seven_day', percentUsed: 41, resetsAt: iso(3 * 24 * 60 * MIN) },
    ],
    cost: { usd: 1.234 },
    email: EMAIL,
    ...over,
  }
}

/** Post a status for `session` and fail loudly on anything but 200. */
export async function postStatus(d: DaemonHandle, session: string, report: Record<string, unknown>): Promise<void> {
  const r = await d.status(session, report)
  if (r.status !== 200) throw new Error(`POST /status answered ${r.status}: ${JSON.stringify(r.body)}`)
}

/** The relative luminance contrast of two `rgb()` colours (WCAG 2). */
export function contrast(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map(v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x! + 0.05) / (y! + 0.05)
}
