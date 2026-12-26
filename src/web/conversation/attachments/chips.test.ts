// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { chipImages, findMarkers } from './chips'

const root = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const chips = (d: Element) => [...d.querySelectorAll('.img-chip')].map(c => c.textContent)
const images = (...marks: number[]) => new Map(marks.map(m => [m, `id${m}`]))

describe('findMarkers', () => {
  it('gives the listed numbers only, with their places', () => {
    expect(findMarkers('a [Image #1] b [Image #3] [Image #x] Image #1', n => n === 1)).toEqual([{ start: 2, end: 12, mark: 1 }])
  })
})

describe('chipImages', () => {
  it('wraps each listed marker and keeps the text', () => {
    const d = root('<p>[Image #1] then [Image #2], [Image #1]</p>')
    const before = d.textContent
    chipImages(d, images(1, 2))
    expect(chips(d)).toEqual(['[Image #1]', '[Image #2]', '[Image #1]'])
    expect(d.textContent).toBe(before)
    const c = d.querySelector('.img-chip')!
    expect([c.tagName, c.getAttribute('role'), c.getAttribute('tabindex'), c.getAttribute('aria-label')]).toEqual(['SPAN', 'button', '0', 'Image 1, open'])
    // no empty text nodes before a leading marker
    expect(d.querySelector('p')!.firstChild).toBe(c)
  })
  it('leaves code, links and markers without an image as text', () => {
    const d = root('<p><code>[Image #1]</code> <a href="x">[Image #1]</a> [Image #9]</p><pre>[Image #1]</pre>')
    const html = d.innerHTML
    chipImages(d, images(1))
    expect(d.innerHTML).toBe(html)
  })
  it('changes nothing on a second run', () => {
    const d = root('<p>see [Image #1] here</p>')
    chipImages(d, images(1))
    const html = d.innerHTML
    const nodes = d.querySelector('p')!.childNodes.length
    chipImages(d, images(1))
    expect(d.innerHTML).toBe(html)
    expect(d.querySelector('p')!.childNodes.length).toBe(nodes)
  })
  it('unwraps a chip whose image is gone and joins the text again', () => {
    const d = root('<p>see [Image #1] and [Image #2] here</p>')
    chipImages(d, images(1, 2))
    chipImages(d, images(2))
    expect(chips(d)).toEqual(['[Image #2]'])
    chipImages(d, new Map())
    expect(d.innerHTML).toBe('<p>see [Image #1] and [Image #2] here</p>')
    expect(d.querySelector('p')!.childNodes.length).toBe(1)
  })
})
