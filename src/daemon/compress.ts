// Response helper: ETag/304, cache headers and gzip/brotli (design D5).
import type http from 'node:http'
import crypto from 'node:crypto'
import zlib from 'node:zlib'
import { promisify } from 'node:util'

const gzip = promisify(zlib.gzip)
const brotli = promisify(zlib.brotliCompress)

export const MIN_COMPRESS = 1024
export const IMMUTABLE = 'public, max-age=31536000, immutable'

export interface Reply {
  status?: number
  type: string
  body: string | Buffer
  cache: string
  etag?: string
  headers?: Record<string, string>
  /** false for already-compressed formats */
  compress?: boolean
}

export const etagOf = (data: string | Buffer) => `"${crypto.createHash('sha1').update(data).digest('hex')}"`

function matches(header: string | undefined, etag: string): boolean {
  if (!header) return false
  return header.split(',').some(p => { const t = p.trim().replace(/^W\//, ''); return t === '*' || t === etag })
}

function pick(accept: string | undefined): 'br' | 'gzip' | null {
  if (!accept) return null
  const ok = (name: string) => new RegExp(`(^|[\\s,])${name}\\s*(;\\s*q=(?!0(\\.0*)?(,|$)))?\\s*(,|$)`, 'i').test(accept)
  return ok('br') ? 'br' : ok('gzip') ? 'gzip' : null
}

export async function reply(req: http.IncomingMessage, res: http.ServerResponse, r: Reply): Promise<void> {
  const headers: Record<string, string | number> = { 'content-type': r.type, 'cache-control': r.cache, vary: 'Accept-Encoding', ...r.headers }
  if (r.etag) {
    headers.etag = r.etag
    if (matches(req.headers['if-none-match'] as string | undefined, r.etag)) {
      res.writeHead(304, headers)
      return void res.end()
    }
  }
  let body = typeof r.body === 'string' ? Buffer.from(r.body) : r.body
  const enc = r.compress === false || body.length < MIN_COMPRESS ? null : pick(req.headers['accept-encoding'] as string | undefined)
  if (enc) {
    body = enc === 'br'
      ? await brotli(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } })
      : await gzip(body)
    headers['content-encoding'] = enc
  }
  headers['content-length'] = body.length
  res.writeHead(r.status ?? 200, headers)
  res.end(req.method === 'HEAD' ? undefined : body)
}
