import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { scopeSelectorList, splitSelectors } from './scope-css'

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

// ---- the review's stylesheet (change-review 12.1): scoped, every rule stays inside the mount element

/** The style rules' selector lists of a stylesheet (keyframe steps left out), with the at-rule each sits in. */
function ruleSelectors(css: string): { sel: string; at: string }[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const out: { sel: string; at: string }[] = []
  const stack: string[] = []
  let buf = ''
  for (const ch of src) {
    if (ch === '{') {
      const prelude = buf.trim()
      buf = ''
      stack.push(prelude)
      if (!prelude.startsWith('@') && !stack.slice(0, -1).some(p => /^@(-webkit-)?keyframes/.test(p))) out.push({ sel: prelude, at: stack.slice(0, -1).join(' ') })
    } else if (ch === '}') { stack.pop(); buf = '' } else if (ch === ';') buf = ''
    else buf += ch
  }
  return out
}

describe('review.css in the embed', () => {
  const css = fs.readFileSync(path.resolve(import.meta.dirname, '../conversation/review.css'), 'utf8')
  const rules = ruleSelectors(css)
  it('has rules (the parser found them)', () => {
    expect(rules.length).toBeGreaterThan(50)
  })
  it('scopes every selector under the mount element', () => {
    for (const r of rules) for (const s of splitSelectors(scopeSelectorList(r.sel, S))) expect(s.trim().startsWith(S), `${r.sel} → ${s}`).toBe(true)
  })
  it('styles no bare table, button or mark: every selector starts at a class of its own (or the phone root)', () => {
    for (const r of rules) {
      for (const s of splitSelectors(r.sel)) {
        const first = s.trim().split(/[\s>+~]+/)[0]!
        expect(/^(body\.layout-phone|:is\(|\.|details\.|\[data-theme)/.test(first), s).toBe(true)
        expect(/^(table|button|mark|td|tr)\b/.test(first), s).toBe(false)
      }
    }
  })
})

describe('agents.css in the embed (subagent-view U17)', () => {
  const css = fs.readFileSync(path.resolve(import.meta.dirname, '../conversation/agents.css'), 'utf8')
  const rules = ruleSelectors(css)
  it('has rules (the parser found them)', () => {
    expect(rules.length).toBeGreaterThan(80)
  })
  it('scopes every selector under the mount element', () => {
    for (const r of rules) for (const s of splitSelectors(scopeSelectorList(r.sel, S))) expect(s.trim().startsWith(S), `${r.sel} → ${s}`).toBe(true)
  })
  it('every selector starts at an agents class (or the root with a state class): no rule on bare elements', () => {
    for (const r of rules) {
      for (const s of splitSelectors(r.sel)) {
        const first = s.trim().split(/[\s>+~]+/)[0]!
        expect(/^(body\.(layout-phone|agent-open|agents-open|turns-open)|\.(agent|agents|ag|av)-|\.user-prompt\.ag-notice|button\.ag-)/.test(first), s).toBe(true)
        const parts = s.trim().split(/[\s>+~]+/)
        for (const p of parts) expect(/^(table|button|mark|td|tr|pre|div|span|a|code)$/.test(p), `${s}: a bare ${p}`).toBe(false)
      }
    }
  })
})
