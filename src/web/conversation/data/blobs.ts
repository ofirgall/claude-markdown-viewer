// Tool inputs and outputs are content-addressed blobs: GET <session API>/blob/<hash>[?full=1].
import type { Transport } from './transport'
// The daemon cuts a big blob and says so in X-Mdp-Truncated (the full size in bytes).

export interface BlobText {
  text: string
  /** the blob's full size in bytes when `text` is only its start, else null */
  truncated: number | null
}

const MAX_CACHED = 200
const MAX_PARALLEL = 4
const cache = new Map<string, BlobText>() // immutable by hash: only evicted for size
const inflight = new Map<string, Promise<BlobText>>()
const waiting: (() => void)[] = []
let running = 0

function pump(): void {
  while (running < MAX_PARALLEL && waiting.length) { running++; waiting.shift()!() }
}

export function fetchBlob(transport: Transport, session: string, hash: string, full = false): Promise<BlobText> {
  const key = `${session}/${hash}/${full ? 1 : 0}`
  const hit = cache.get(key)
  if (hit) return Promise.resolve(hit)
  let p = inflight.get(key)
  if (p) return p
  p = new Promise<BlobText>((resolve, reject) => {
    waiting.push(() => {
      transport.fetch(`blob/${hash}${full ? '?full=1' : ''}`)
        .then(async r => {
          if (!r.ok) throw new Error(`blob ${r.status}`)
          const t = r.headers.get('x-mdp-truncated')
          return { text: await r.text(), truncated: t ? Number(t) || null : null } satisfies BlobText
        })
        .then(b => {
          cache.set(key, b)
          if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value!)
          resolve(b)
        }, reject)
        .finally(() => { running--; inflight.delete(key); pump() })
    })
    pump()
  })
  inflight.set(key, p)
  return p
}
