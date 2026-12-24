// The keys of cursor mode as a state machine (D4): count, optional `y`, count, motion or object. It only reads keys: what a
// command does, and the labels that show while `y` waits (D9), are the caller's.
import type { CharMotion, Motion, MotionSpec } from './motions'
import type { ObjectName, ObjectSpec } from './objects'

export type Mode = 'cursor' | 'visual' | 'line'
export type RowMotion = 'j' | 'k' | '0' | '^' | '$' | 'H' | 'M' | 'L'

export type Command =
  | ({ type: 'motion'; yank: boolean } & MotionSpec)
  /** a motion over rows on screen (rows.ts) */
  | { type: 'row'; motion: RowMotion; count?: number; yank: boolean }
  | ({ type: 'object'; yank: boolean } & ObjectSpec)
  | { type: 'yankLine'; count: number }
  /** `y` on a selection */
  | { type: 'yank' }
  | { type: 'visual'; kind: 'char' | 'line' }
  | { type: 'swap' }
  | { type: 'reselect' }
  /** `Esc` with a command unfinished drops it; otherwise it is `escape` */
  | { type: 'cancel' }
  | { type: 'escape' }
  | { type: 'search' }
  | { type: 'searchStep'; dir: 1 | -1 }
  /** `]` and `[`: the next code block or hunk */
  | { type: 'step'; dir: 1 | -1 }
  | { type: 'enter' }
  | { type: 'composer' }
  /** `a` with nothing pending or selected */
  | { type: 'labels' }
  /** `aa` or `Enter` with a selection (D10) */
  | { type: 'annotate' }
  | { type: 'scroll'; size: 'half' | 'page'; dir: 1 | -1 }

export type Result = { type: 'pending' } | { type: 'command'; command: Command } | { type: 'none' }

export interface Key { key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean }

export interface Grammar {
  /** the keys typed of an unfinished command, for the indicator */
  readonly pending: string
  key(k: Key, mode: Mode): Result
  reset(): void
}

const ROWS = ['j', 'k', '0', '^', '$', 'H', 'M', 'L']
const MOTIONS = ['h', 'l', 'w', 'b', 'e', 'W', 'B', 'E', '%', '{', '}', 'G']
const FINDS = ['f', 'F', 't', 'T']
const ARROWS: Record<string, string> = { ArrowLeft: 'h', ArrowRight: 'l', ArrowUp: 'k', ArrowDown: 'j' }
const OBJECTS: Record<string, ObjectName> = {
  w: 'w', W: 'W', s: 's', p: 'p', '"': '"', "'": "'", '`': '`',
  '(': '(', ')': '(', b: '(', '[': '[', ']': '[', '{': '{', '}': '{', B: '{', '<': '<', '>': '<',
}
const SCROLLS: Record<string, ['half' | 'page', 1 | -1]> = { d: ['half', 1], u: ['half', -1], f: ['page', 1], b: ['page', -1] }
const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'AltGraph', 'Dead']

/** Every key that can follow `y`: no label after `y` may start with one (D9). */
export const AFTER_Y: ReadonlySet<string> = new Set([
  ...'123456789', ...ROWS, ...MOTIONS, ...FINDS, ';', ',', 'g', 'y', 'i', 'a', 'Escape', ...Object.keys(ARROWS),
])

const REVERSE: Record<CharMotion, CharMotion> = { f: 'F', F: 'f', t: 'T', T: 't' }

export function createGrammar(): Grammar {
  let typed = ''
  let count1 = '', count2 = ''
  let yank = false
  let prefix = '' // g, f F t T, or i a
  let last: { motion: CharMotion; char: string } | undefined

  const reset = () => { typed = count1 = count2 = prefix = ''; yank = false }
  const count = (): number | undefined => (count1 || count2 ? Number(count1 || 1) * Number(count2 || 1) : undefined)
  const done = (command: Command): Result => { reset(); return { type: 'command', command } }
  const none = (): Result => { reset(); return { type: 'none' } }
  const wait = (key: string): Result => { typed += key; return { type: 'pending' } }
  const counted = () => { const n = count(); return n === undefined ? {} : { count: n } }
  const move = (motion: Motion, more: Partial<MotionSpec> = {}) => done({ type: 'motion', motion, yank, ...counted(), ...more })

  function key(k: Key, mode: Mode): Result {
    if (MODIFIERS.includes(k.key)) return { type: 'none' }
    if (k.metaKey || k.altKey) return none()
    if (k.ctrlKey) {
      const s = SCROLLS[k.key.toLowerCase()]
      return s ? done({ type: 'scroll', size: s[0], dir: s[1] }) : none()
    }
    if (k.key === 'Escape') return done({ type: typed ? 'cancel' : 'escape' })
    const visual = mode !== 'cursor'

    if (prefix && FINDS.includes(prefix)) {
      if ([...k.key].length !== 1) return none()
      last = { motion: prefix as CharMotion, char: k.key }
      return move(last.motion, { char: k.key })
    }
    if (prefix === 'i' || prefix === 'a') {
      if (prefix === 'a' && k.key === 'a' && visual && !yank) return done({ type: 'annotate' })
      const object = OBJECTS[k.key]
      return object ? done({ type: 'object', object, around: prefix === 'a', yank, ...counted() }) : none()
    }
    const ch = ARROWS[k.key] ?? k.key
    if (prefix === 'g') {
      if (ch === 'g') return move('gg')
      if (ch === 'e') return move('ge')
      if (ch === 'v' && !yank) return done({ type: 'reselect' })
      return none()
    }
    // `0` is a digit only inside a count
    if (/^[1-9]$/.test(ch) || (ch === '0' && (yank ? count2 : count1))) {
      if (yank) count2 += ch; else count1 += ch
      return wait(ch)
    }
    if (ROWS.includes(ch)) return done({ type: 'row', motion: ch as RowMotion, yank, ...counted() })
    if (MOTIONS.includes(ch)) return move(ch as Motion)
    if (FINDS.includes(ch) || ch === 'g') { prefix = ch; return wait(ch) }
    if (ch === ';' || ch === ',') {
      if (!last) return none()
      return move(ch === ';' ? last.motion : REVERSE[last.motion], { char: last.char, repeat: true })
    }
    if ((ch === 'i' || ch === 'a') && (yank || visual)) { prefix = ch; return wait(ch) }
    if (ch === 'y') {
      if (yank) return done({ type: 'yankLine', count: count() ?? 1 })
      if (visual) return done({ type: 'yank' })
      yank = true
      return wait(ch)
    }
    // nothing else follows `y`
    if (yank) return none()
    const n = count() ?? 1
    switch (ch) {
      case 'v': return done({ type: 'visual', kind: 'char' })
      case 'V': return done({ type: 'visual', kind: 'line' })
      case 'o': return visual ? done({ type: 'swap' }) : none()
      case '/': return done({ type: 'search' })
      case 'n': return done({ type: 'searchStep', dir: 1 })
      case 'N': return done({ type: 'searchStep', dir: -1 })
      case ']': return done({ type: 'step', dir: 1 })
      case '[': return done({ type: 'step', dir: -1 })
      case 'Enter': return done({ type: visual ? 'annotate' : 'enter' })
      case 'i': return n === 1 && !typed ? done({ type: 'composer' }) : none()
      case 'a': return typed ? none() : done({ type: 'labels' })
      default: return none()
    }
  }

  return { get pending() { return typed }, key, reset }
}
