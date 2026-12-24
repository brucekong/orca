import {
  isTargetInSpace,
  restoreTargetForSpace,
  type SidebarSpace,
  type SidebarSpaceActiveTarget
} from './sidebar-spaces-target'

let suppressedSyncTarget: SidebarSpaceActiveTarget | null = null

function isSameTarget(
  a: SidebarSpaceActiveTarget | null | undefined,
  b: SidebarSpaceActiveTarget | null | undefined
): boolean {
  if (!a || !b || a.kind !== b.kind) {
    return false
  }
  if (a.kind === 'bot' && b.kind === 'bot') {
    return a.botKey === b.botKey
  }
  if (a.kind === 'group' && b.kind === 'group') {
    return a.groupKey === b.groupKey
  }
  if (a.kind === 'worktree' && b.kind === 'worktree') {
    return a.worktreeId === b.worktreeId && (a.hostId ?? null) === (b.hostId ?? null)
  }
  return false
}

export function setSuppressedRestoredSpaceTarget(
  target: SidebarSpaceActiveTarget | null | undefined
): void {
  suppressedSyncTarget = target ?? null
}

export function consumeRestoredSpaceTargetSyncSuppression(
  target: SidebarSpaceActiveTarget | null
): boolean {
  if (!suppressedSyncTarget) {
    return false
  }
  const matches = isSameTarget(suppressedSyncTarget, target)
  suppressedSyncTarget = null
  return matches
}

export function restoreTargetForResolvedSpace(
  spaceId: string,
  target: SidebarSpaceActiveTarget | null | undefined,
  targetSpace: SidebarSpace | null,
  spaces: readonly SidebarSpace[],
  getActiveSpaceId: () => string
): void {
  setSuppressedRestoredSpaceTarget(
    target && isTargetInSpace(target, targetSpace, spaces) ? target : null
  )
  restoreTargetForSpace(target, targetSpace, spaces, {
    isSpaceStillActive: () => getActiveSpaceId() === spaceId
  })
}
