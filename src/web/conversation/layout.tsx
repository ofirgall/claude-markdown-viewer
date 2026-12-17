// The layout (mobile-viewer D3): one component tree, and the phone swaps only the shell parts (header, drawer, sheets,
// composer, ask banner). The host or the page's address chooses it; the window width never does.
import { createContext, createEffect, createSignal, onCleanup, useContext, type Accessor, type JSX } from 'solid-js'
import { appRoot } from './ui'

export type Layout = 'desktop' | 'phone'

const LayoutContext = createContext<Accessor<Layout>>((): Layout => 'desktop')
export const useLayout = (): Accessor<Layout> => useContext(LayoutContext)

// a mirror for code outside components (the diagram view, the files state)
const [current, setCurrent] = createSignal<Layout>('desktop')
export const layoutNow = current
export const isPhone = (): boolean => current() === 'phone'

export function LayoutProvider(p: { layout: Layout | Accessor<Layout>; children: JSX.Element }): JSX.Element {
  const get = (): Layout => (typeof p.layout === 'function' ? p.layout() : p.layout)
  createEffect(() => {
    const l = get()
    setCurrent(l)
    appRoot().classList.toggle('layout-phone', l === 'phone')
  })
  onCleanup(() => { setCurrent('desktop'); appRoot().classList.remove('layout-phone') })
  return <LayoutContext.Provider value={get}>{p.children}</LayoutContext.Provider>
}
