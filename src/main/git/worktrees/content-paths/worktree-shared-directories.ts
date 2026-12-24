import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { checkIgnoredPaths } from '../../source-control/ignores/check-ignored-paths'
import type { GitRuntimeOptions } from '../../command-runner/git-runtime-options'
import { loadHooks, loadHooksAsync } from '../../../workspace-hooks/hooks'
import type { Repo } from '../../../../shared/repository/repo-types'
import { mapWithConcurrency } from '../../../../shared/concurrency/map-with-concurrency'
import { getSafeRelativePath } from './worktree-symlink-detection'

export const DEFAULT_AUTO_SHARED_DIRECTORIES: readonly string[] = ['node_modules']

export type ResolveWorktreeSharedDirectoriesOptions = GitRuntimeOptions & {
  symlinkPaths?: readonly string[]
}

const CONFIGURED_SHARED_DIRECTORIES_CACHE_TTL_MS = 30_000
export const MAX_CONFIGURED_SHARED_DIRECTORIES_CACHE_ENTRIES = 512
// Bound filesystem fan-out while overlapping independent probes.
const SHARED_DIRECTORY_STAT_CONCURRENCY = 8
const configuredSharedDirectoriesByRepoPath = new Map<
  string,
  { directories: string[]; expiresAt: number }
>()

function setCachedConfiguredWorktreeSharedDirectories(
  repoPath: string,
  configured: string[],
  expiresAt: number
): void {
  configuredSharedDirectoriesByRepoPath.set(repoPath, {
    directories: configured,
    expiresAt
  })
  while (
    configuredSharedDirectoriesByRepoPath.size > MAX_CONFIGURED_SHARED_DIRECTORIES_CACHE_ENTRIES
  ) {
    const oldest = configuredSharedDirectoriesByRepoPath.keys().next()
    if (oldest.done || oldest.value === repoPath) {
      break
    }
    configuredSharedDirectoriesByRepoPath.delete(oldest.value)
  }
}

/** Return the cached readonly names; removal needs them before existence/ignore filtering drops shared links. */
export function getConfiguredWorktreeSharedDirectories(repoPath: string): readonly string[] {
  const cached = configuredSharedDirectoriesByRepoPath.get(repoPath)
  const now = Date.now()
  if (cached && cached.expiresAt > now) {
    configuredSharedDirectoriesByRepoPath.delete(repoPath)
    configuredSharedDirectoriesByRepoPath.set(repoPath, cached)
    return cached.directories
  }
  const configured = loadHooks(repoPath)?.worktree?.sharedDirectories ?? []
  setCachedConfiguredWorktreeSharedDirectories(
    repoPath,
    configured,
    now + CONFIGURED_SHARED_DIRECTORIES_CACHE_TTL_MS
  )
  return configured
}

export async function getConfiguredWorktreeSharedDirectoriesAsync(
  repoPath: string
): Promise<readonly string[]> {
  const cached = configuredSharedDirectoriesByRepoPath.get(repoPath)
  const now = Date.now()
  if (cached && cached.expiresAt > now) {
    configuredSharedDirectoriesByRepoPath.delete(repoPath)
    configuredSharedDirectoriesByRepoPath.set(repoPath, cached)
    return cached.directories
  }
  const configured = (await loadHooksAsync(repoPath))?.worktree?.sharedDirectories ?? []
  setCachedConfiguredWorktreeSharedDirectories(
    repoPath,
    configured,
    now + CONFIGURED_SHARED_DIRECTORIES_CACHE_TTL_MS
  )
  return configured
}

/** Configured and default link candidates; pair with findExistingWorktreeSymlinkPaths to preserve user-owned regular files. */
export function getWorktreeSharedLinkPaths(repo: Pick<Repo, 'path' | 'symlinkPaths'>): string[] {
  return Array.from(
    new Set([
      ...(repo.symlinkPaths ?? []),
      ...getConfiguredWorktreeSharedDirectories(repo.path),
      ...DEFAULT_AUTO_SHARED_DIRECTORIES
    ])
  )
}

