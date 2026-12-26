// What a keydown is to the composer in vim mode (composer-nvim D3). Pure: no vim meaning here, only nvim's key names.
import type { NvimMode, NvimState } from '../../../shared/nvim-protocol'

/** the parts of a KeyboardEvent read here */
export interface KeyIn {
  key: string
  code: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
  shiftKey?: boolean
  isComposing?: boolean
  keyCode?: number
  getModifierState?(k: string): boolean
}
export interface KeyCtx {
  mac: boolean
  mode: NvimMode
  /** nvim waits for one more character */
  blocking: boolean
  alt: NvimState['alt']
}
export type KeyAction =
  /** to nvim; the browser's default is prevented */
  | { do: 'send'; keys: string }
  /** the page's: send, steer, stop */
  | { do: 'page' }
  /** a clipboard or history key of the page's platform, done by the field */
  | { do: 'command'; name: 'copy' | 'selectAll' | 'undo' | 'redo' }
  /** left to the browser: text (beforeinput), composition, native copy/cut/paste, its own shortcuts */
  | { do: 'browser' }

/** insert and replace mode: characters come from beforeinput, so that dead keys and press-and-hold work */
export const typing = (mode: NvimMode, blocking: boolean): boolean => !blocking && (mode === 'insert' || mode === 'replace')

const NAMED: Record<string, string> = {
  Escape: 'Esc', Enter: 'CR', Tab: 'Tab', Backspace: 'BS', Delete: 'Del', Insert: 'Insert', Home: 'Home', End: 'End',
  PageUp: 'PageUp', PageDown: 'PageDown', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
}
const KEYPAD: Record<string, string> = {
  NumpadAdd: 'kPlus', NumpadSubtract: 'kMinus', NumpadMultiply: 'kMultiply', NumpadDivide: 'kDivide',
  NumpadDecimal: 'kPoint', NumpadComma: 'kComma', NumpadEqual: 'kEqual', NumpadEnter: 'kEnter',
}
/** the US layout's [plain, shifted] by `code`, for keys whose `key` is not the key's own (Alt, Ctrl in another script) */
const PUNCT: Record<string, [string, string]> = {
  Minus: ['-', '_'], Equal: ['=', '+'], BracketLeft: ['[', '{'], BracketRight: [']', '}'], Backslash: ['\\', '|'],
  Semicolon: [';', ':'], Quote: ["'", '"'], Backquote: ['`', '~'], Comma: [',', '<'], Period: ['.', '>'], Slash: ['/', '?'],
}
const DIGITS = ')!@#$%^&*('

function byCode(code: string, shift: boolean): string | undefined {
  if (/^Key[A-Z]$/.test(code)) return shift ? code[3] : code[3]!.toLowerCase()
  if (/^Digit\d$/.test(code)) return shift ? DIGITS[+code[5]!] : code[5]
  return PUNCT[code]?.[shift ? 1 : 0]
}

/** a character as nvim_input takes it inside or outside `<…>` */
const plain = (c: string): string => (c === '<' ? '<lt>' : c)
/** Characters typed or composed, as keys. */
export const asKeys = (s: string): string => s.replaceAll('<', '<lt>').replace(/\r\n?|\n/g, '<CR>')

function chord(mods: { c?: boolean; s?: boolean; m?: boolean }, name: string): string {
  const prefix = (mods.c ? 'C-' : '') + (mods.s ? 'S-' : '') + (mods.m ? 'M-' : '')
  if (!prefix) return name.length === 1 ? plain(name) : `<${name}>`
  return `<${prefix}${name === '<' ? 'lt' : name === '\\' ? 'Bslash' : name}>`
}

const printable = (key: string): boolean => [...key].length === 1

