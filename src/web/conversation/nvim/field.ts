// The composer's textarea while nvim holds the text (composer-nvim D3, D4): it keeps the focus, name and IME, sends what
// happens to it and shows what nvim answers. It never edits its own value, but for the text being composed.
import type { NvimItem, NvimMode, NvimState } from '../../../shared/nvim-protocol'
import type { Edit } from '../complete/insert'
import type { Field } from '../field'
import { asKeys, keyAction, typing } from './keys'

export interface NvimLink {
  /** the newest state; null until nvim has started */
  state(): NvimState | null
  mode(): NvimMode
  push(item: NvimItem): void
  settle(): void | Promise<void>
  /** the composer's text, also while there is no state */
  text(): string
  /** show `s` as the composer's text */
  show(s: string): void
  /** a paste that is files is the composer's, to attach */
  isAttachment(data: DataTransfer | null): boolean
}

export interface NvimField extends Field {
  /** a new state: the textarea follows, unless it is composing */
  apply(s: NvimState): void
  detach(): void
}

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** The least `replace` that turns `old` into what completion wrote, around nvim's cursor, ending at its new caret. */
export function replaceFor(old: string, cursor: number, e: Edit): { from: number; to: number; text: string } {
  const next = e.text
  const max = Math.min(old.length, next.length)
  let p = 0
  while (p < max && old[p] === next[p]) p++
  let s = 0
  while (s < max - p && old[old.length - 1 - s] === next[next.length - 1 - s]) s++
  const split = (t: string, i: number) => i > 0 && i < t.length && (t.charCodeAt(i) & 0xfc00) === 0xdc00
  if (split(old, p)) p--
  if (split(old, old.length - s)) s--
  const from = Math.min(p, cursor)
  let to = Math.max(old.length - s, cursor)
  // a caret past the inserted text (it steps over a space that was there): take that in, within the line
  const past = old.length - (next.length - e.caret)
  if (past > to && !old.slice(cursor, past).includes('\n')) to = past
  return { from, to, text: next.slice(from, next.length - (old.length - to)) }
}

/** what a copy takes: the selection, with a line's end for linewise; a block as nvim says it, else (before 0.10) the marked cells */
export function copyText(s: NvimState | null): string {
  if (!s?.selection) return ''
  if (s.mode === 'visual-block') return s.selected ?? s.rows.flatMap(r => r.spans.filter(x => x.role === 'visual').map(x => r.text.slice(x.from, x.to))).join('\n')
  return s.text.slice(s.selection.from, s.selection.to) + (s.mode === 'visual-line' ? '\n' : '')
}

const visual = (m: NvimMode) => m.startsWith('visual') || m === 'select'

