// The session's slash commands for the composer (composer-controls U10, D8): the catalogue, fetched with its ETag when the first
// `/` is typed and again when the list opens more than 30 s after the last fetch, and the client-side match.
import { createSignal } from 'solid-js'
import type { CommandEntry, CommandsAnswer } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'

export const MAX_ROWS = 50
export const REFETCH_MS = 30_000
/** after a 404 or 503 the catalogue is not asked for again for this long */
export const RETRY_MS = 30_000

/**
 * The commands matching `q`, in tiers, the catalogue's (the terminal's) order kept inside a tier:
 * the name starts with it; a part after `:` or `-` starts with it (`prop` finds `opsx:propose`); the name contains it; the description does.
 */
export function matchCommands(list: readonly CommandEntry[], q: string, max = MAX_ROWS): CommandEntry[] {
  const lq = q.toLowerCase()
  if (!lq) return list.slice(0, max)
  const tiers: CommandEntry[][] = [[], [], [], []]
  for (const c of list) {
    const n = c.name.toLowerCase()
    if (n.startsWith(lq)) tiers[0]!.push(c)
    else if (n.split(/[:-]/).slice(1).some(part => part.startsWith(lq))) tiers[1]!.push(c)
    else if (n.includes(lq)) tiers[2]!.push(c)
    else if (c.description.toLowerCase().includes(lq)) tiers[3]!.push(c)
  }
  return tiers.flat().slice(0, max)
}

/** The source tag of a row: none for a built-in, the plugin's name for a plugin command. */
export function sourceTag(c: CommandEntry): string {
  switch (c.source) {
    case 'builtin': return ''
    case 'plugin': return c.plugin || 'plugin'
    case 'mcp': return 'MCP'
    default: return 'user'
  }
}

/** The command a text names (`/name` or `/name args`), or null when it does not have the command form. */
export function commandName(text: string): string | null {
  const m = /^\/([^\s/]+)(?:\s|$)/.exec(text)
  return m ? m[1]! : null
}

export interface Catalog {
  /** the commands as last fetched; [] until then */
  list(): readonly CommandEntry[]
  /** a catalogue has been fetched (so an unknown name can be told apart from "not loaded yet") */
  loaded(): boolean
  /** fetch it when it was never fetched, or (when the list opens) is older than 30 s; with `If-None-Match` */
  ensure(opening?: boolean): Promise<void>
  find(name: string): CommandEntry | undefined
  reset(): void
}

export function createCatalog(transport: () => Transport | undefined, now: () => number = Date.now): Catalog {
  const [list, setList] = createSignal<readonly CommandEntry[]>([])
  const [loaded, setLoaded] = createSignal(false)
  let etag = ''
  let at = -Infinity
  let failedAt = -Infinity
  let inflight: Promise<void> | undefined
  let gen = 0
  const fetchIt = async (): Promise<void> => {
    const t = transport()
    if (!t) return
    const g = gen
    try {
      // reads of the session's controls carry X-MDP too (the daemon's guard; a host's transport adds its own credentials)
      const r = await t.fetch('commands', { headers: etag ? { 'x-mdp': '1', 'if-none-match': etag } : { 'x-mdp': '1' } })
      if (g !== gen) return
      if (r.status === 304) { at = now(); return }
      if (!r.ok) { failedAt = now(); return }
      const d = (await r.json()) as CommandsAnswer
      if (g !== gen) return
      etag = r.headers.get('etag') ?? (d.rev ? `"${d.rev}"` : '')
      at = now()
      setList(Array.isArray(d.commands) ? d.commands : [])
      setLoaded(true)
    } catch { if (g === gen) failedAt = now() }
  }
  return {
    list,
    loaded,
    ensure(opening = false) {
      if (inflight) return inflight
      const t = now()
      if (t - failedAt < RETRY_MS) return Promise.resolve()
      if (loaded() && !(opening && t - at > REFETCH_MS)) return Promise.resolve()
      inflight = fetchIt().finally(() => { inflight = undefined })
      return inflight
    },
    find: name => list().find(c => c.name === name),
    reset() { gen++; etag = ''; at = -Infinity; failedAt = -Infinity; inflight = undefined; setList([]); setLoaded(false) },
  }
}
