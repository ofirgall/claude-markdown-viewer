// Main-thread side of the Markdown worker: request client + keyed, sanitized block insertion.
import DOMPurify from 'dompurify'
import type { Block, DiffRequest, MdRequest, WorkerResponse } from '../worker/protocol'
import { addAnchors, enhanceBlock } from './enhance'
import { attachDiagram } from '../diagrams'

export type { Block, BlockKind } from '../worker/protocol'

export interface RenderOpts {
  /** push the message's headings below the turn level (the daemon stores raw Markdown) */
  demote: boolean
}

let worker: Worker | undefined
let nextId = 1
const pending = new Map<number, { resolve: (b: any) => void; reject: (e: Error) => void }>()

function getWorker(): Worker {
  if (worker) return worker
  const w = new Worker(new URL('../worker/md.worker.ts', import.meta.url), { type: 'module' })
  w.onmessage = (e: MessageEvent<WorkerResponse>) => {
    const p = pending.get(e.data.id)
    if (!p) return
    pending.delete(e.data.id)
    if (e.data.error) p.reject(new Error(e.data.error))
    else p.resolve(e.data.kind === 'diff' ? e.data.rows : e.data.blocks)
  }
  w.onerror = ev => {
    for (const p of pending.values()) p.reject(new Error(ev.message || 'markdown worker failed'))
    pending.clear()
    worker = undefined
  }
  worker = w
  return w
}

/** Stop the worker (the embed's unmount); a later render starts a new one. Renders in flight are rejected. */
export function disposeWorker(): void {
  worker?.terminate()
  worker = undefined
  for (const p of pending.values()) p.reject(new Error('markdown worker stopped'))
  pending.clear()
}

/** Render Markdown to keyed HTML blocks in the shared worker. */
export function renderMarkdown(md: string, opts: RenderOpts = { demote: false }): Promise<Block[]> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    const req: MdRequest = { id, md, opts }
    getWorker().postMessage(req)
  })
}

/**
 * Highlight a file's hunks in the shared worker (change-review U8): per hunk, per line of its `lines`, the code cell's HTML
 * (unsanitized: insert it through `sanitizeHtml`) or null. A caller that no longer wants the answer just ignores it.
 */
export function highlightDiffRows(hunks: DiffRequest['hunks'], lang: string | undefined, maxRows?: number): Promise<(string | null)[][]> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    // plain copies: the review's hunks may be store proxies, which postMessage cannot clone
    const plain = hunks.map(h => ({ oldStart: h.oldStart, oldLines: h.oldLines, newStart: h.newStart, newLines: h.newLines, lines: [...h.lines] }))
    const req: DiffRequest = { kind: 'diff', id, hunks: plain, ...(lang ? { lang } : {}), ...(maxRows !== undefined ? { maxRows } : {}) }
    getWorker().postMessage(req)
  })
}

/** DOMPurify, as every worker answer is inserted. */
export const sanitizeHtml = (html: string): string => DOMPurify.sanitize(html)

const KEY_ATTR = 'data-key'
const MERMAID_TITLE_BLOCKS = new Set(['heading'])

function sanitizeChunk(html: string): string {
  return DOMPurify.sanitize(html)
}

/** the `<code>` that receives a long block's remaining fragments */
function moreTarget(el: Element): Element | null {
  return el.querySelector('pre > code')
}

function createBlockEl(doc: Document, b: Block): HTMLElement {
  const el = doc.createElement('div')
  el.className = 'md-block'
  el.setAttribute(KEY_ATTR, b.key)
  el.dataset.kind = b.kind
  // SAFE_FOR_XML would drop data-source whenever a diagram contains `-->`; the placeholder's
  // attribute is escaped by the worker and everything else is still sanitized.
  el.innerHTML = DOMPurify.sanitize(b.html, b.kind === 'mermaid' ? { SAFE_FOR_XML: false } : {})
  enhanceBlock(el)
  return el
}

function appendMore(el: HTMLElement, more: string[], from: number, to: number): void {
  const code = moreTarget(el)
  if (!code) return
  for (let i = from; i < to; i++) code.insertAdjacentHTML('beforeend', sanitizeChunk(more[i]!))
}

