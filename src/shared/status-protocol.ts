// Session status (openspec session-status): the figures of the terminal status line, read from the engine by the mod
// and derived by the daemon. The mod sends a `StatusReport` (POST /status on the ingest socket); the daemon serves a
// `SessionStatus` in the session index and in the sticky SSE `status` event. Shared by the mod, the daemon and the pages.

/** one rate-limit window as the engine reports it (`$.session.usage().rateLimits`) */
export interface RateLimitReading {
  /** `five_hour`, `seven_day`, or another kind a gateway reports (`spend_limit`) */
  kind: string
  /** 0 to 100 (past it on an exceeded spend limit) */
  percentUsed: number
  /** when the window resets, an ISO 8601 time */
  resetsAt?: string
}

/** the git worktree the session works in, when it is not the one it started in (D1) */
export interface StatusWorktree {
  /** the worktree directory's name */
  name: string
  /** the worktree's git top level */
  path: string
  /** its branch; null when detached */
  branch: string | null
}

/** what the mod reports (D6): raw figures only, nothing derived */
export interface StatusReport {
  session: string
  /** the Claude configuration directory the session runs in (absolute); stays inside the daemon */
  configDir: string
  /** when the mod read the figures (ms since epoch) */
  at: number
  /** the main loop's model: its id as the engine names it, and a display name derived from it */
  model: { id: string; name: string }
  thinking?: boolean
  fast?: boolean
  /** the effort of the latest main-loop request; absent on a model without effort */
  effort?: string | number
  /** the latest response's input tokens (absent until one reports) and the model's window */
  context: { tokens?: number; window: number }
  /** the auto-compact window, the threshold at which Claude Code compacts (null when off) and whether it is on (D2) */
  compact: { window: number; threshold: number | null; enabled: boolean }
  rateLimits: RateLimitReading[]
  /** the session's estimated cost in US dollars; `hasUnknownPrice` when part of it was priced at another model's rates */
  cost?: { usd: number; hasUnknownPrice?: true }
  /** the signed-in account's email, when there is a login; never logged */
  email?: string
  worktree?: StatusWorktree
}

/** a rate-limit window as served: the account-freshest reading and this session's share of it */
export interface StatusLimit {
  kind: string
  percentUsed: number
  resetsAt?: string
  /** when this reading was taken (ms since epoch), by whichever session of the account read it last */
  readAt: number
  /** points of the window this session used: a number, or `null` while the ledger has not learned a rate; absent for kinds the ledger does not track */
  share?: number | null
}

/** what the daemon serves (D5, D6): the report without `configDir` and `session`, plus the derived figures */
export interface SessionStatus {
  /** when the mod read the figures (ms since epoch); the page decides what is old */
  at: number
  model: { id: string; name: string }
  thinking?: boolean
  fast?: boolean
  effort?: string | number
  context: {
    tokens?: number
    window: number
    /** tokens as a percentage of the auto-compact threshold (of the window when auto-compact is off), capped at 100; absent without tokens */
    fill?: number
  }
  compact: { window: number; threshold: number | null; enabled: boolean }
  limits: StatusLimit[]
  cost?: { usd: number; hasUnknownPrice?: true }
  email?: string
  worktree?: StatusWorktree
}

/** the limit kinds the ledger tracks a share for, and its keys */
export const LEDGER_KINDS = { five_hour: 's', seven_day: 'w' } as const

export const MAX_LIMITS = 8
export const MAX_STR = 200
export const MAX_EMAIL = 320
