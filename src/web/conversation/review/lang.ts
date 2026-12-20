// File name → a language the Markdown worker registers (worker/blocks.ts), for the diff's syntax colours (U8). Unknown: none.
const EXT: Record<string, string> = {
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  ts: 'typescript', mts: 'typescript', cts: 'typescript', tsx: 'typescript',
  json: 'json', jsonc: 'json', sh: 'bash', bash: 'bash', zsh: 'bash', py: 'python', go: 'go', rs: 'rust', java: 'java',
  c: 'c', h: 'c', cc: 'cpp', cpp: 'cpp', cxx: 'cpp', hpp: 'cpp', css: 'css', scss: 'css', less: 'css',
  html: 'xml', htm: 'xml', xml: 'xml', svg: 'xml', vue: 'xml', yml: 'yaml', yaml: 'yaml', toml: 'toml', ini: 'toml',
  sql: 'sql', diff: 'diff', patch: 'diff', md: 'markdown', markdown: 'markdown', rb: 'ruby', php: 'php', swift: 'swift',
  kt: 'kotlin', kts: 'kotlin',
}
const NAMES: Record<string, string> = { dockerfile: 'dockerfile', makefile: 'bash', gemfile: 'ruby', rakefile: 'ruby' }

export function langOf(path: string): string | undefined {
  const name = (path.split('/').pop() ?? '').toLowerCase()
  if (NAMES[name]) return NAMES[name]
  if (name.startsWith('dockerfile')) return 'dockerfile'
  const i = name.lastIndexOf('.')
  return i > 0 ? EXT[name.slice(i + 1)] : undefined
}
