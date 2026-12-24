import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { resolveGitCommonDirectory } from '../../../../shared/git/metadata/git-common-directory'
import { gitExecFileAsync } from '../../command-runner/git-exec-file'
import {
  type GitRuntimeOptions,
  gitOptionsForWorktree
} from '../../command-runner/git-runtime-options'

async function resolveGitInfoExcludePath(
  repoOrWorktreePath: string,
  options: GitRuntimeOptions
): Promise<string | null> {
  const commonDir = await resolveGitCommonDirectory(repoOrWorktreePath, {
    wslDistro: options.wslDistro
  }).catch(() => null)
  if (commonDir) {
    return join(commonDir, 'info', 'exclude')
  }
  try {
    const { stdout } = await gitExecFileAsync(
      ['rev-parse', '--git-path', 'info/exclude'],
      gitOptionsForWorktree(repoOrWorktreePath, options)
    )
    const trimmed = stdout.trim()
    return trimmed ? resolve(repoOrWorktreePath, trimmed) : null
  } catch {
    return null
  }
}

/** Idempotently ensure an ignore pattern exists in the repo's `.git/info/exclude`. */
export async function ensureGitInfoExcludeEntry(
  repoOrWorktreePath: string,
  entry: string,
  options: GitRuntimeOptions = {}
): Promise<void> {
  try {
    const excludePath = await resolveGitInfoExcludePath(repoOrWorktreePath, options)
    if (!excludePath) {
      return
    }
    let existing = ''
    try {
      existing = await readFile(excludePath, 'utf8')
    } catch (error) {
      if ((error as { code?: unknown })?.code !== 'ENOENT') {
        return
      }
    }
    if (existing.split(/\r?\n/).some((line) => line.trim() === entry)) {
      return
    }
    await mkdir(dirname(excludePath), { recursive: true })
    const prefix = existing.length > 0 && !existing.endsWith('\n') ? '\n' : ''
    await writeFile(excludePath, `${existing}${prefix}${entry}\n`, 'utf8')
  } catch (error) {
    console.warn(`[git-info-exclude] Failed to ensure "${entry}" in info/exclude:`, error)
  }
}
