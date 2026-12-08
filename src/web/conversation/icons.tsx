// Header icons, ported from the old page (web/index.html, web/app.js).
import type { JSX } from 'solid-js'

type P = { size?: number }
const svg = (size: number, children: JSX.Element, extra: JSX.SvgSVGAttributes<SVGSVGElement> = {}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...extra}>{children}</svg>
)
const stroke = { stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const

export const TurnsIcon = (p: P) => svg(p.size ?? 16, <path d="M4 6h16M4 12h10M4 18h13" stroke="currentColor" stroke-width="2" stroke-linecap="round" />)
export const WidthIcon = (p: P) => svg(p.size ?? 14, <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" {...stroke} />)
export const FollowIcon = (p: P) => svg(p.size ?? 15, <path d="M12 4v14M6 12l6 6 6-6M5 21h14" {...stroke} />)
export const FilesIcon = (p: P) =>
  svg(p.size ?? 14, <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /><path d="M14 3v5h5M9 13h6M9 17h4" {...stroke} /></>)
export const SearchIcon = (p: P) =>
  svg(p.size ?? 15, <><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></>)
export const MoonIcon = (p: P) =>
  svg(p.size ?? 16, <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />)
export const SunIcon = (p: P) =>
  svg(p.size ?? 16, <><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></>)

const chipIcon = (children: JSX.Element) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{children}</svg>
)
export const WsIcon = () => chipIcon(<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />)
export const BranchIcon = () => chipIcon(<><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="8" r="2" /><path d="M6 7v10M18 10c0 4-6 3-11.3 7.4" /></>)
export const PrIcon = () => chipIcon(<><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17V9a2 2 0 0 0-2-2h-4m2-3-3 3 3 3" /></>)
export const IdIcon = () => chipIcon(<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />)
export const PinIcon = (p: P) =>
  svg(p.size ?? 15, <><path d="M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><path d="M12 15v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></>)
