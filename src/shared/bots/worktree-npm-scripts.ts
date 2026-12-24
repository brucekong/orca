export type PackageManagerKind = 'pnpm' | 'yarn' | 'npm' | 'bun'

export type ParsedPackageJsonScripts = {
  scripts: Record<string, string>
  packageManagerField?: string
}

const LOCKFILE_TO_PM: readonly (readonly [string, PackageManagerKind])[] = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['package-lock.json', 'npm'],
  ['npm-shrinkwrap.json', 'npm'],
  ['bun.lockb', 'bun'],
  ['bun.lock', 'bun'],
  ['yarn.lock', 'yarn']
]

// Match only invocations that clearly launch a dev-server CLI accepting `--port`.
const PORT_FLAG_SUPPORTED_CLI =
  /(?:^|[;&|]\s*|(?:npx|pnpx|bunx)\s+)(?:vite(?!\s+(?:build|preview)\b)|next\s+dev|nuxt(?:\s+dev)?|astro(?:\s+dev)?|remix\s+dev|react-router\s+dev|(?:webpack|rspack)\s+serve|webpack-dev-server|parcel|serve|http-server|live-server|storybook(?:\s+dev)?|start-storybook)(?:\s|$)/i

export function parsePackageJsonScripts(rawContent: string): ParsedPackageJsonScripts {
  const parsed: unknown = JSON.parse(rawContent)
  if (!parsed || typeof parsed !== 'object') {
    return { scripts: {} }
  }
  const record = parsed as Record<string, unknown>
  const scripts: Record<string, string> = {}
  if (record.scripts && typeof record.scripts === 'object') {
    for (const [key, value] of Object.entries(record.scripts as Record<string, unknown>)) {
      if (typeof value === 'string' && key.trim().length > 0) {
        scripts[key] = value
      }
    }
  }
  const packageManagerField =
    typeof record.packageManager === 'string' ? record.packageManager.trim() : undefined
  return {
    scripts,
    ...(packageManagerField ? { packageManagerField } : {})
  }
}

export function detectPackageManager(
  packageManagerField: string | undefined,
  dirFileNames: readonly string[]
): PackageManagerKind {
  if (packageManagerField) {
    const lower = packageManagerField.toLowerCase()
    if (lower.startsWith('pnpm@') || lower === 'pnpm') {
      return 'pnpm'
    }
    if (lower.startsWith('yarn@') || lower === 'yarn') {
      return 'yarn'
    }
    if (lower.startsWith('bun@') || lower === 'bun') {
      return 'bun'
    }
    if (lower.startsWith('npm@') || lower === 'npm') {
      return 'npm'
    }
  }
  const names = new Set(dirFileNames)
  for (const [lockfile, pm] of LOCKFILE_TO_PM) {
    if (names.has(lockfile)) {
      return pm
    }
  }
  return 'npm'
}

export function pickDefaultNpmScript(scripts: Record<string, string>): string | null {
  if (Object.hasOwn(scripts, 'dev')) {
    return 'dev'
  }
  if (Object.hasOwn(scripts, 'start')) {
    return 'start'
  }
  const keys = Object.keys(scripts)
  return keys[0] ?? null
}

export function inferBasePortForScript(scriptCommand: string | undefined): number {
  if (!scriptCommand) {
    return 3000
  }
  const explicitMatch =
    scriptCommand.match(/(?:--port|--port=|-p\s+|PORT=)(\d{2,5})\b/) ??
    scriptCommand.match(/\bPORT=(\d{2,5})\b/)
  if (explicitMatch) {
    const parsed = Number.parseInt(explicitMatch[1], 10)
    if (Number.isInteger(parsed) && parsed >= 1024 && parsed <= 65535) {
      return parsed
    }
  }
  if (/\bvite\b/i.test(scriptCommand) && !/\belectron-vite\b/i.test(scriptCommand)) {
    return 5173
  }
  if (/\bastro\b/i.test(scriptCommand)) {
    return 4321
  }
  if (/\b(webpack|rspack)\b/i.test(scriptCommand)) {
    return 8080
  }
  return 3000
}

function shouldPassPortFlag(scriptCommand: string | undefined): boolean {
  if (!scriptCommand) {
    return false
  }
  if (/\belectron-vite\b/i.test(scriptCommand)) {
    return false
  }
  if (/\bnode\s+(?:-e|--eval)\b/i.test(scriptCommand)) {
    return false
  }
  if (/(?:^|\s)(?:--port(?:\s|=)|-p\s+|PORT=)\d+/i.test(scriptCommand)) {
    return false
  }
  return PORT_FLAG_SUPPORTED_CLI.test(scriptCommand.trim())
}

export function formatShortBranchName(branch: string | null | undefined, fallback: string): string {
  const raw = branch?.trim()
  if (!raw) {
    return fallback
  }
  return raw.replace(/^refs\/(?:heads|remotes)\//, '')
}

function formatScriptToken(scriptName: string): string {
  return /^[a-zA-Z0-9_.:-]+$/.test(scriptName) ? scriptName : JSON.stringify(scriptName)
}

export function buildNpmScriptLaunchCommand(
  pm: PackageManagerKind,
  scriptName: string,
  scriptCommand: string | undefined,
  port: number
): string {
  const token = formatScriptToken(scriptName)
  const passPort = shouldPassPortFlag(scriptCommand)
  switch (pm) {
    case 'pnpm':
      return passPort ? `pnpm run ${token} -- --port ${port}` : `pnpm run ${token}`
    case 'yarn':
      return passPort ? `yarn ${token} --port ${port}` : `yarn ${token}`
    case 'bun':
      return passPort ? `bun run ${token} --port ${port}` : `bun run ${token}`
    case 'npm':
      return passPort ? `npm run ${token} -- --port ${port}` : `npm run ${token}`
  }
}
