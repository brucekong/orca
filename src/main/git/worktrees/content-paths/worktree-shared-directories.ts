import { isWslUserActFor } from '../../../wsl/discovery/wsl-user-act-scope'
import { stat } from 'node:fs/promises'
import {
  guardWslUncPathAccess,
  wslDistroForPath,
  wslStopTripwireForPath
} from '../../../wsl/filesystem/wsl-unc-access-gate'
import { join } from 'node:path'
import { checkIgnoredPaths } from '../../source-control/ignores/check-ignored-paths'
import type { GitRuntimeOptions } from '../../command-runner/git-runtime-options'
import { hasCheckoutOnlyArchiveHook } from '../../../workspace-hooks/checkout-only-archive-hook'
import { getEffectiveHooksFromConfig } from '../../../workspace-hooks/effective-hook-config'
import { loadHooksAsync, readHooksFileAsync } from '../../../workspace-hooks/hooks'
import type { Repo } from '../../../../shared/repository/repo-types'
import { mapWithConcurrency } from '../../../../shared/concurrency/map-with-concurrency'
import { getSafeRelativePath } from './worktree-symlink-detection'

export const DEFAULT_AUTO_SHARED_DIRECTORIES: readonly string[] = ['node_modules']

export type ResolveWorktreeSharedDirectoriesOptions = GitRuntimeOptions & {
  symlinkPaths?: readonly string[]
}

const CONFIGURED_SHARED_DIRECTORIES_CACHE_TTL_MS = 30_000
const CONFIG_READ_FAILURE_TTL_MS = 2_000
const MAX_CONFIGURED_SHARED_DIRECTORIES_CACHE_ENTRIES = 512
// Bound filesystem fan-out while overlapping independent probes.
const SHARED_DIRECTORY_STAT_CONCURRENCY = 8
type CleanupWait = { wait: AbortSignal; scan?: AbortSignal }
type SharedDirectoryRead = {
  directories: Promise<readonly string[] | null>
  expiresAt: number
  loaded?: readonly string[]
  waking: boolean
  cleanupWait?: CleanupWait
  invalidVersion?: string
  unreadable?: boolean
}

type ConfigPurpose = 'read' | 'stage' | 'review' | 'remove'

const configuredByRepo = new Map<string, SharedDirectoryRead>()

function readSharedDirectoryConfig(repoPath: string, invalidVersion?: string) {
  if (!wslDistroForPath(repoPath)) {
    return readHooksFileAsync(repoPath, undefined, invalidVersion)
  }
  return guardWslUncPathAccess(repoPath, async () => {
    const check = wslStopTripwireForPath(repoPath)
    const result = await readHooksFileAsync(repoPath, check, invalidVersion)
    check()
    return result
  })
}

async function configuredDirectories(repoPath: string, purpose: ConfigPurpose | CleanupWait) {
  const now = Date.now()
  const entry = configuredByRepo.get(repoPath)
  const cached = entry && entry.expiresAt > now ? entry : undefined
  if (typeof purpose === 'string' && purpose !== 'read') {
    // Mutations must neither wait for nor replace an unfinished Status read.
    const config = await (purpose === 'remove'
      ? readHooksFileAsync(repoPath)
      : readSharedDirectoryConfig(repoPath))
    if (purpose === 'stage' && config.unreadable) {
      throw new Error(
        'Could not read shared directories from orca.yaml. Check the file or stage paths individually.'
      )
    }
    const current = config.hooks?.worktree?.sharedDirectories ?? []
    // Stage excludes both lists. Removal verifies the actual link against the current settings.
    return purpose !== 'remove' && cached?.loaded ? [...cached.loaded, ...current] : current
  }

  configuredByRepo.delete(repoPath)
  const distro = cached?.loaded ? null : wslDistroForPath(repoPath)
  const waking = !!distro && isWslUserActFor(distro)
  const cleanupWait = typeof purpose === 'object' ? purpose : undefined
  if (cached && (!waking || cached.waking)) {
    configuredByRepo.set(repoPath, cached)
    // Don't spend every checkout's timeout on the same stalled read.
    if (cleanupWait && !cached.loaded) {
      if (cached.cleanupWait?.wait.aborted && cached.cleanupWait.scan === cleanupWait.scan) {
        return null
      }
      if (!cached.cleanupWait || cached.cleanupWait.scan !== cleanupWait.scan) {
        cached.cleanupWait = cleanupWait
      }
    }
    return cached.directories
  }
  const read: SharedDirectoryRead = {
    waking,
    cleanupWait,
    expiresAt: now + CONFIGURED_SHARED_DIRECTORIES_CACHE_TTL_MS,
    directories: readSharedDirectoryConfig(repoPath, entry?.invalidVersion).then(
      ({ hooks, unreadable, invalidVersion }) => {
        read.cleanupWait = undefined
        if (unreadable) {
          read.invalidVersion = invalidVersion
          read.expiresAt = Date.now() + CONFIG_READ_FAILURE_TTL_MS
        }
        read.loaded = hooks?.worktree?.sharedDirectories ?? []
        read.unreadable = unreadable
        // Give a transient failure one retry before reusing the conservative Git result.
        return unreadable && !entry?.unreadable ? null : read.loaded
      },
      (error: unknown) => {
        if (configuredByRepo.get(repoPath) === read) {
          configuredByRepo.delete(repoPath)
        }
        throw error
      }
    )
  }
  configuredByRepo.set(repoPath, read)
  if (configuredByRepo.size > MAX_CONFIGURED_SHARED_DIRECTORIES_CACHE_ENTRIES) {
    const oldest = configuredByRepo.keys().next()
    if (!oldest.done) {
      configuredByRepo.delete(oldest.value)
    }
  }
  return read.directories
}

/** Configured and default link candidates; pair with findExistingWorktreeSymlinkPaths to preserve user-owned regular files. */
export async function getWorktreeSharedLinkPathsAsync(
  repo: Pick<Repo, 'path' | 'symlinkPaths'>,
  purpose: ConfigPurpose = 'read'
): Promise<string[]> {
  return combineLinkPaths(repo, (await configuredDirectories(repo.path, purpose)) ?? [])
}

export async function readCleanupLinkPaths(repo: Repo, cleanup: CleanupWait) {
  const configured = await configuredDirectories(repo.path, cleanup)
  return configured && combineLinkPaths(repo, configured)
}

/** Stage All and Create PR are explicit actions. Polling must never wake a distro. */
export function getInteractiveSharedLinkPaths(
  repo: Pick<Repo, 'path' | 'symlinkPaths'>,
  purpose: 'stage' | 'review' = 'stage'
) {
  const read = () => getWorktreeSharedLinkPathsAsync(repo, purpose)
  return wslDistroForPath(repo.path)
    ? guardWslUncPathAccess(repo.path, read, { wake: true })
    : read()
}

function combineLinkPaths(repo: Pick<Repo, 'symlinkPaths'>, configured: readonly string[]) {
  return [...new Set([...(repo.symlinkPaths ?? []), ...configured, ...DEFAULT_AUTO_SHARED_DIRECTORIES])]
}

export async function readWorktreeRemovalConfig(repo: Repo, worktreePath: string) {
  const root = await readHooksFileAsync(repo.path)
  return {
    hooks: getEffectiveHooksFromConfig(repo, root.hooks),
    archiveOnlyInCheckout: await hasCheckoutOnlyArchiveHook(repo, worktreePath, root),
    linkedPaths: combineLinkPaths(repo, root.hooks?.worktree?.sharedDirectories ?? [])
  }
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
  const configured = normalizePathSet((await configuredDirectories(repoPath, 'read')) ?? [])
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
