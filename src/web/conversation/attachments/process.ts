// Image preparation before upload (prompt-attachments UI U4): turn the image upright, drop its metadata (location
// included) by re-encoding it, and scale its long edge to at most 2048 px. GIFs (animation) and SVGs (text for the daemon)
// pass through untouched; an image the browser cannot decode is uploaded as it is, for the daemon to accept or refuse.
// The rules are pure functions (tested in process.test.ts); the pipeline below them runs in the browser.

export const MAX_EDGE = 2048
export const THUMB_EDGE = 192
/** a PNG source stays PNG (sharp screenshots, alpha) while the PNG result is at most this; else JPEG */
export const PNG_KEEP_MAX = 2 * 1024 * 1024
export const JPEG_QUALITY = 0.85

/** The size to scale (w, h) to so its long edge is at most `max`; never upscaled, never 0. */
export function targetSize(w: number, h: number, max = MAX_EDGE): { width: number; height: number } {
  const long = Math.max(w, h)
  if (long <= max) return { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) }
  const k = max / long
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) }
}

const ext = (name: string): string => { const i = name.lastIndexOf('.'); return i > 0 ? name.slice(i + 1).toLowerCase() : '' }

/** GIF (animation) and SVG (text for the daemon) are uploaded as they are. */
export const passesThrough = (f: { name: string; type: string }): boolean =>
  f.type === 'image/gif' || f.type === 'image/svg+xml' || ['gif', 'svg'].includes(ext(f.name))

/** A file to try decoding as an image: an image type, or a HEIC/HEIF name (browsers often give those no type). */
export const isImageCandidate = (f: { name: string; type: string }): boolean =>
  !passesThrough(f) && (f.type.startsWith('image/') || ['heic', 'heif', 'png', 'jpg', 'jpeg', 'webp'].includes(ext(f.name)))

const isPngSource = (f: { name: string; type: string }): boolean => f.type === 'image/png' || (!f.type && ext(f.name) === 'png')

/** The output type: PNG for a PNG source whose PNG result is ≤ 2 MiB (`pngBytes`, undefined before trying), else JPEG. */
export function outputType(source: { name: string; type: string }, pngBytes?: number): 'image/png' | 'image/jpeg' {
  if (!isPngSource(source)) return 'image/jpeg'
  return pngBytes === undefined || pngBytes <= PNG_KEEP_MAX ? 'image/png' : 'image/jpeg'
}

/** The stem keeps, the extension follows the output: `IMG_0412.HEIC` → `IMG_0412.jpg`. */
export function outputName(name: string, type: string): string {
  const i = name.lastIndexOf('.')
  const stem = (i > 0 ? name.slice(0, i) : name) || 'image'
  return `${stem}.${type === 'image/png' ? 'png' : type === 'image/gif' ? 'gif' : 'jpg'}`
}

const two = (n: number) => String(n).padStart(2, '0')
/** A pasted image's name: `Pasted image 14.03.27.png`. */
export const pastedName = (at: Date, type: string): string =>
  `Pasted image ${two(at.getHours())}.${two(at.getMinutes())}.${two(at.getSeconds())}.${type === 'image/jpeg' ? 'jpg' : type === 'image/gif' ? 'gif' : type === 'image/webp' ? 'webp' : 'png'}`

export interface Prepared {
  /** what to upload */
  blob: Blob
  /** the name to upload it under */
  name: string
  /** a small JPEG for the chip (images only; absent when the browser could not decode it) */
  thumb?: Blob
  /** the bytes were re-encoded (false: the original goes up) */
  encoded: boolean
}

// ---- the browser pipeline

function loadImage(file: Blob): Promise<{ img: HTMLImageElement; url: string }> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  // decode() honours EXIF orientation: naturalWidth/Height are the upright size
  return img.decode().then(() => ({ img, url }), e => { URL.revokeObjectURL(url); throw e })
}

function toBlob(c: HTMLCanvasElement, type: string, q?: number): Promise<Blob> {
  return new Promise((resolve, reject) => c.toBlob(b => (b ? resolve(b) : reject(new Error('encode failed'))), type, q))
}

type Source = ImageBitmap | HTMLImageElement
function draw(src: Source, w: number, h: number, white: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const ctx = c.getContext('2d')!
  if (white) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h) }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, w, h)
  return c
}
const drop = (c: HTMLCanvasElement) => { c.width = 0; c.height = 0 }

/**
 * Prepare one file for upload. Never throws: a file that is not an image, passes through or cannot be decoded is
 * returned as it is. The decode goes through an <img> (which honours EXIF orientation everywhere and gives the upright
 * size), then `createImageBitmap` at the target size, so a 48 MP photo is never drawn into a full-size canvas.
 */
export async function prepare(file: File, name = file.name): Promise<Prepared> {
  if (passesThrough(file)) return { blob: file, name, encoded: false, ...(file.type === 'image/gif' || ext(name) === 'gif' ? { thumb: file } : {}) }
  if (!isImageCandidate(file)) return { blob: file, name, encoded: false }
  let loaded: { img: HTMLImageElement; url: string } | undefined
  let bitmap: ImageBitmap | undefined
  try {
    loaded = await loadImage(file)
    const { img } = loaded
    const { width, height } = targetSize(img.naturalWidth, img.naturalHeight)
    try { bitmap = await createImageBitmap(img, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' }) } catch { bitmap = undefined }
    const src: Source = bitmap ?? img
    let out: Blob | undefined
    let type = outputType(file)
    if (type === 'image/png') {
      const c = draw(src, width, height, false)
      const png = await toBlob(c, 'image/png')
      drop(c)
      type = outputType(file, png.size)
      if (type === 'image/png') out = png
    }
    if (!out) {
      const c = draw(src, width, height, true)
      out = await toBlob(c, 'image/jpeg', JPEG_QUALITY)
      drop(c)
    }
    const t = targetSize(width, height, THUMB_EDGE)
    const tc = draw(src, t.width, t.height, true)
    const thumb = await toBlob(tc, 'image/jpeg', 0.8).catch(() => undefined)
    drop(tc)
    return { blob: out, name: outputName(name, type), encoded: true, ...(thumb ? { thumb } : {}) }
  } catch {
    return { blob: file, name, encoded: false } // the daemon decides (HEIC: its own conversion)
  } finally {
    bitmap?.close()
    if (loaded) { loaded.img.src = ''; URL.revokeObjectURL(loaded.url) }
  }
}
