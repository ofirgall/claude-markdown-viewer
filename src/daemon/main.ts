export const VERSION = '0.0.0'

export function main(argv: string[]): number {
  console.log(`mdp daemon ${VERSION} (stub) ${argv.join(' ')}`.trim())
  return 0
}

process.exitCode = main(process.argv.slice(2))
