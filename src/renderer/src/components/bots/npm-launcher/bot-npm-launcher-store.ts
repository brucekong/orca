import { create } from 'zustand'
import {
  formatShortBranchName,
  pickDefaultNpmScript,
  type PackageManagerKind
} from '../../../../../shared/bots/worktree-npm-scripts'
import type { Worktree } from '../../../../../shared/worktree/types'
import {
  collectUsedLauncherPorts,
  createInitialLauncherEntry,
  readWorktreeNpmManifest,
  scanRunningWorktreePorts,
  spawnWorktreeNpmScript,
  type DetectedLauncherLink,
  type WorktreeNpmLauncherEntry
} from './bot-npm-launcher-actions'
import { loadLauncherPrefs, saveLauncherPrefs } from './bot-npm-launcher-prefs'
import {
  ensureLauncherPtyListeners,
  trackLauncherPty,
  untrackLauncherPty
} from './bot-npm-launcher-pty-monitor'

export type {
  DetectedLauncherLink,
  WorktreeNpmLauncherEntry,
  WorktreeNpmScriptStatus
} from './bot-npm-launcher-actions'

type BotNpmLauncherStoreState = {
  byWorktreeId: Record<string, WorktreeNpmLauncherEntry>
  selectedWorktreeIdByBotKey: Record<string, string>
  packageManagerByWorktreeId: Record<string, PackageManagerKind>
  selectedScriptByWorktreeId: Record<string, string>
  selectWorktree: (botKey: string, worktreeId: string) => void
  loadWorktreeScripts: (worktree: Worktree, force?: boolean) => Promise<void>
  setPackageManager: (worktreeId: string, pm: PackageManagerKind) => void
  setSelectedScript: (worktreeId: string, scriptName: string) => void
  startScript: (worktree: Worktree) => Promise<void>
  stopScript: (worktreeId: string) => Promise<void>
  dismissStatusBarEntry: (worktreeId: string) => void
  refreshDetectedPorts: () => Promise<void>
}

function upsertEntry(
  prev: BotNpmLauncherStoreState,
  worktree: Worktree,
  patch: Partial<WorktreeNpmLauncherEntry>
): Pick<BotNpmLauncherStoreState, 'byWorktreeId'> {
  const current = prev.byWorktreeId[worktree.id] ?? createInitialLauncherEntry(worktree)
  return { byWorktreeId: { ...prev.byWorktreeId, [worktree.id]: { ...current, ...patch } } }
}

function patchEntry(
  prev: BotNpmLauncherStoreState,
  worktreeId: string,
  patch: Partial<WorktreeNpmLauncherEntry>
): Pick<BotNpmLauncherStoreState, 'byWorktreeId'> | typeof prev {
  const current = prev.byWorktreeId[worktreeId]
  if (!current) {
    return prev
  }
  return { byWorktreeId: { ...prev.byWorktreeId, [worktreeId]: { ...current, ...patch } } }
}

function patchRunningPtyEntry(ptyId: string, patch: Partial<WorktreeNpmLauncherEntry>): void {
  const match = Object.values(useBotNpmLauncherStore.getState().byWorktreeId).find(
    (entry) => entry.ptyId === ptyId && (entry.status === 'running' || entry.status === 'starting')
  )
  if (!match) {
    return
  }
  useBotNpmLauncherStore.setState((prev) => {
    const current = prev.byWorktreeId[match.worktreeId]
    return current && current.ptyId === ptyId ? patchEntry(prev, match.worktreeId, patch) : prev
  })
}

function finishPtyEntry(ptyId: string, exitCode: number, errorHint: string | null): void {
  patchRunningPtyEntry(ptyId, {
    status: exitCode !== 0 ? 'error' : 'stopped',
    error: errorHint,
    ptyId: null,
    detectedPorts: [],
    detectedLinks: []
  })
}

function updatePtyLinks(ptyId: string, detectedLinks: DetectedLauncherLink[]): void {
  patchRunningPtyEntry(ptyId, { detectedLinks })
}

const initialPrefs = loadLauncherPrefs()

