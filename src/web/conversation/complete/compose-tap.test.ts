// The rule behind a chip tapped while the keyboard composes (composer-sources D7), on its own.
import { describe, expect, it } from 'vitest'
import { createComposeTap, type Tap } from './compose-tap'

const tap: Tap = { before: 'rename que', edit: { text: 'rename queryIndex', caret: 17 }, from: 7, typed: 'que' }
const armed = () => { const c = createComposeTap(); c.start(); c.arm(tap); return c }

describe('a tap while composing', () => {
  it.each([
    ['the old text is back', 'rename que'],
    ['the old letters follow the chosen word', 'rename queryIndexque'],
  ])('writes the edit once more when %s', (_, value) => {
    const c = armed()
    c.input(value, 'insertCompositionText')
    c.changed(value)
    expect(c.end(value, 'que')).toEqual(tap.edit)
    expect(c.end(value, 'que')).toBeUndefined() // once
  })

  it('writes it again when the old letters lie over the start of another word', () => {
    const c = createComposeTap()
    c.start()
    c.arm({ before: 'a qdp', edit: { text: 'a queueDepth', caret: 12 }, from: 2, typed: 'qdp' })
    expect(c.end('a qdpueDepth', 'qdp')?.text).toBe('a queueDepth')
  })

  it('leaves a text that holds, and anything it does not recognize', () => {
    for (const value of ['rename queryIndex', 'rename queryIndex ', 'rename query', '']) expect(armed().end(value, 'que')).toBeUndefined()
  })

  it.each([
    ['the reader types', (c: ReturnType<typeof armed>) => c.input('rename queryIndex ', 'insertText')],
    ['another composition starts', (c: ReturnType<typeof armed>) => c.start()],
    ['the field loses focus', (c: ReturnType<typeof armed>) => c.blur()],
    ['the prompt is sent', (c: ReturnType<typeof armed>) => c.drop()],
    ['the draft changes from elsewhere', (c: ReturnType<typeof armed>) => c.changed('their text')],
  ])('does nothing once %s', (_, happen) => {
    const c = armed()
    happen(c)
    expect(c.end('rename que', 'que')).toBeUndefined()
  })
})
