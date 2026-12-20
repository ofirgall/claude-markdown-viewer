// Icons of the attachment views (sent prompts, the viewer, the turns list). Same drawing rules as ../icons.tsx.
import type { JSX } from 'solid-js'

type P = { size?: number }
const g = (size: number, children: JSX.Element) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{children}</svg>
)
export const PaperclipGlyph = (p: P) => g(p.size ?? 12, <path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9" />)
export const FileGlyph = (p: P) => g(p.size ?? 18, <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></>)
export const PdfGlyph = (p: P) => g(p.size ?? 18, <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M8.5 17v-4h1.2a1.2 1.2 0 0 1 0 2.4H8.5M13 13v4h.8a1.6 1.6 0 0 0 1.6-1.6v-.8A1.6 1.6 0 0 0 13.8 13zM17.5 13h-1.3v4M16.2 15h1.1" stroke-width="1.3" /></>)
export const ImageOffGlyph = (p: P) => g(p.size ?? 18, <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m3 4 18 16M9 10.5a1.5 1.5 0 1 0 0-.01" /></>)
export const CloseGlyph = (p: P) => g(p.size ?? 16, <path d="M6 6l12 12M18 6 6 18" />)
export const DownloadGlyph = (p: P) => g(p.size ?? 16, <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />)
export const PrevGlyph = (p: P) => g(p.size ?? 20, <path d="m15 6-6 6 6 6" />)
export const NextGlyph = (p: P) => g(p.size ?? 20, <path d="m9 6 6 6-6 6" />)