export function keyAction(e: KeyIn, x: KeyCtx): KeyAction {
  // Safari sends the key that committed a composition afterwards, with 229 only
  if (e.isComposing || e.keyCode === 229) return { do: 'browser' }
  const { key, code } = e
  const ctrl = !!e.ctrlKey, meta = !!e.metaKey, alt = !!e.altKey, shift = !!e.shiftKey
  if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'AltGraph', 'Fn'].includes(key)) return { do: 'browser' }
  // the page's own, in every mode: send, steer, stop
  if (key === 'Enter' && (ctrl || meta || (alt && !shift))) return { do: 'page' }
  if (key === '.' && (ctrl || meta) && !alt && !shift) return { do: 'page' }

  const letter = (printable(key) && /[a-z]/i.test(key) ? key : byCode(code, false) ?? key).toLowerCase()
  if (meta) {
    if (!x.mac || ctrl || alt) return { do: 'browser' }
    if (letter === 'z') return { do: 'command', name: shift ? 'redo' : 'undo' }
    if (letter === 'a' && !shift) return { do: 'command', name: 'selectAll' }
    // macOS text editing keys, which would otherwise move the textarea behind nvim's back
    const edit: Record<string, string> = { ArrowLeft: '<Home>', ArrowRight: '<End>', ArrowUp: '<C-Home>', ArrowDown: '<C-End>', ...(typing(x.mode, x.blocking) ? { Backspace: '<C-u>' } : {}) }
    if (edit[key]) return { do: 'send', keys: edit[key] }
    // C, X and V reach the field as copy, cut and paste events; the rest stays the browser's (reload, tabs, find)
    return { do: 'browser' }
  }
  if (!x.mac && ctrl && shift && !alt) {
    if (letter === 'c') return { do: 'command', name: 'copy' }
    if (letter === 'v') return { do: 'browser' }
  }
  // AltGr reports itself as Ctrl+Alt on Windows: it types
  if (e.getModifierState?.('AltGraph') && printable(key)) return typing(x.mode, x.blocking) ? { do: 'browser' } : { do: 'send', keys: plain(key) }

  const keypad = code.startsWith('Numpad') ? (/^Numpad\d$/.test(code) && /^\d$/.test(key) ? `k${key}` : KEYPAD[code]) : undefined
  const named = NAMED[key] ?? (/^F([1-9]|1\d|2[0-4])$/.test(key) ? key : undefined)

  if (alt) {
    const list = x.mode === 'insert' || x.mode === 'replace' || x.mode === 'cmdline' ? x.alt.insert : x.mode === 'normal' || x.mode === 'operator' ? x.alt.normal : x.alt.visual
    const base = named ?? (code === 'Space' ? 'Space' : byCode(code, shift) ?? (printable(key) ? key : undefined))
    if (!base) return { do: 'browser' }
    // nvim spells a mapping `<M-C-x>` or `<M-S-Tab>`; a shifted character is its own name
    const inner = (ctrl ? 'C-' : '') + (shift && (named || base === 'Space') ? 'S-' : '') + (ctrl ? base.toLowerCase() : base)
    if (list.includes(inner)) return { do: 'send', keys: chord({ c: ctrl, s: shift && (!!named || base === 'Space'), m: true }, base) }
    // not mapped: the key as the layout gives it
    if (named) return { do: 'send', keys: chord({ c: ctrl, s: shift }, named) }
    if (ctrl) return { do: 'send', keys: chord({ c: true, m: true }, base) }
    if (typing(x.mode, x.blocking) || !printable(key)) return { do: 'browser' }
    return { do: 'send', keys: plain(key) }
  }

  if (ctrl) {
    if (code === 'Space' || key === ' ') return { do: 'send', keys: '<C-Space>' }
    if (named) return { do: 'send', keys: chord({ c: true, s: shift }, named) }
    if (keypad) return { do: 'send', keys: chord({ c: true, s: shift }, keypad) }
    // by the key's place when the layout's character is not Latin
    const c = printable(key) && key.charCodeAt(0) < 128 ? key : byCode(code, shift)
    if (!c) return { do: 'browser' }
    return { do: 'send', keys: /[a-z]/i.test(c) ? chord({ c: true, s: shift }, c.toLowerCase()) : chord({ c: true }, c) }
  }

  if (named) return { do: 'send', keys: chord({ s: shift }, named) }
  if (!printable(key)) return { do: 'browser' } // Dead, Unidentified, Process, media keys
  if (typing(x.mode, x.blocking)) return { do: 'browser' }
  if (keypad) return { do: 'send', keys: chord({ s: shift }, keypad) }
  return { do: 'send', keys: plain(key) }
}
