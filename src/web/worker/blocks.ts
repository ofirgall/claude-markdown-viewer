// Pure Markdown -> blocks logic (no worker globals), so it can be unit tested in node.
import { Marked, type Token, type Tokens } from 'marked'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import shell from 'highlight.js/lib/languages/shell'
import python from 'highlight.js/lib/languages/python'
import go from 'highlight.js/lib/languages/go'
import rust from 'highlight.js/lib/languages/rust'
import java from 'highlight.js/lib/languages/java'
import c from 'highlight.js/lib/languages/c'
import cpp from 'highlight.js/lib/languages/cpp'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import ini from 'highlight.js/lib/languages/ini'
import sql from 'highlight.js/lib/languages/sql'
import diff from 'highlight.js/lib/languages/diff'
import markdown from 'highlight.js/lib/languages/markdown'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import ruby from 'highlight.js/lib/languages/ruby'
import php from 'highlight.js/lib/languages/php'
import swift from 'highlight.js/lib/languages/swift'
import kotlin from 'highlight.js/lib/languages/kotlin'
import plaintext from 'highlight.js/lib/languages/plaintext'
import type { Block, BlockKind } from './protocol'

const LANGS: Record<string, Parameters<typeof hljs.registerLanguage>[1]> = {
  javascript, typescript, json, bash, shell, python, go, rust, java, c, cpp, css,
  xml, // also html
  yaml, toml: ini, sql, diff, markdown, dockerfile, ruby, php, swift, kotlin, plaintext,
}
for (const [name, def] of Object.entries(LANGS)) hljs.registerLanguage(name, def)
hljs.registerAliases(['html', 'xhtml', 'svg'], { languageName: 'xml' })
hljs.registerAliases(['text', 'txt'], { languageName: 'plaintext' })

const AUTO_MAX = 20000
const AUTO_SUBSET = Object.keys(LANGS).filter(l => l !== 'plaintext')

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Push a message's headings below the turn (##) and Claude (###) levels, leaving fences alone.
 * Mirrors demoteHeadings in hooks/register.tsx, including the `h-deep` marker past h6. */
export function demoteHeadings(text: string): string {
  let fence: string | undefined
  return text
    .split('\n')
    .map(line => {
      const open = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1]
      if (open) {
        if (!fence) fence = open
        else if (open[0] === fence[0] && open.length >= fence.length) fence = undefined
        return line
      }
      if (fence) return line
      const h = /^(\s{0,3})(#{1,6})(\s|$)/.exec(line)
      if (!h) return line
      const level = h[2]!.length + 3
      const rest = line.slice(h[0].length - h[3]!.length)
      if (level > 6) return `${h[1]}######${rest.trim() ? ` <span class="h-deep"></span>${rest.slice(1)}` : rest}`
      return `${h[1]}${'#'.repeat(level)}${rest}`
    })
    .join('\n')
}

/** Fast non-crypto 53-bit hash (two FNV-1a 32-bit lanes with different bases), base36. */
export function hashSource(s: string): string {
  let h1 = 0x811c9dc5
  let h2 = 0x9747b28c
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 0x01000193)
    h2 = Math.imul(h2 ^ ch, 0x01000193)
    h2 ^= h2 >>> 13
  }
  return ((h2 & 0x1fffff) * 4294967296 + (h1 >>> 0)).toString(36)
}

export function highlightCode(code: string, lang: string | undefined): string {
  if (lang && hljs.getLanguage(lang)) {
    return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
  }
  if (!lang && code.length < AUTO_MAX) {
    const r = hljs.highlightAuto(code, AUTO_SUBSET)
    if (r.relevance > 5) return r.value
  }
  return escapeHtml(code)
}

function codeHtml(body: string, highlighted: boolean, l: string | undefined, more?: string[]): string {
  const cls = [l ? `language-${escapeHtml(l)}` : '', highlighted ? 'hljs' : ''].filter(Boolean).join(' ')
  return `<pre><code${cls ? ` class="${cls}"` : ''}>${body}${more ? '' : '\n'}</code></pre>\n`
}

const CHUNK_MIN_LINES = 150
const CHUNK_LINES = 40

/** Split highlighted (or escaped) code HTML at line boundaries into fragments that each have
 * balanced `<span>`s (open ones are closed at the end of a fragment and reopened at the next). */
