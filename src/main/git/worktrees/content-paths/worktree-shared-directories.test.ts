import { execFileSync } from 'node:child_process'
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createWorktreeSharedPaths } from '../../../ipc/worktrees/linked-paths/worktree-symlinks'
import { ensureGitInfoExcludeEntry } from '../../source-control/ignores/git-info-exclude'
import {
  getWorktreeSharedLinkPaths,
  getWorktreeSharedLinkPathsAsync,
  omitIncludedDefaultSharedDirectories,
  resolveWorktreeSharedDirectories
} from './worktree-shared-directories'

const posixIt = process.platform === 'win32' ? it.skip : it

describe('resolveWorktreeSharedDirectories', () => {
  let root: string
  let repoPath: string
  let warn: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'orca-shared-dirs-'))
    repoPath = join(root, 'repo')
    mkdirSync(repoPath, { recursive: true })
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    warn.mockRestore()
    rmSync(root, { recursive: true, force: true })
  })

  it('auto-includes node_modules when it exists as a directory in the primary checkout', async () => {
    mkdirSync(join(repoPath, 'node_modules'))
    await expect(resolveWorktreeSharedDirectories(repoPath)).resolves.toEqual(['node_modules'])
  })

  it('skips node_modules when it does not exist or is a regular file', async () => {
    await expect(resolveWorktreeSharedDirectories(repoPath)).resolves.toEqual([])
    writeFileSync(join(repoPath, 'node_modules'), 'not a dir\n')
    await expect(resolveWorktreeSharedDirectories(repoPath)).resolves.toEqual([])
  })

  it('skips default node_modules when already handled by orca.yaml include, symlinkPaths, or .worktreeinclude', async () => {
    mkdirSync(join(repoPath, 'node_modules'))
    writeFileSync(join(repoPath, 'orca.yaml'), 'worktree:\n  include:\n    - node_modules\n')
    await expect(resolveWorktreeSharedDirectories(repoPath)).resolves.toEqual([])

    rmSync(join(repoPath, 'orca.yaml'))
    await expect(
      resolveWorktreeSharedDirectories(repoPath, { symlinkPaths: ['./node_modules/'] })
    ).resolves.toEqual([])

    const resolved = await resolveWorktreeSharedDirectories(repoPath)
    await expect(
      omitIncludedDefaultSharedDirectories(repoPath, resolved, ['node_modules'])
    ).resolves.toEqual([])
  })

  it('includes node_modules in getWorktreeSharedLinkPaths helpers', async () => {
    expect(getWorktreeSharedLinkPaths({ path: repoPath, symlinkPaths: [] })).toContain(
      'node_modules'
    )
    await expect(
      getWorktreeSharedLinkPathsAsync({ path: repoPath, symlinkPaths: [] })
    ).resolves.toContain('node_modules')
  })
})

describe('node_modules worktree symlink + git info/exclude end-to-end', () => {
  let root: string
  let primary: string
  let worktree: string

  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), 'orca-nm-e2e-')))
    primary = join(root, 'primary')
    worktree = join(root, 'worktree-feat')
    mkdirSync(primary, { recursive: true })
    vi.stubEnv('GIT_CONFIG_GLOBAL', join(root, 'no-global-config'))
    vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1')
    execFileSync('git', ['init', '--quiet', '--initial-branch=main'], { cwd: primary })
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: primary })
    execFileSync('git', ['config', 'user.name', 'Test User'], { cwd: primary })
    // Trailing-slash ignore matches directories, not symlinks (#11077).
    writeFileSync(join(primary, '.gitignore'), 'node_modules/\n')
    execFileSync('git', ['add', '.gitignore'], { cwd: primary })
    execFileSync('git', ['commit', '--quiet', '-m', 'init'], { cwd: primary })
    mkdirSync(join(primary, 'node_modules', 'pkg'), { recursive: true })
    writeFileSync(join(primary, 'node_modules', 'pkg', 'index.js'), 'module.exports = 42\n')
    execFileSync('git', ['worktree', 'add', '--quiet', '-b', 'feat', worktree, 'main'], {
      cwd: primary
    })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    rmSync(root, { recursive: true, force: true })
  })

  posixIt(
    'symlinks node_modules and updates .git/info/exclude so git add -A does not stage the symlink',
    async () => {
      const sharedDirs = await resolveWorktreeSharedDirectories(primary)
      expect(sharedDirs).toEqual(['node_modules'])

      await createWorktreeSharedPaths(primary, worktree, sharedDirs)

      expect(lstatSync(join(worktree, 'node_modules')).isSymbolicLink()).toBe(true)
      expect(readFileSync(join(worktree, 'node_modules', 'pkg', 'index.js'), 'utf8')).toBe(
        'module.exports = 42\n'
      )

      // Idempotency check on .git/info/exclude.
      await ensureGitInfoExcludeEntry(worktree, 'node_modules')
      const excludeContent = readFileSync(join(primary, '.git', 'info', 'exclude'), 'utf8')
      expect(
        excludeContent.split(/\r?\n/).filter((line) => line.trim() === 'node_modules')
      ).toEqual(['node_modules'])

      expect(
        execFileSync('git', ['check-ignore', 'node_modules'], {
          cwd: worktree,
          encoding: 'utf8'
        }).trim()
      ).toBe('node_modules')
      expect(
        execFileSync('git', ['status', '--porcelain'], { cwd: worktree, encoding: 'utf8' })
      ).toBe('')

      execFileSync('git', ['add', '-A'], { cwd: worktree })
      expect(
        execFileSync('git', ['status', '--porcelain'], { cwd: worktree, encoding: 'utf8' })
      ).toBe('')
    }
  )
})