export const useBotNpmLauncherStore = create<BotNpmLauncherStoreState>((set, get) => ({
  byWorktreeId: {},
  selectedWorktreeIdByBotKey: {},
  packageManagerByWorktreeId: initialPrefs.packageManagerByWorktreeId,
  selectedScriptByWorktreeId: initialPrefs.selectedScriptByWorktreeId,

  selectWorktree: (botKey, worktreeId) => {
    set((prev) => ({
      selectedWorktreeIdByBotKey: { ...prev.selectedWorktreeIdByBotKey, [botKey]: worktreeId }
    }))
  },

  loadWorktreeScripts: async (worktree, force = false) => {
    const existing = get().byWorktreeId[worktree.id]
    if (existing?.loadingScripts) {
      return
    }
    if (!force && existing && Object.keys(existing.scripts).length > 0 && !existing.loadError) {
      return
    }

    const shortName = formatShortBranchName(worktree.branch, worktree.displayName)
    const meta = {
      worktreeName: shortName,
      worktreePath: worktree.path,
      repoId: worktree.repoId
    }
    set((prev) => upsertEntry(prev, worktree, { ...meta, loadingScripts: true, loadError: null }))

    try {
      const { scripts, packageManager: detectedPm } = await readWorktreeNpmManifest(worktree.path)
      set((prev) => {
        const current = prev.byWorktreeId[worktree.id]
        const packageManager = prev.packageManagerByWorktreeId[worktree.id] ?? detectedPm
        const rememberedScript = prev.selectedScriptByWorktreeId[worktree.id]
        const selectedScript =
          current?.selectedScript && Object.hasOwn(scripts, current.selectedScript)
            ? current.selectedScript
            : rememberedScript && Object.hasOwn(scripts, rememberedScript)
              ? rememberedScript
              : pickDefaultNpmScript(scripts)
        return upsertEntry(prev, worktree, {
          ...meta,
          packageManager,
          scripts,
          selectedScript,
          loadingScripts: false,
          loadError: null
        })
      })
    } catch (error) {
      const loadError =
        (error instanceof Error ? error.message : String(error)) || 'Could not read package.json'
      set((prev) =>
        upsertEntry(prev, worktree, {
          loadingScripts: false,
          scripts: {},
          selectedScript: null,
          loadError
        })
      )
    }
  },

  setPackageManager: (worktreeId, pm) => {
    set((prev) => {
      const packageManagerByWorktreeId = { ...prev.packageManagerByWorktreeId, [worktreeId]: pm }
      saveLauncherPrefs({
        packageManagerByWorktreeId,
        selectedScriptByWorktreeId: prev.selectedScriptByWorktreeId
      })
      return { packageManagerByWorktreeId, ...patchEntry(prev, worktreeId, { packageManager: pm }) }
    })
  },

  setSelectedScript: (worktreeId, scriptName) => {
    set((prev) => {
      const selectedScriptByWorktreeId = {
        ...prev.selectedScriptByWorktreeId,
        [worktreeId]: scriptName
      }
      saveLauncherPrefs({
        packageManagerByWorktreeId: prev.packageManagerByWorktreeId,
        selectedScriptByWorktreeId
      })
      return {
        selectedScriptByWorktreeId,
        ...patchEntry(prev, worktreeId, { selectedScript: scriptName })
      }
    })
  },

  startScript: async (worktree) => {
    ensureLauncherPtyListeners({
      onPtyFinished: finishPtyEntry,
      onPtyLinksDetected: updatePtyLinks
    })
    if (!get().byWorktreeId[worktree.id]?.selectedScript) {
      await get().loadWorktreeScripts(worktree)
    }
    const entry = get().byWorktreeId[worktree.id]
    const scriptName = entry?.selectedScript
    if (!entry || !scriptName || entry.status === 'running' || entry.status === 'starting') {
      return
    }

    set((prev) => ({
      byWorktreeId: {
        ...prev.byWorktreeId,
        [worktree.id]: {
          ...entry,
          status: 'starting',
          error: null,
          detectedLinks: [],
          visibleInStatusBar: true
        }
      }
    }))

    try {
      const usedPorts = collectUsedLauncherPorts(Object.values(get().byWorktreeId), worktree.id)
      const { ptyId, tabId, allocatedPort } = await spawnWorktreeNpmScript({
        worktree,
        packageManager: entry.packageManager,
        scriptName,
        scriptCmd: entry.scripts[scriptName],
        usedPorts
      })
      trackLauncherPty(ptyId, `${entry.packageManager} ${scriptName}`)
      set((prev) => ({
        byWorktreeId: {
          ...prev.byWorktreeId,
          [worktree.id]: {
            ...(prev.byWorktreeId[worktree.id] ?? entry),
            status: 'running',
            ptyId,
            tabId,
            allocatedPort,
            detectedPorts: [],
            error: null,
            startedAt: Date.now(),
            visibleInStatusBar: true
          }
        }
      }))
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      set((prev) => ({
        byWorktreeId: {
          ...prev.byWorktreeId,
          [worktree.id]: {
            ...(prev.byWorktreeId[worktree.id] ?? entry),
            status: 'error',
            ptyId: null,
            error: message || 'Failed to start script'
          }
        }
      }))
    }
  },

  stopScript: async (worktreeId) => {
    const entry = get().byWorktreeId[worktreeId]
    if (!entry) {
      return
    }
    const ptyId = entry.ptyId
    if (ptyId) {
      untrackLauncherPty(ptyId)
    }
    set((prev) =>
      patchEntry(prev, worktreeId, {
        status: 'stopped',
        ptyId: null,
        detectedPorts: [],
        detectedLinks: []
      })
    )
    if (ptyId) {
      await window.api.pty.kill(ptyId).catch(() => undefined)
    }
  },

  dismissStatusBarEntry: (worktreeId) => {
    set((prev) => {
      const current = prev.byWorktreeId[worktreeId]
      if (!current || current.status === 'running' || current.status === 'starting') {
        return prev
      }
      return patchEntry(prev, worktreeId, { visibleInStatusBar: false })
    })
  },

  refreshDetectedPorts: async () => {
    const runningIds = Object.values(get().byWorktreeId)
      .filter((entry) => entry.status === 'running')
      .map((entry) => entry.worktreeId)
    if (runningIds.length === 0) {
      return
    }
    try {
      const scannedByWorktree = await scanRunningWorktreePorts(runningIds)
      set((prev) => {
        let changed = false
        const nextByWorktreeId = { ...prev.byWorktreeId }
        for (const worktreeId of runningIds) {
          const current = nextByWorktreeId[worktreeId]
          const matchedPorts = scannedByWorktree[worktreeId]
          if (!current || current.status !== 'running' || !matchedPorts) {
            continue
          }
          if (
            matchedPorts.length !== current.detectedPorts.length ||
            matchedPorts.some((port, index) => port !== current.detectedPorts[index])
          ) {
            nextByWorktreeId[worktreeId] = { ...current, detectedPorts: matchedPorts }
            changed = true
          }
        }
        return changed ? { byWorktreeId: nextByWorktreeId } : prev
      })
    } catch {
      // Ignore transient scan errors while polling.
    }
  }
}))