export async function getWorktreeSharedLinkPathsAsync(
  repo: Pick<Repo, 'path' | 'symlinkPaths'>
): Promise<string[]> {
  return Array.from(
    new Set([
      ...(repo.symlinkPaths ?? []),
      ...(await getConfiguredWorktreeSharedDirectoriesAsync(repo.path)),
      ...DEFAULT_AUTO_SHARED_DIRECTORIES
    ])
  )
}

function normalizePathSet(paths: readonly string[]): Set<string> {
  const normalized = new Set<string>()
  for (const rawPath of paths) {
    const safePath = getSafeRelativePath(rawPath)
    if (safePath.safe) {
      normalized.add(safePath.rel)
    }
  }
  return normalized
}

async function isDirectoryPath(targetPath: string): Promise<boolean> {
  try {
    return (await stat(targetPath)).isDirectory()
  } catch {
    return false
  }
}

/** Drop default auto-shared entries when `.worktreeinclude` explicitly copies them instead. */
export async function omitIncludedDefaultSharedDirectories(
  repoPath: string,
  sharedDirectories: readonly string[],
  worktreeIncludePaths: readonly string[]
): Promise<string[]> {
  if (sharedDirectories.length === 0 || worktreeIncludePaths.length === 0) {
    return [...sharedDirectories]
  }
  const included = normalizePathSet(worktreeIncludePaths)
  const configured = normalizePathSet(await getConfiguredWorktreeSharedDirectoriesAsync(repoPath))
  return sharedDirectories.filter(
    (entry) =>
      !DEFAULT_AUTO_SHARED_DIRECTORIES.includes(entry) ||
      configured.has(entry) ||
      !included.has(entry)
  )
}

/** Share configured gitignored directories plus eligible default directories; failures return [] so sharing cannot block creation. */
export async function resolveWorktreeSharedDirectories(
  repoPath: string,
  options: ResolveWorktreeSharedDirectoriesOptions = {}
): Promise<string[]> {
  try {
    const hooks = await loadHooksAsync(repoPath)
    const configured = hooks?.worktree?.sharedDirectories ?? []
    const handledByOtherConfig = normalizePathSet([
      ...configured,
      ...(hooks?.worktree?.include ?? []),
      ...(options.symlinkPaths ?? [])
    ])

    const autoShared: string[] = []
    for (const defaultDir of DEFAULT_AUTO_SHARED_DIRECTORIES) {
      if (
        !handledByOtherConfig.has(defaultDir) &&
        (await isDirectoryPath(join(repoPath, defaultDir)))
      ) {
        autoShared.push(defaultDir)
      }
    }

    if (configured.length === 0) {
      return autoShared.sort()
    }

    // Preserve configured order for deterministic warnings while probing concurrently.
    const probes = await mapWithConcurrency(
      configured,
      SHARED_DIRECTORY_STAT_CONCURRENCY,
      async (relativePath) => {
        try {
          return {
            relativePath,
            exists: true,
            isDirectory: (await stat(join(repoPath, relativePath))).isDirectory()
          }
        } catch {
          return { relativePath, exists: false, isDirectory: false }
        }
      }
    )
    const existing: string[] = []
    for (const probe of probes) {
      if (!probe.exists) {
        continue
      }
      if (probe.isDirectory) {
        existing.push(probe.relativePath)
      } else {
        console.warn(
          `[worktree-shared-directories] Skipping "${probe.relativePath}": sharedDirectories entries must be directories`
        )
      }
    }
    const ignored =
      existing.length > 0
        ? new Set(await checkIgnoredPaths(repoPath, existing, options))
        : new Set()
    for (const relativePath of existing) {
      if (!ignored.has(relativePath)) {
        console.warn(
          `[worktree-shared-directories] Skipping "${relativePath}": only gitignored directories can be shared`
        )
      }
    }
    return Array.from(
      new Set([...existing.filter((relativePath) => ignored.has(relativePath)), ...autoShared])
    ).sort()
  } catch (error) {
    console.warn('[worktree-shared-directories] Failed to resolve shared directories:', error)
    return []
  }
}
