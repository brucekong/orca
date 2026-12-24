import type { PackageManagerKind } from '../../../../../shared/bots/worktree-npm-scripts'

const LAUNCHER_PREFS_STORAGE_KEY = 'orca.botNpmLauncher.prefs.v1'

export type LauncherPrefs = {
  packageManagerByWorktreeId: Record<string, PackageManagerKind>
  selectedScriptByWorktreeId: Record<string, string>
}

function isPackageManagerKind(value: unknown): value is PackageManagerKind {
  return value === 'npm' || value === 'pnpm' || value === 'yarn' || value === 'bun'
}

export function loadLauncherPrefs(): LauncherPrefs {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { packageManagerByWorktreeId: {}, selectedScriptByWorktreeId: {} }
  }
  try {
    const raw = window.localStorage.getItem(LAUNCHER_PREFS_STORAGE_KEY)
    if (!raw) {
      return { packageManagerByWorktreeId: {}, selectedScriptByWorktreeId: {} }
    }
    const parsed = JSON.parse(raw) as Partial<LauncherPrefs>
    const packageManagerByWorktreeId: Record<string, PackageManagerKind> = {}
    if (
      parsed.packageManagerByWorktreeId &&
      typeof parsed.packageManagerByWorktreeId === 'object'
    ) {
      for (const [k, v] of Object.entries(parsed.packageManagerByWorktreeId)) {
        if (isPackageManagerKind(v)) {
          packageManagerByWorktreeId[k] = v
        }
      }
    }
    const selectedScriptByWorktreeId: Record<string, string> = {}
    if (
      parsed.selectedScriptByWorktreeId &&
      typeof parsed.selectedScriptByWorktreeId === 'object'
    ) {
      for (const [k, v] of Object.entries(parsed.selectedScriptByWorktreeId)) {
        if (typeof v === 'string' && v.length > 0) {
          selectedScriptByWorktreeId[k] = v
        }
      }
    }
    return { packageManagerByWorktreeId, selectedScriptByWorktreeId }
  } catch {
    return { packageManagerByWorktreeId: {}, selectedScriptByWorktreeId: {} }
  }
}

export function saveLauncherPrefs(prefs: LauncherPrefs): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }
  try {
    window.localStorage.setItem(LAUNCHER_PREFS_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore quota or storage unavailability errors.
  }
}
