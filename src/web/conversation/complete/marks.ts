// Which characters of a path a query matched, for the highlight in a file row (composer-controls U11). The daemon ranks; the page
// only marks, with the daemon's preference: the base name first, then the whole path. Pure.

export interface PathParts {
  /** the base name (a directory's with its trailing `/`) */
  name: string
  /** the directory it is in, with its trailing `/`, or '' at the top */
  dir: string
  /** indices into `name` that the query matched */
  nameMarks: number[]
  /** indices into `dir` that the query matched (when the base name alone did not hold the query) */
  dirMarks: number[]
}

/** Indices of `q` in `s` as a case-insensitive subsequence, preferring one contiguous run; null when it does not match. */
export function subsequence(s: string, q: string): number[] | null {
  if (!q) return []
  const ls = s.toLowerCase(), lq = q.toLowerCase()
  const at = ls.indexOf(lq)
  if (at >= 0) return Array.from({ length: lq.length }, (_, i) => at + i)
  const out: number[] = []
  let j = 0
  for (let i = 0; i < ls.length && j < lq.length; i++) if (ls[i] === lq[j]) { out.push(i); j++ }
  return j === lq.length ? out : null
}

export function splitPath(path: string, isDir = false): { name: string; dir: string } {
  const p = path.replace(/\/+$/, '')
  const cut = p.lastIndexOf('/')
  return { name: p.slice(cut + 1) + (isDir ? '/' : ''), dir: cut >= 0 ? p.slice(0, cut + 1) : '' }
}

/** The row's parts and marks for `query` (`@` already stripped; a query that walks into a directory matches the whole path). */
export function marks(path: string, query: string, isDir = false): PathParts {
  const { name, dir } = splitPath(path, isDir)
  const q = query.replace(/^"/, '')
  const inName = subsequence(name.replace(/\/$/, ''), q)
  if (inName) return { name, dir, nameMarks: inName, dirMarks: [] }
  const full = dir + name.replace(/\/$/, '')
  const all = subsequence(full, q) ?? []
  return { name, dir, nameMarks: all.filter(i => i >= dir.length).map(i => i - dir.length), dirMarks: all.filter(i => i < dir.length) }
}
