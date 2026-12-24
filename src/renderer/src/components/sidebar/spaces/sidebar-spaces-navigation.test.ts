import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as WindowOwnershipIdentity from '@/lib/workspace/ownership/window-ownership-identity'
import { useAppStore } from '@/store'
import { makeWorktree } from '@/store/slices/worktrees/worktree.test-fixture'
import { worktreeWorkspaceKey } from '../../../../../shared/workspace/identity/workspace-scope'
import { setWorktreeNavActivator } from '@/store/slices/ui/workspace-navigation-history'
import {
  ALL_SPACE_ID,
  flushPendingSpaceTargetRestore,
  readSidebarSpacesSnapshot,
  setActiveSidebarSpace,
  syncSidebarSpaceToActiveTarget
} from './sidebar-spaces-store'
import { writeSidebarSpacesSnapshot } from './sidebar-spaces-snapshot'

vi.mock('@/lib/workspace/ownership/window-ownership-identity', async (importOriginal) => {
  const actual = await importOriginal<typeof WindowOwnershipIdentity>()
  return {
    ...actual,
    isMainWindow: () => true
  }
})

describe('cross-space navigation history and space restore', () => {
  const b1 = makeWorktree({ id: 'repoB::/b1', repoId: 'repoB' })
  const a1 = makeWorktree({ id: 'repoA::/a1', repoId: 'repoA' })
  const a2 = makeWorktree({ id: 'repoA::/a2', repoId: 'repoA' })
  const allWorktrees = [b1, a1, a2]

  const activateWorktree = (worktreeId: string, recordVisit = true): boolean => {
    const wt = allWorktrees.find((item) => item.id === worktreeId)
    if (!wt) {
      return false
    }
    useAppStore.setState({
      activeWorktreeId: wt.id,
      activeWorkspaceKey: worktreeWorkspaceKey(wt.id),
      activeWorkspaceExecutionHostId: wt.hostId ?? null,
      activeRepoId: wt.repoId
    })
    if (recordVisit && !useAppStore.getState().isNavigatingHistory) {
      useAppStore.getState().recordWorktreeVisit(wt.id)
    }
    syncSidebarSpaceToActiveTarget()
    return true
  }

  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value)
      },
      removeItem: (key: string) => {
        storage.delete(key)
      },
      clear: () => {
        storage.clear()
      }
    })
    useAppStore.setState({
      activeWorktreeId: null,
      activeWorkspaceKey: null,
      activeWorkspaceExecutionHostId: null,
      activeRepoId: null,
      worktreeNavHistory: [],
      worktreeNavHistoryIndex: -1,
      isNavigatingHistory: false,
      worktreesByRepo: { repoA: [a1, a2], repoB: [b1] },
      folderWorkspaces: [],
      getKnownWorktreeById: (id) => allWorktrees.find((wt) => wt.id === id)
    })

    setWorktreeNavActivator((worktreeId) => activateWorktree(worktreeId, false))

    writeSidebarSpacesSnapshot({
      spaces: [
        { id: 'spaceA', name: 'Space A', icon: 'A', botKeys: [], repoIds: ['repoA'] },
        { id: 'spaceB', name: 'Space B', icon: 'B', botKeys: [], repoIds: ['repoB'] }
      ],
      activeSpaceId: 'spaceB',
      lastActiveBySpaceId: {
        spaceA: { kind: 'worktree', worktreeId: a1.id, hostId: null },
        spaceB: { kind: 'worktree', worktreeId: b1.id, hostId: null }
      }
    })
  })

  it('returns to the clicked item in Space A after swiping back to Space B and navigating back', () => {
    // 1. Start in Space B on b1
    activateWorktree(b1.id)
    expect(useAppStore.getState().worktreeNavHistory).toEqual([b1.id])

    // 2. Swipe to Space A (restores a1 on settle)
    setActiveSidebarSpace('spaceA', { restoreTarget: 'on-settle' })
    flushPendingSpaceTargetRestore('spaceA')
    expect(useAppStore.getState().activeWorktreeId).toBe(a1.id)
    expect(useAppStore.getState().worktreeNavHistory).toEqual([b1.id, a1.id])

    // 3. Click a2 in Space A
    activateWorktree(a2.id)
    expect(useAppStore.getState().worktreeNavHistory).toEqual([b1.id, a1.id, a2.id])

    // 4. Swipe back to Space B (restores b1 on settle and records b1 in history)
    setActiveSidebarSpace('spaceB', { restoreTarget: 'on-settle' })
    flushPendingSpaceTargetRestore('spaceB')
    expect(useAppStore.getState().activeWorktreeId).toBe(b1.id)
    expect(useAppStore.getState().worktreeNavHistory).toEqual([b1.id, a1.id, a2.id, b1.id])

    // 5. Trigger Back -> must land on a2 in Space A (not stay on b1)
    useAppStore.getState().goBackWorktree()
    expect(useAppStore.getState().activeWorktreeId).toBe(a2.id)
    expect(readSidebarSpacesSnapshot().activeSpaceId).toBe('spaceA')
    expect(useAppStore.getState().worktreeNavHistory).toEqual([b1.id, a1.id, a2.id, b1.id])

    // 6. Trigger Forward -> must return to b1 in Space B
    useAppStore.getState().goForwardWorktree()
    expect(useAppStore.getState().activeWorktreeId).toBe(b1.id)
    expect(readSidebarSpacesSnapshot().activeSpaceId).toBe('spaceB')
  })

  it('returns to Space B when swiping to Space A restores a1 and immediately navigating back', () => {
    activateWorktree(b1.id)
    setActiveSidebarSpace('spaceA', { restoreTarget: 'on-settle' })
    flushPendingSpaceTargetRestore('spaceA')
    expect(useAppStore.getState().activeWorktreeId).toBe(a1.id)

    useAppStore.getState().goBackWorktree()
    expect(useAppStore.getState().activeWorktreeId).toBe(b1.id)
    expect(readSidebarSpacesSnapshot().activeSpaceId).toBe('spaceB')
  })

  it('does not let a pending on-settle restore overwrite a target activated by back/forward or click', () => {
    activateWorktree(b1.id)
    setActiveSidebarSpace('spaceA', { restoreTarget: 'on-settle' })
    // User clicks a2 before the slide animation finishes and flushes restore
    activateWorktree(a2.id)
    flushPendingSpaceTargetRestore('spaceA')
    expect(useAppStore.getState().activeWorktreeId).toBe(a2.id)

    // Navigating back to Space B and forward to a2 also leaves pending restore cleared
    useAppStore.getState().goBackWorktree()
    flushPendingSpaceTargetRestore(ALL_SPACE_ID)
    expect(useAppStore.getState().activeWorktreeId).toBe(b1.id)
  })
})
