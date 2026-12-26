import { describe, expect, it } from 'vitest'
import { fontList, themeCss } from './themes.ts'

describe('fontList', () => {
  it('one family, a list, quoted names; generic families stay keywords', () => {
    expect(fontList('Inter')).toBe('"Inter"')
    expect(fontList('JetBrains Mono, ui-monospace, monospace')).toBe('"JetBrains Mono",ui-monospace,monospace')
    expect(fontList(`"Fira Code", 'IBM Plex Sans' , -apple-system, system-ui, "serif"`)).toBe('"Fira Code","IBM Plex Sans",-apple-system,system-ui,serif')
    expect(fontList('Source Han Sans 日本')).toBe('"Source Han Sans 日本"')
  })
  it('drops the whole value when it is not a plain list of names', () => {
    const bad = ['', '   ', 'Inter}', 'a;color:red', 'x{', 'url(https://e/x.woff)', 'var(--x)', '<\/style>', 'a\\62', 'a\nb', 'a\rb',
      '@import "x"', 'a /* b */', 'Inter,', ',Inter', '"open', 'a "b"', 'a!important', 'a:b', 'x'.repeat(301)]
    for (const v of bad) expect(fontList(v), JSON.stringify(v)).toBe('')
    for (const v of [undefined, null, 3, true, ['Inter'], {}]) expect(fontList(v)).toBe('')
  })
})

describe('themeCss fonts', () => {
  it('prepends the set families to the built-in stack', () => {
    const css = themeCss({ textFont: 'Inter', monoFont: 'Fira Code' })
    expect(css).toContain(':root{--font-text:"Inter",var(--font-text-default);}\n:where(button,input,select){')
    expect(css).toContain(':root{--mono:"Fira Code",var(--mono-default);}')
  })
  it('writes nothing for an unset or unsafe value', () => {
    const plain = themeCss({})
    expect(plain).not.toMatch(/--mono|--font-text|font-family/)
    expect(themeCss({ textFont: '', monoFont: 'a}body{display:none' })).toBe(plain)
    expect(themeCss({ textFont: 'url(x)', monoFont: 7 })).toBe(plain)
  })
})
