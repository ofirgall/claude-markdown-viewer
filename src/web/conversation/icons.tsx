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

// ---- session controls (composer-controls): Stop, the five modes (after Claude Code's footer glyphs), chevron, clock, check, thinking
const ctl = (size: number, children: JSX.Element, fill = false) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{children}</svg>
)
export const StopIcon = (p: P) => ctl(p.size ?? 12, <rect x="5" y="5" width="14" height="14" rx="2" />, true)
export const SendIcon = (p: P) => ctl(p.size ?? 16, <path d="M12 19V5M6 11l6-6 6 6" />)
export const PlanIcon = (p: P) => ctl(p.size ?? 12, <path d="M9 5v14M15 5v14" />)
export const ShieldIcon = (p: P) => ctl(p.size ?? 12, <path d="M12 3 5 6v6c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z" />)
export const EditsIcon = (p: P) => ctl(p.size ?? 12, <path d="m5 6 6 6-6 6M13 6l6 6-6 6" />)
export const AutoIcon = (p: P) => ctl(p.size ?? 12, <><circle cx="12" cy="12" r="9.5" /><path d="m7.5 8.5 3.5 3.5-3.5 3.5M12.5 8.5 16 12l-3.5 3.5" /></>)
export const BypassIcon = (p: P) => ctl(p.size ?? 12, <><path d="M12 3.5 2.5 20h19z" /><path d="M12 10v4.5M12 17.5v.01" /></>)
export const ChevronIcon = (p: P) => ctl(p.size ?? 10, <path d="m6 9 6 6 6-6" />)
export const ClockIcon = (p: P) => ctl(p.size ?? 11, <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)
export const CheckIcon = (p: P) => ctl(p.size ?? 12, <path d="m5 12 5 5 9-10" />)
export const ThinkIcon = (p: P) => ctl(p.size ?? 11, <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />)

// ---- attachments in the composer (prompt-attachments "Look"): attach, retry, remove, file kinds
export const AttachIcon = (p: P) => ctl(p.size ?? 16, <path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" />)
export const RetryIcon = (p: P) => ctl(p.size ?? 16, <><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></>)
export const XIcon = (p: P) => ctl(p.size ?? 10, <path d="M6 6l12 12M18 6 6 18" />)
export const FileKindIcon = (p: P & { kind: 'image' | 'pdf' | 'text' }) => ctl(p.size ?? 18, p.kind === 'pdf'
  ? <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h3" /></>
  : p.kind === 'image'
    ? <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m3 17 5-5 4 4 3-3 6 6" /><circle cx="15.5" cy="9" r="1.5" /></>
    : <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>)