export function chunkCodeHtml(html: string, lines = CHUNK_LINES): string[] {
  const parts: string[] = []
  const open: string[] = []
  let start = 0
  let count = 0
  let prefix = ''
  const tag = /<(\/?)span\b[^>]*>|\n/g
  let m: RegExpExecArray | null
  while ((m = tag.exec(html))) {
    if (m[0] === '\n') {
      if (++count % lines === 0) {
        const end = m.index + 1
        parts.push(prefix + html.slice(start, end) + '</span>'.repeat(open.length))
        prefix = open.join('')
        start = end
      }
    } else if (m[1]) open.pop()
    else open.push(m[0])
  }
  parts.push(prefix + html.slice(start) + '\n')
  return parts
}

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }: Tokens.Code): string {
      const l = (lang ?? '').match(/^\S+/)?.[0]
      if (l === 'mermaid') {
        return `<div class="mermaid-block" data-source="${escapeHtml(text)}"></div>\n`
      }
      const body = highlightCode(text, l)
      return codeHtml(body, body !== escapeHtml(text), l)
    },
  },
})

function kindOf(t: Token): BlockKind {
  switch (t.type) {
    case 'code':
      return /^mermaid(\s|$)/.test((t as Tokens.Code).lang ?? '') ? 'mermaid' : 'code'
    case 'heading': return 'heading'
    case 'html': return 'html'
    case 'table': return 'table'
    case 'list': return 'list'
    case 'blockquote': return 'quote'
    case 'hr': return 'hr'
    default: return 'text'
  }
}

/** Split Markdown into top-level blocks, as [raw, token] pairs (blank-line `space` tokens dropped). */
export function splitBlocks(md: string): { raw: string; token: Token }[] {
  const out: { raw: string; token: Token }[] = []
  for (const token of marked.lexer(md)) {
    if (token.type === 'space') continue
    out.push({ raw: token.raw, token })
  }
  return out
}

/** Keys for a list of raw sources: content hash plus an occurrence index for repeats. */
export function blockKeys(raws: string[]): string[] {
  const seen = new Map<string, number>()
  return raws.map(raw => {
    const h = hashSource(raw)
    const n = seen.get(h) ?? 0
    seen.set(h, n + 1)
    return n ? `${h}.${n}` : h
  })
}

export interface BlockCache {
  get(key: string): Block | undefined
  set(key: string, v: Block): void
}

/** Bounded LRU by total html size. */
export class LruCache implements BlockCache {
  private map = new Map<string, Block>()
  private size = 0
  constructor(private maxBytes = 32 * 1024 * 1024, private maxEntries = 4000) {}
  get(key: string) {
    const v = this.map.get(key)
    if (v) {
      this.map.delete(key)
      this.map.set(key, v)
    }
    return v
  }
  set(key: string, v: Block) {
    const old = this.map.get(key)
    if (old) this.size -= old.html.length
    this.map.delete(key)
    this.map.set(key, v)
    this.size += v.html.length
    for (const k of this.map.keys()) {
      if (this.size <= this.maxBytes && this.map.size <= this.maxEntries) break
      if (k === key) continue
      this.size -= this.map.get(k)!.html.length
      this.map.delete(k)
    }
  }
  get count() { return this.map.size }
}

/** Render Markdown to keyed blocks. `cache` is keyed by the raw content hash (not the occurrence key). */
export function renderBlocks(md: string, opts: { demote: boolean }, cache?: BlockCache): Block[] {
  const src = opts.demote ? demoteHeadings(md) : md
  const parts = splitBlocks(src)
  const keys = blockKeys(parts.map(p => p.raw))
  return parts.map((p, i) => {
    const key = keys[i]!
    const ck = hashSource(p.raw) + ':' + p.raw.length
    const hit = cache?.get(ck)
    if (hit) return { ...hit, key }
    const kind = kindOf(p.token)
    let block: Block
    const tok = p.token as Tokens.Code
    if (kind === 'code' && tok.text.split('\n').length > CHUNK_MIN_LINES) {
      const l = (tok.lang ?? '').match(/^\S+/)?.[0]
      const body = highlightCode(tok.text, l)
      const [first = '', ...more] = chunkCodeHtml(body)
      block = { key: ck, kind, html: codeHtml(first, body !== escapeHtml(tok.text), l, more), more }
    } else {
      block = { key: ck, kind, html: marked.parser([p.token]) }
    }
    cache?.set(ck, block)
    return { ...block, key }
  })
}
