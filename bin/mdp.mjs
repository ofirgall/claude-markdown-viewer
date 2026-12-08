#!/usr/bin/env node
// mdp: show any Markdown file (or piped Markdown) as a live page, and open the conversation page.
// A thin launcher: the CLI and the preview daemon are one bundle, dist/mdp.mjs (src/daemon/main.ts).
// Users symlink this file onto their PATH, so find dist/ from the link's target.
//
//   mdp <file.md> [--browser] [--down] [--no-open]
//   mdp url <file.md>
//   mdp open <url|path> [--browser] [--down]
//   some-cmd | mdp [-]
//   mdp --help
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const bundle = path.join(path.dirname(fs.realpathSync(process.argv[1])), '..', 'dist', 'mdp.mjs')
if (!fs.existsSync(bundle)) {
  console.error(`mdp: ${bundle} is missing; run \`npm run build\` in the plugin folder`)
  process.exit(1)
}
await import(pathToFileURL(bundle).href)
