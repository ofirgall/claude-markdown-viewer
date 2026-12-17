import { describe, expect, it } from 'vitest'
import { scopeSelectorList } from './scope-css'

const S = '.mdp-embed'
describe('scopeSelectorList', () => {
  it('turns the document roots into the scope element, keeping what is attached to them', () => {
    expect(scopeSelectorList(':root', S)).toBe(S)
    expect(scopeSelectorList('html,body', S)).toBe(`${S},${S}`)
    expect(scopeSelectorList('body.turns-open #content', S)).toBe(`${S}.turns-open #content`)
    expect(scopeSelectorList('html.cv .turn-items>.assistant-msg', S)).toBe(`${S}.cv .turn-items>.assistant-msg`)
    expect(scopeSelectorList('body.layout-phone', S)).toBe(`${S}.layout-phone`)
  })
  it('keeps the theme attribute on the root', () => {
    expect(scopeSelectorList('[data-theme="light"]', S)).toBe(`${S}[data-theme="light"]`)
    expect(scopeSelectorList('[data-theme="light"] .md a', S)).toBe(`${S}[data-theme="light"] .md a`)
  })
  it('prefixes everything else, one by one', () => {
    expect(scopeSelectorList('header', S)).toBe(`${S} header`)
    expect(scopeSelectorList('.a, .b:not(.c, .d)', S)).toBe(`${S} .a,${S} .b:not(.c, .d)`)
    expect(scopeSelectorList('*,*::before,*::after', S)).toBe(`${S} *,${S} *::before,${S} *::after`)
    expect(scopeSelectorList('[hidden]', S)).toBe(`${S} [hidden]`)
    expect(scopeSelectorList('#searchBar [data-tip]:focus-within', S)).toBe(`${S} #searchBar [data-tip]:focus-within`)
  })
  it('does not mistake a class or tag that starts like a root', () => {
    expect(scopeSelectorList('body-x', S)).toBe(`${S} body-x`)
    expect(scopeSelectorList('htmlish .a', S)).toBe(`${S} htmlish .a`)
  })
})
