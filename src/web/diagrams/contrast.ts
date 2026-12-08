// A diagram can pick its own colors (a sequence `rect rgb(...)` block, a flowchart `style`/`classDef` fill)
// made for the other theme, and the theme's text over them is then unreadable: a background block keeps its
// hue as a faint tint, and a node's label takes a color that reads on its fill (unless the diagram set the
// label's color too).
let ctx: CanvasRenderingContext2D | null | undefined

function parseColor(c: string | null): { lum: number; a: number } | null {
  if (!c || c === 'none') return null
  if (ctx === undefined) ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#010203'
  ctx.fillStyle = c
  const v = ctx.fillStyle as string // "#rrggbb" or "rgba(r, g, b, a)"
  if (v === '#010203' && !/^#010203$/i.test(c.trim())) return null
  let r: number, g: number, b: number, a = 1
  if (v[0] === '#') [r, g, b] = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)) as [number, number, number]
  else [r, g, b, a = 1] = (v.match(/[\d.]+/g) ?? []).map(Number) as [number, number, number, number]
  const lin = (x: number) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
  return { lum: 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b), a }
}

/** `svg` must be attached to the document (it reads computed fills). */
export function fixContrast(svg: Element, dark: boolean): void {
  const clashes = (c: { lum: number; a: number } | null) => !!c && c.a > 0.3 && (dark ? c.lum > 0.4 : c.lum < 0.1)
  svg.querySelectorAll('rect.rect').forEach(r => {
    if (clashes(parseColor(r.getAttribute('fill')))) r.setAttribute('fill-opacity', '0.14')
  })
  svg.querySelectorAll('.node').forEach(n => {
    const shape = n.querySelector('rect, polygon, circle, ellipse, path')
    const fill = shape && parseColor(getComputedStyle(shape).fill)
    if (!fill || !clashes(fill)) return
    const text = fill.lum > 0.4 ? '#1f2328' : '#e6edf3'
    n.querySelectorAll<HTMLElement>('.nodeLabel, .label foreignObject span, .label foreignObject div').forEach(l => {
      if (!/(^|;)\s*color\s*:/.test(l.getAttribute('style') || '')) l.style.color = text
    })
    n.querySelectorAll<SVGElement>('text, tspan').forEach(t => {
      if (!/(^|;)\s*fill\s*:/.test(t.getAttribute('style') || '')) t.style.fill = text
    })
  })
}
