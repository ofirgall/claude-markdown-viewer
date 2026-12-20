// Attachment bytes for display (prompt-attachments UI U11): `GET attachments/<id>` through the transport (never an
// <img src> pointing at the daemon, so the page and the embed share one path), kept as object URLs. At most 24 URLs
// live at once: the least recently used one is revoked when a 25th arrives, and `resetMedia()` (unmount) revokes all.
// Ids are content-addressed, so a cached entry never goes stale; one that answered 404 stays "missing" until reset.
import type { Transport } from '../data/transport'

export const MEDIA_MAX = 24

export type Media =
  | { state: 'ready'; url: string; blob: Blob }
  /** the daemon no longer stores it (retention, D6): show the name as unavailable */
  | { state: 'missing' }

const cache = new Map<string, { url: string; blob: Blob }>() // insertion order = recency (oldest first)
const missing = new Set<string>()
const inflight = new Map<string, Promise<Media>>()
let epoch = 0

function remember(id: string, blob: Blob): Media {
  const url = URL.createObjectURL(blob)
  cache.set(id, { url, blob })
  while (cache.size > MEDIA_MAX) {
    const [old, v] = cache.entries().next().value!
    cache.delete(old)
    URL.revokeObjectURL(v.url)
  }
  return { state: 'ready', url, blob }
}

/** What is cached for `id` right now (and marks it recently used), without a request. */
export function peekMedia(id: string): Media | undefined {
  if (missing.has(id)) return { state: 'missing' }
  const hit = cache.get(id)
  if (!hit) return undefined
  cache.delete(id)
  cache.set(id, hit)
  return { state: 'ready', ...hit }
}

/**
 * The attachment's bytes and an object URL for them. A `404` answers `missing`; any other failure (offline, `5xx`)
 * rejects, so a later call tries again. Concurrent calls for one id share the request.
 */
export function getMedia(transport: Transport, id: string): Promise<Media> {
  const hit = peekMedia(id)
  if (hit) return Promise.resolve(hit)
  const running = inflight.get(id)
  if (running) return running
  const at = epoch
  const p = transport.fetch(`attachments/${id}`)
    .then(async (r): Promise<Media> => {
      if (r.status === 404) {
        if (at === epoch) missing.add(id)
        return { state: 'missing' }
      }
      if (!r.ok) throw new Error(`attachment ${r.status}`)
      const blob = await r.blob()
      // a reset while this was in flight: hand the bytes over without caching a URL nobody would revoke
      if (at !== epoch) return { state: 'ready', url: URL.createObjectURL(blob), blob }
      return remember(id, blob)
    })
    .finally(() => { if (inflight.get(id) === p) inflight.delete(id) })
  inflight.set(id, p)
  return p
}

/** Revoke every object URL and forget everything (unmount, or a different session). */
export function resetMedia(): void {
  epoch++
  for (const v of cache.values()) URL.revokeObjectURL(v.url)
  cache.clear()
  missing.clear()
  inflight.clear()
}

/** For tests: how many object URLs are held. */
export const mediaSize = (): number => cache.size
