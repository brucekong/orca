import { delimiter as pathDelimiter } from 'node:path'

const EXACT_PARENT_PM_ENV_KEYS = [
  '_VOLTA_TOOL_RECURSION',
  'NODE',
  'INIT_CWD',
  'PNPM_PACKAGE_NAME',
  'PNPM_SCRIPT_SRC_DIR',
  'npm_command',
  'npm_execpath',
  'npm_node_execpath',
  'npm_config_node_gyp',
  'npm_config_user_agent',
  'npm_config_local_prefix',
  'npm_config_verify_deps_before_run',
  'npm_lifecycle_event',
  'npm_lifecycle_script'
] as const

const PARENT_PM_ENV_PREFIXES = ['pnpm_config_', 'npm_package_'] as const

function normalizePathForMatch(entry: string): string {
  return entry.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase()
}

function findEnvKeysCaseInsensitive(env: Record<string, unknown>, targetLower: string): string[] {
  return Object.keys(env).filter((key) => key.toLowerCase() === targetLower)
}

function resolveVoltaHomeNormalized(env: Record<string, unknown>, windows: boolean): string | null {
  const raw = windows
    ? Object.entries(env).find(([key]) => key.toLowerCase() === 'volta_home')?.[1]
    : env.VOLTA_HOME
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return null
  }
  return normalizePathForMatch(raw.trim())
}

function isVoltaImagePathEntry(entry: string, voltaHomeNormalized: string | null): boolean {
  const normalized = normalizePathForMatch(entry)
  if (!normalized) {
    return false
  }
  if (voltaHomeNormalized) {
    const prefix = `${voltaHomeNormalized}/tools/image/`
    if (normalized.startsWith(prefix) || normalized === `${voltaHomeNormalized}/tools/image`) {
      return true
    }
  }
  return normalized.includes('/.volta/tools/image/') || normalized.includes('/volta/tools/image/')
}

function resolveParentPackageManagerBinEntries(
  env: Record<string, unknown>,
  windows: boolean
): Set<string> {
  const dirs = new Set<string>()
  for (const key of ['PNPM_SCRIPT_SRC_DIR', 'INIT_CWD']) {
    const raw = windows
      ? Object.entries(env).find(([k]) => k.toLowerCase() === key.toLowerCase())?.[1]
      : env[key]
    if (typeof raw === 'string' && raw.trim().length > 0) {
      dirs.add(`${normalizePathForMatch(raw.trim())}/node_modules/.bin`)
    }
  }
  return dirs
}

function isParentPackageManagerPathEntry(
  entry: string,
  voltaHomeNormalized: string | null,
  parentBinEntries: Set<string>
): boolean {
  if (isVoltaImagePathEntry(entry, voltaHomeNormalized)) {
    return true
  }
  const normalized = normalizePathForMatch(entry)
  if (!normalized) {
    return false
  }
  return normalized.endsWith('/pnpm/dist/node-gyp-bin') || parentBinEntries.has(normalized)
}

function isVoltaSharedNodePathEntry(entry: string, voltaHomeNormalized: string | null): boolean {
  const normalized = normalizePathForMatch(entry)
  if (!normalized) {
    return false
  }
  if (voltaHomeNormalized && normalized === `${voltaHomeNormalized}/tools/shared`) {
    return true
  }
  return normalized.endsWith('/.volta/tools/shared') || normalized.endsWith('/volta/tools/shared')
}

function filterDelimitedEnvEntries(
  env: Record<string, unknown>,
  key: string,
  delimiter: string,
  shouldDrop: (entry: string) => boolean
): void {
  const current = env[key]
  if (typeof current !== 'string') {
    return
  }
  const filtered = current
    .split(delimiter)
    .filter((entry) => entry.length > 0 && !shouldDrop(entry))
    .join(delimiter)
  if (filtered) {
    env[key] = filtered
  } else {
    delete env[key]
  }
}

/**
 * Strips Volta-resolved `tools/image` PATH entries, Volta's `NODE_PATH`, and parent `pnpm`/`npm`
 * runner env vars inherited when Orca dev builds are launched via `pnpm dev`.
 * Keeps `$VOLTA_HOME/bin` so spawned shells resolve each worktree's `package.json` `volta` pins.
 */
export function stripInheritedPackageManagerEnv(
  env: Record<string, unknown>,
  platform: NodeJS.Platform = process.platform
): void {
  const windows = platform === 'win32'
  const delimiter = windows ? ';' : pathDelimiter
  const voltaHomeNormalized = resolveVoltaHomeNormalized(env, windows)
  const parentBinEntries = resolveParentPackageManagerBinEntries(env, windows)

  const pathKeys = windows ? findEnvKeysCaseInsensitive(env, 'path') : ['PATH']
  for (const pathKey of pathKeys) {
    filterDelimitedEnvEntries(env, pathKey, delimiter, (entry) =>
      isParentPackageManagerPathEntry(entry, voltaHomeNormalized, parentBinEntries)
    )
  }

  const nodePathKeys = windows ? findEnvKeysCaseInsensitive(env, 'node_path') : ['NODE_PATH']
  for (const nodePathKey of nodePathKeys) {
    filterDelimitedEnvEntries(env, nodePathKey, delimiter, (entry) =>
      isVoltaSharedNodePathEntry(entry, voltaHomeNormalized)
    )
  }

  const exactKeys = new Set(
    windows ? EXACT_PARENT_PM_ENV_KEYS.map((k) => k.toLowerCase()) : EXACT_PARENT_PM_ENV_KEYS
  )
  for (const key of Object.keys(env)) {
    const comparable = windows ? key.toLowerCase() : key
    if (
      exactKeys.has(comparable) ||
      PARENT_PM_ENV_PREFIXES.some((prefix) => comparable.startsWith(prefix))
    ) {
      delete env[key]
    }
  }
}
