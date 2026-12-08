// Section heights: a measured cache keyed (n, rev, widthBucket) kept in sessionStorage, and an estimate
// for turns never measured (design D7). The estimate's unit costs are scaled by the measured/estimated
// ratio of the turns seen so far, so it converges as the reader scrolls.
import type { IndexTurn } from '../../../shared/model'

/** Unit costs in px at a ~900 px content width; see design.md D7 (Spike result). */
export const EST = { base: 60, promptLine: 26, perItem: 260, perCode: 180, perDiagram: 320 }

export interface Heights {
  /** cache hit, else the scaled estimate */
  get(t: IndexTurn): number
  /** true if `get` would be a measurement */
  has(t: IndexTurn): boolean
  estimate(t: IndexTurn): number
  set(t: IndexTurn, h: number): void
  /** the content width in px (changes the bucket, so cached heights of another width stop applying) */
  setWidth(px: number): void
  /** average height per item of a measured turn, for contain-intrinsic-size */
  perItem(t: IndexTurn): number | undefined
  flush(): void
}

const bucketOf = (w: number) => Math.round(w / 60) * 60

export function createHeights(sessionId: string, width: number, storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = safeSession()): Heights {
  const storeKey = `mdp:h:${sessionId}`
  let bucket = bucketOf(width)
  let w = width
  let cache: Record<string, number> = {}
  try { cache = JSON.parse(storage?.getItem(storeKey) ?? '{}') } catch { cache = {} }
  const key = (t: IndexTurn) => `${t.n}:${t.rev}:${bucket}`
  // measured / estimated, summed over the turns measured on this page at this width
  const samples = new Map<number, { m: number; e: number }>()
  let sumM = 0
  let sumE = 0

  const raw = (t: IndexTurn): number => {
    const cpl = Math.max(30, (w - 90) / 8.2)
    const lines = Math.min(4, Math.max(1, Math.ceil(t.prompt.length / cpl)))
    return EST.base + lines * EST.promptLine + t.items * EST.perItem + t.counts.code * EST.perCode + t.counts.diagrams * EST.perDiagram
  }
  const scale = () => (sumE > 0 ? Math.min(3, Math.max(0.35, sumM / sumE)) : 1)
  const estimate = (t: IndexTurn) => Math.round(raw(t) * scale())

  let timer: ReturnType<typeof setTimeout> | undefined
  const flush = () => {
    clearTimeout(timer)
    timer = undefined
    try { storage?.setItem(storeKey, JSON.stringify(cache)) } catch { /* quota or private mode */ }
  }

  return {
    estimate,
    has: t => cache[key(t)] !== undefined,
    get: t => cache[key(t)] ?? estimate(t),
    set(t, h) {
      if (!(h > 0)) return
      cache[key(t)] = Math.round(h * 10) / 10
      const prev = samples.get(t.n)
      if (prev) { sumM -= prev.m; sumE -= prev.e }
      const s = { m: h, e: raw(t) }
      samples.set(t.n, s)
      sumM += s.m
      sumE += s.e
      timer ??= setTimeout(flush, 600)
    },
    setWidth(px) {
      if (Math.abs(px - w) < 1) return
      w = px
      const b = bucketOf(px)
      if (b !== bucket) { bucket = b; samples.clear(); sumM = sumE = 0 }
    },
    perItem(t) {
      const h = cache[key(t)]
      return h === undefined ? undefined : Math.max(60, Math.round(h / Math.max(1, t.items)))
    },
    flush,
  }
}

function safeSession(): Storage | undefined {
  try { return sessionStorage } catch { return undefined }
}