/** Keyed diff of `container`'s blocks against `blocks`: nodes whose key is unchanged are kept
 * (same DOM node, same order position when possible), new blocks are sanitized and inserted,
 * gone ones are removed. Each block lives in a `display: contents` wrapper `div.md-block[data-key]`.
 * Returns the node for each block, in order. */
export function insertBlocks(container: Element, blocks: readonly Block[]): HTMLElement[] {
  const doc = container.ownerDocument
  const existing = new Map<string, HTMLElement>()
  for (const child of Array.from(container.children)) {
    const k = child.getAttribute(KEY_ATTR)
    if (k !== null) existing.set(k, child as HTMLElement)
  }
  const nodes: HTMLElement[] = []
  const wanted = new Set<string>()
  for (const b of blocks) {
    wanted.add(b.key)
    let el = existing.get(b.key)
    if (!el) {
      el = createBlockEl(doc, b)
      if (b.more) appendMore(el, b.more, 0, b.more.length)
    }
    nodes.push(el)
  }
  for (const [k, el] of existing) if (!wanted.has(k)) el.remove()
  // place in order, moving only what is out of place
  let cursor: ChildNode | null = container.firstChild
  for (const el of nodes) {
    if (el === cursor) cursor = cursor.nextSibling
    else container.insertBefore(el, cursor)
  }
  finish(container, nodes, blocks)
  return nodes
}

/** As insertBlocks, but yields to the event loop between blocks once `budgetMs` of work is spent,
 * so a long turn never holds the main thread for a long task. */
export async function insertBlocksAsync(
  container: Element,
  blocks: readonly Block[],
  budgetMs = 6,
): Promise<HTMLElement[]> {
  const doc = container.ownerDocument
  const existing = new Map<string, HTMLElement>()
  for (const child of Array.from(container.children)) {
    const k = child.getAttribute(KEY_ATTR)
    if (k !== null) existing.set(k, child as HTMLElement)
  }
  const wanted = new Set(blocks.map(b => b.key))
  for (const [k, el] of existing) if (!wanted.has(k)) el.remove()
  const nodes: HTMLElement[] = []
  let cursor: ChildNode | null = container.firstChild
  let t0 = performance.now()
  for (const b of blocks) {
    if (performance.now() - t0 > budgetMs) {
      await nextFrame()
      t0 = performance.now()
    }
    let el = existing.get(b.key)
    const fresh = !el
    if (!el) el = createBlockEl(doc, b)
    nodes.push(el)
    if (el === cursor) cursor = cursor.nextSibling
    else container.insertBefore(el, cursor)
    if (fresh && b.more) {
      // long code block: append its remaining fragments within the frame budget
      let i = 0
      while (i < b.more.length) {
        if (performance.now() - t0 > budgetMs) {
          await nextFrame()
          t0 = performance.now()
        }
        appendMore(el, b.more, i, i + 1)
        i++
      }
    }
  }
  finish(container, nodes, blocks)
  return nodes
}

function nextFrame(): Promise<void> {
  return new Promise(r => requestAnimationFrame(() => r()))
}

function headingText(h: Element): string {
  return Array.from(h.childNodes)
    .filter(n => !(n instanceof Element && n.classList.contains('anchor-link')))
    .map(n => n.textContent ?? '')
    .join('')
    .trim()
}

function finish(container: Element, nodes: HTMLElement[], blocks: readonly Block[]): void {
  addAnchors(container, container.ownerDocument)
  // each diagram is titled by the closest heading before it
  let last = ''
  nodes.forEach((el, i) => {
    const kind = blocks[i]!.kind
    if (MERMAID_TITLE_BLOCKS.has(kind)) {
      const h = el.querySelector('h1,h2,h3,h4,h5,h6')
      last = h ? headingText(h) : ''
    } else if (kind === 'mermaid') {
      const m = el.querySelector<HTMLElement>('.mermaid-block')
      if (m) {
        if (last) m.dataset.title = last
        else delete m.dataset.title
        attachDiagram(m)
      }
    }
  })
}