export function nvimField(el: HTMLTextAreaElement, link: NvimLink, mac = isMac): NvimField {
  let composing = false

  const key = (keys: string) => link.push({ t: 'key', keys })
  const inTyping = () => typing(link.mode(), !!link.state()?.blocking)
  /** typed or composed text that did not come as a key */
  function entered(data: string): void {
    if (!data) return
    // insert mode takes characters as keys, so mappings such as `jk` see them
    if (inTyping()) key(asKeys(data))
    else link.push({ t: 'text', text: data })
  }

  /** the textarea back to what nvim says */
  function restore(): void {
    if (composing) return
    const s = link.state()
    const t = s?.text ?? link.text()
    if (el.value !== t) el.value = t
    if (!s) return
    const from = s.selection?.from ?? s.cursor, to = s.selection?.to ?? s.cursor
    if (el.selectionStart !== from || el.selectionEnd !== to) el.setSelectionRange(from, to)
  }

  function command(name: 'copy' | 'selectAll' | 'undo' | 'redo'): void {
    const m = link.mode()
    if (name === 'copy') { const t = copyText(link.state()); if (t) void navigator.clipboard?.writeText(t).catch(() => {}); return }
    if (m === 'cmdline' || m === 'prompt') return
    if (name === 'selectAll') return key('<C-\\><C-N>ggVG')
    const act = name === 'undo' ? 'u' : '<C-r>'
    key(m === 'insert' || m === 'replace' ? `<C-o>${act}` : m === 'normal' ? act : `<Esc>${act}`)
  }

  function onBeforeInput(e: InputEvent): void {
    const type = e.inputType
    if (composing || /Composition/.test(type)) return
    e.preventDefault()
    if (type === 'insertText') entered(e.data ?? '')
    else if (type === 'insertReplacementText') {
      // press-and-hold accents and corrections: the range they replace, else the character before the cursor
      const data = e.data ?? e.dataTransfer?.getData('text/plain') ?? ''
      const s = link.state()
      if (!data || !s) return
      let from = el.selectionStart, to = el.selectionEnd
      const r = e.getTargetRanges?.()[0]
      if (r && r.startContainer === el) { from = r.startOffset; to = r.endOffset }
      if (from === to) from = Math.max(0, to - 1)
      link.push({ t: 'replace', from, to, text: data })
    } else if (type === 'insertLineBreak' || type === 'insertParagraph') key('<CR>')
    else if (type === 'deleteContentBackward') { if (inTyping()) key('<BS>') }
    else if (type === 'historyUndo') command('undo')
    else if (type === 'historyRedo') command('redo')
    else if (type === 'insertFromDrop' || type === 'insertFromPaste') {
      const t = e.data ?? e.dataTransfer?.getData('text/plain') ?? ''
      if (t) link.push({ t: 'paste', text: t })
    }
  }
  function onStart(): void { composing = true }
  function onEnd(e: CompositionEvent): void {
    composing = false
    const data = e.data
    if (!data) return restore() // cancelled
    // a dead key's quote or accent in normal mode is the command it names
    if (!inTyping() && /^[\x20-\x7e]$/.test(data)) key(asKeys(data))
    else link.push({ t: 'text', text: data })
  }
  function onPaste(e: ClipboardEvent): void {
    if (link.isAttachment(e.clipboardData)) return // the composer's own handler attaches it
    e.preventDefault()
    const t = e.clipboardData?.getData('text/plain')
    if (t) link.push({ t: 'paste', text: t })
  }
  function onCopy(e: ClipboardEvent): void {
    e.preventDefault()
    const t = copyText(link.state())
    if (!t) return
    e.clipboardData?.setData('text/plain', t)
    // to no register: it is on the clipboard
    if (e.type === 'cut' && visual(link.mode())) key('"_d')
  }
  // the browser's own selecting (double click, a keyboard of its own) is not nvim's
  const onSelect = () => { if (document.activeElement === el) restore() }

  const on = {
    beforeinput: onBeforeInput, compositionstart: onStart, compositionend: onEnd,
    paste: onPaste, copy: onCopy, cut: onCopy,
  } as unknown as Record<string, EventListener>
  for (const [k, f] of Object.entries(on)) el.addEventListener(k, f)
  document.addEventListener('selectionchange', onSelect)

  return {
    el,
    owns: true,
    text: () => link.state()?.text ?? link.text(),
    caret() {
      const s = link.state()
      if (!s || document.activeElement !== el || s.selection || (s.mode !== 'insert' && s.mode !== 'replace')) return null
      return s.cursor
    },
    edit(e) {
      const s = link.state()
      if (s) link.push({ t: 'replace', ...replaceFor(s.text, s.cursor, e) })
    },
    setAll(t) {
      if (t !== (link.state()?.text ?? null)) link.push({ t: 'set', text: t })
    },
    key(e) {
      const s = link.state()
      const a = keyAction(e, { mac, mode: link.mode(), blocking: !!s?.blocking, alt: s?.alt ?? { normal: [], insert: [], visual: [] } })
      if (a.do === 'page') return false
      if (a.do === 'browser') return true
      e.preventDefault()
      e.stopPropagation()
      if (a.do === 'send') key(a.keys)
      else command(a.name)
      return true
    },
    // whatever got into the textarea by itself goes again
    input: restore,
    grow() { el.style.height = ''; el.style.maxHeight = '' }, // the rows are nvim's, sized by the view
    settle: () => link.settle(),
    focus() {
      el.focus()
      link.push({ t: 'enter' })
    },
    apply(s) {
      if (composing) return
      link.show(s.text)
      restore()
    },
    detach() {
      for (const [k, f] of Object.entries(on)) el.removeEventListener(k, f)
      document.removeEventListener('selectionchange', onSelect)
      composing = false
    },
  }
}
