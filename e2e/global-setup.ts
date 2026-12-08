// Page tests run against the real daemon bundle: build dist/ first (set MDP_SKIP_BUILD=1 to reuse it).
import { execSync } from 'node:child_process'
import path from 'node:path'

export default function globalSetup() {
  if (process.env.MDP_SKIP_BUILD) return
  execSync('npm run build', { cwd: path.resolve(import.meta.dirname, '..'), stdio: 'inherit' })
}
