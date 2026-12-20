// The auto-compact threshold, resolved the way the user's status line script does (session-status D2). Pure: the mod
// passes the settings layers and env it reads; the daemon only ever receives the result.
//
//   window    = min(model window, autoCompactWindow)   (env > settings layers > model window)
//   effective = window - 20000
//   threshold = effective - 13000, or min(effective * CLAUDE_AUTOCOMPACT_PCT_OVERRIDE / 100, effective - 13000)

export interface CompactInput {
  /** the model's full id, as the engine names it (`claude-opus-5-5`, possibly with a `[1m]` suffix) */
  modelId: string
  /** the model's context window in tokens; 0 when unknown */
  modelWindow: number
  /** settings read per source, in rising precedence: user, project, local, flag, policy */
  layers: readonly Record<string, unknown>[]
  env: { CLAUDE_CODE_AUTO_COMPACT_WINDOW?: string | undefined; CLAUDE_AUTOCOMPACT_PCT_OVERRIDE?: string | undefined }
}

export interface CompactResult {
  /** the window auto-compact counts from; the model's window when auto-compact is off */
  window: number
  /** the token count at which Claude Code compacts; null when auto-compact is off */
  threshold: number | null
  enabled: boolean
}

const RESERVED = 20_000
const BUFFER = 13_000
const MIN_WINDOW = 100_000
const MAX_WINDOW = 1_000_000

/** `parse_tokens` of the script: "200000", "200k", "1m", a bare 200 meaning 200k; `auto`/`default`/`reset`/`unset` and anything else mean none. Clamped to 100k–1M. */
export function parseTokens(raw: unknown): number | undefined {
  const s = String(raw).toLowerCase().replace(/[ _,]/g, '')
  if (s === '' || s === 'auto' || s === 'default' || s === 'reset' || s === 'unset') return undefined
  let n: number
  let m: RegExpExecArray | null
  if ((m = /^([0-9]+(?:\.[0-9]+)?)k$/.exec(s))) n = Number(m[1]) * 1000
  else if ((m = /^([0-9]+(?:\.[0-9]+)?)m$/.exec(s))) n = Number(m[1]) * 1_000_000
  else if (/^[0-9]+$/.test(s)) { n = Number(s); if (n <= 1000) n *= 1000 }
  else return undefined
  if (n < MIN_WINDOW) n = MIN_WINDOW
  if (n > MAX_WINDOW) n = MAX_WINDOW
  return Math.trunc(n)
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
// jq's `//` skips null and false; the script then keeps a non-empty value
const present = (v: unknown): v is NonNullable<unknown> => v !== null && v !== undefined && v !== false

export function resolveCompact(i: CompactInput): CompactResult {
  const key = i.modelId.replace(/\[.*$/, '') // ${model_id%%\[*}
  let raw = ''
  let enabledRaw = 'true'
  for (const layer of i.layers) {
    const ms = isObj(layer.modelSettings) ? layer.modelSettings : {}
    const per = (k: string) => (isObj(ms[k]) ? (ms[k] as Record<string, unknown>).autoCompactWindow : undefined)
    // within a layer the model's own setting beats the top-level one; a later layer beats an earlier one
    const v = [per(i.modelId), per(key), layer.autoCompactWindow].find(present)
    if (v !== undefined && String(v) !== '') raw = String(v)
    if ('autoCompactEnabled' in layer) enabledRaw = String(layer.autoCompactEnabled)
  }
  if (i.env.CLAUDE_CODE_AUTO_COMPACT_WINDOW) raw = i.env.CLAUDE_CODE_AUTO_COMPACT_WINDOW

  const modelWindow = Number.isFinite(i.modelWindow) && i.modelWindow > 0 ? Math.trunc(i.modelWindow) : 0
  let window = modelWindow
  const set = parseTokens(raw)
  if (set !== undefined && (window === 0 || set < window)) window = set

  const effective = window - RESERVED
  let threshold = effective - BUFFER
  const pct = i.env.CLAUDE_AUTOCOMPACT_PCT_OVERRIDE
  if (pct !== undefined && /^[0-9]+(\.[0-9]+)?$/.test(pct)) {
    const p = Number(pct)
    if (p > 0 && p <= 100) { const x = Math.trunc(effective * p / 100); if (x < threshold) threshold = x }
  }
  if (enabledRaw === 'false') return { window: modelWindow, threshold: null, enabled: false }
  if (threshold <= 0) return { window, threshold: null, enabled: false }
  return { window, threshold, enabled: true }
}
