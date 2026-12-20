// The image preparation rules (prompt-attachments 6.2, UI U4); the browser pipeline is covered end to end by e2e/attachments.spec.ts.
import { describe, expect, it } from 'vitest'
import { MAX_EDGE, PNG_KEEP_MAX, isImageCandidate, outputName, outputType, passesThrough, pastedName, targetSize } from './process'

describe('targetSize', () => {
  it('caps the long edge at 2048 and keeps the aspect', () => {
    expect(targetSize(4000, 3000)).toEqual({ width: 2048, height: 1536 })
    expect(targetSize(3000, 4000)).toEqual({ width: 1536, height: 2048 })
    expect(targetSize(8064, 6048).width).toBe(MAX_EDGE)
  })
  it('never upscales and never answers 0', () => {
    expect(targetSize(800, 600)).toEqual({ width: 800, height: 600 })
    expect(targetSize(2048, 10)).toEqual({ width: 2048, height: 10 })
    expect(targetSize(100000, 1)).toEqual({ width: 2048, height: 1 })
  })
  it('takes another bound (the 192 px thumbnail)', () => {
    expect(targetSize(2048, 1536, 192)).toEqual({ width: 192, height: 144 })
  })
})

describe('output type and name', () => {
  const png = { name: 'shot.png', type: 'image/png' }
  it('keeps PNG for a PNG source while the result is at most 2 MiB, else JPEG', () => {
    expect(outputType(png)).toBe('image/png')
    expect(outputType(png, PNG_KEEP_MAX)).toBe('image/png')
    expect(outputType(png, PNG_KEEP_MAX + 1)).toBe('image/jpeg')
  })
  it('every other still image becomes JPEG (WebP output is not used: Safari cannot encode it)', () => {
    expect(outputType({ name: 'a.jpg', type: 'image/jpeg' })).toBe('image/jpeg')
    expect(outputType({ name: 'a.webp', type: 'image/webp' })).toBe('image/jpeg')
    expect(outputType({ name: 'IMG_0412.HEIC', type: '' })).toBe('image/jpeg')
  })
  it('the stem stays and the extension follows the output', () => {
    expect(outputName('IMG_0412.HEIC', 'image/jpeg')).toBe('IMG_0412.jpg')
    expect(outputName('shot.final.png', 'image/png')).toBe('shot.final.png')
    expect(outputName('photo', 'image/jpeg')).toBe('photo.jpg')
    expect(outputName('.hidden', 'image/jpeg')).toBe('.hidden.jpg')
  })
  it('a pasted image is named by the time', () => {
    expect(pastedName(new Date(2026, 11, 20, 9, 3, 7), 'image/png')).toBe('Pasted image 09.03.07.png')
    expect(pastedName(new Date(2026, 11, 20, 14, 30, 0), 'image/jpeg')).toBe('Pasted image 14.30.00.jpg')
  })
})

describe('what is prepared', () => {
  it('GIF and SVG pass through; HEIC by name is a candidate; PDFs and logs are not images', () => {
    expect(passesThrough({ name: 'a.gif', type: 'image/gif' })).toBe(true)
    expect(passesThrough({ name: 'logo.svg', type: '' })).toBe(true)
    expect(isImageCandidate({ name: 'logo.svg', type: 'image/svg+xml' })).toBe(false)
    expect(isImageCandidate({ name: 'IMG_1.heic', type: '' })).toBe(true)
    expect(isImageCandidate({ name: 'x.jpg', type: 'image/jpeg' })).toBe(true)
    expect(isImageCandidate({ name: 'a.pdf', type: 'application/pdf' })).toBe(false)
    expect(isImageCandidate({ name: 'server.log', type: 'text/plain' })).toBe(false)
  })
})
