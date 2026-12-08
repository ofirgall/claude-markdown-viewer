// The lazy Mermaid chunk: nothing imports this statically (diagrams/index.ts uses import()), so the
// page only downloads Mermaid once a diagram is near the viewport.
import mermaid from 'mermaid'

interface Probe { loaded: boolean; renders: number }
const probe: Probe = ((window as any).__mermaid ??= { loaded: false, renders: 0 })
probe.loaded = true

let seq = 0

/** Render `source` to an SVG string with the given theme. Throws Mermaid's error for a bad diagram. */
export async function renderSvg(source: string, dark: boolean): Promise<string> {
  mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default', securityLevel: 'strict', suppressErrorRendering: true })
  probe.renders++
  const id = `mmd-${++seq}`
  try {
    const { svg } = await mermaid.render(id, source)
    return svg
  } catch (err) {
    document.getElementById(`d${id}`)?.remove() // Mermaid can leave its scratch element behind
    throw err
  }
}
