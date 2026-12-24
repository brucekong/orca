import { useSyncExternalStore } from 'react'
import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import { removeSpaceNomiConfig } from '@/components/nomi/space-nomi-store'
import {
  readSidebarSpacesSnapshot,
  subscribeSidebarSpacesSnapshot,
  updateSidebarSpacesSnapshot,
  writeSidebarSpacesSnapshot
} from './sidebar-spaces-snapshot'
import {
  consumeRestoredSpaceTargetSyncSuppression,
  restoreTargetForResolvedSpace,
  setSuppressedRestoredSpaceTarget
} from './sidebar-spaces-sync-suppression'
import {
  ALL_SPACE_ID,
  DEFAULT_SPACES_SNAPSHOT,
  addBotAndLinkedRepos,
  captureCurrentActiveTarget,
  getBotLinkedRepoIds,
  isTargetInSpace,
  removeBotAndUnneededRepos,
  resolveSpaceIdForTarget,
  type SidebarSpace,
  type SidebarSpaceActiveTarget,
  type SidebarSpacesSnapshot
} from './sidebar-spaces-target'

export {
  ALL_SPACE_ID,
  captureCurrentActiveTarget,
  consumeRestoredSpaceTargetSyncSuppression,
  getBotLinkedRepoIds,
  readSidebarSpacesSnapshot
}
export type { SidebarSpace, SidebarSpaceActiveTarget, SidebarSpacesSnapshot }
let pendingRestoreSpaceId: string | null = null

export function flushPendingSpaceTargetRestore(expectedSpaceId?: string): void {
  if (!pendingRestoreSpaceId) {
    return
  }
  if (expectedSpaceId !== undefined && pendingRestoreSpaceId !== expectedSpaceId) {
    return
  }
  const spaceId = pendingRestoreSpaceId
  pendingRestoreSpaceId = null
  const snapshot = readSidebarSpacesSnapshot()
  if (snapshot.activeSpaceId !== spaceId) {
    return
  }
  const targetSpace =
    spaceId === ALL_SPACE_ID ? null : (snapshot.spaces.find((s) => s.id === spaceId) ?? null)
  restoreTargetForResolvedSpace(
    spaceId,
    snapshot.lastActiveBySpaceId[spaceId],
    targetSpace,
    snapshot.spaces,
    () => readSidebarSpacesSnapshot().activeSpaceId
  )
}

export function useSidebarSpaces(): SidebarSpacesSnapshot {
  return useSyncExternalStore(
    subscribeSidebarSpacesSnapshot,
    readSidebarSpacesSnapshot,
    () => DEFAULT_SPACES_SNAPSHOT
  )
}

export function useActiveSidebarSpace(): {
  activeSpaceId: string
  activeSpace: SidebarSpace | null
  isAllSpace: boolean
} {
  const snapshot = useSidebarSpaces()
  const activeSpace =
    snapshot.activeSpaceId === ALL_SPACE_ID
      ? null
      : (snapshot.spaces.find((s) => s.id === snapshot.activeSpaceId) ?? null)
  return {
    activeSpaceId: activeSpace ? activeSpace.id : ALL_SPACE_ID,
    activeSpace,
    isAllSpace: activeSpace === null
  }
}

function commitSpaceTarget(
  prev: SidebarSpacesSnapshot,
  spaceKey: string,
  target: SidebarSpaceActiveTarget,
  switchSpace: boolean
): void {
  if (
    !switchSpace &&
    JSON.stringify(prev.lastActiveBySpaceId[spaceKey]) === JSON.stringify(target)
  ) {
    return
  }
  pendingRestoreSpaceId = null
  setSuppressedRestoredSpaceTarget(null)
  writeSidebarSpacesSnapshot({
    ...prev,
    ...(switchSpace ? { activeSpaceId: spaceKey } : {}),
    lastActiveBySpaceId: { ...prev.lastActiveBySpaceId, [spaceKey]: target }
  })
}

export function recordActiveTargetForCurrentSpace(): void {
  if (!isMainWindow()) {
    return
  }
  const target = captureCurrentActiveTarget()
  if (!target) {
    return
  }
  const prev = readSidebarSpacesSnapshot()
  const activeSpace =
    prev.activeSpaceId === ALL_SPACE_ID
      ? null
      : (prev.spaces.find((s) => s.id === prev.activeSpaceId) ?? null)
  const spaceKey = activeSpace ? activeSpace.id : ALL_SPACE_ID
  if (isTargetInSpace(target, activeSpace, prev.spaces)) {
    commitSpaceTarget(prev, spaceKey, target, false)
  }
}

export function syncSidebarSpaceToActiveTarget(): void {
  if (!isMainWindow()) {
    return
  }
  const target = captureCurrentActiveTarget()
  if (!target) {
    return
  }
  const prev = readSidebarSpacesSnapshot()
  const owningSpaceId = resolveSpaceIdForTarget(target, prev)
  if (owningSpaceId) {
    commitSpaceTarget(prev, owningSpaceId, target, owningSpaceId !== prev.activeSpaceId)
  }
}

export function setActiveSidebarSpace(
  nextSpaceId: string,
  options?: { restoreTarget?: boolean | 'on-settle' }
): void {
  const prev = readSidebarSpacesSnapshot()
  const targetSpace =
    nextSpaceId === ALL_SPACE_ID ? null : (prev.spaces.find((s) => s.id === nextSpaceId) ?? null)
  const resolvedNextId = targetSpace ? targetSpace.id : ALL_SPACE_ID
  if (prev.activeSpaceId === resolvedNextId) {
    return
  }

  const outgoingSpace =
    prev.activeSpaceId === ALL_SPACE_ID
      ? null
      : (prev.spaces.find((s) => s.id === prev.activeSpaceId) ?? null)
  const outgoingKey = outgoingSpace ? outgoingSpace.id : ALL_SPACE_ID
  const currentTarget = captureCurrentActiveTarget()
  const nextLastActive = { ...prev.lastActiveBySpaceId }
  if (currentTarget && isTargetInSpace(currentTarget, outgoingSpace, prev.spaces)) {
    nextLastActive[outgoingKey] = currentTarget
  }

  writeSidebarSpacesSnapshot({
    ...prev,
    activeSpaceId: resolvedNextId,
    lastActiveBySpaceId: nextLastActive
  })

  if (options?.restoreTarget === 'on-settle') {
    pendingRestoreSpaceId = resolvedNextId
    return
  }
  pendingRestoreSpaceId = null
  if (options?.restoreTarget !== false) {
    const target = nextLastActive[resolvedNextId]
    restoreTargetForResolvedSpace(
      resolvedNextId,
      target,
      targetSpace,
      prev.spaces,
      () => readSidebarSpacesSnapshot().activeSpaceId
    )
  }
}

export function switchSidebarSpaceByDelta(delta: -1 | 1): boolean {
  const snapshot = readSidebarSpacesSnapshot()
  const orderedIds = [ALL_SPACE_ID, ...snapshot.spaces.map((s) => s.id)]
  if (orderedIds.length <= 1) {
    return false
  }
  const currentIndex = Math.max(0, orderedIds.indexOf(snapshot.activeSpaceId))
  const nextIndex = Math.min(orderedIds.length - 1, Math.max(0, currentIndex + delta))
  if (nextIndex === currentIndex) {
    return false
  }
  setActiveSidebarSpace(orderedIds[nextIndex]!)
  return true
}

export function createSidebarSpace(input: {
  name: string
  icon: string
  botKeys?: string[]
  repoIds?: string[]
  activate?: boolean
}): SidebarSpace {
  const id = `space_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
  const space: SidebarSpace = {
    id,
    name: input.name.trim() || 'Space',
    icon: input.icon.trim() || '💼',
    botKeys: Array.from(new Set(input.botKeys ?? [])),
    repoIds: Array.from(new Set(input.repoIds ?? []))
  }
  updateSidebarSpacesSnapshot((prev) => ({
    ...prev,
    spaces: [...prev.spaces, space]
  }))
  if (input.activate !== false) {
    setActiveSidebarSpace(space.id, { restoreTarget: false })
  }
  return space
}

function updateSpaceById(spaceId: string, updater: (space: SidebarSpace) => SidebarSpace): void {
  updateSidebarSpacesSnapshot((prev) => ({
    ...prev,
    spaces: prev.spaces.map((space) => (space.id === spaceId ? updater(space) : space))
  }))
}

export function updateSidebarSpace(
  spaceId: string,
  patch: Partial<Pick<SidebarSpace, 'name' | 'icon' | 'botKeys' | 'repoIds'>>
): void {
  updateSpaceById(spaceId, (space) => ({
    ...space,
    ...(patch.name !== undefined ? { name: patch.name.trim() || space.name } : {}),
    ...(patch.icon !== undefined ? { icon: patch.icon.trim() || space.icon } : {}),
    ...(patch.botKeys !== undefined ? { botKeys: Array.from(new Set(patch.botKeys)) } : {}),
    ...(patch.repoIds !== undefined ? { repoIds: Array.from(new Set(patch.repoIds)) } : {})
  }))
}

export function deleteSidebarSpace(spaceId: string): void {
  const prev = readSidebarSpacesSnapshot()
  const wasActive = prev.activeSpaceId === spaceId
  const nextSpaces = prev.spaces.filter((s) => s.id !== spaceId)
  const nextLastActive = { ...prev.lastActiveBySpaceId }
  delete nextLastActive[spaceId]
  removeSpaceNomiConfig(spaceId)
  writeSidebarSpacesSnapshot({
    spaces: nextSpaces,
    activeSpaceId: wasActive ? ALL_SPACE_ID : prev.activeSpaceId,
    lastActiveBySpaceId: nextLastActive
  })
  if (wasActive) {
    restoreTargetForResolvedSpace(
      ALL_SPACE_ID,
      nextLastActive[ALL_SPACE_ID],
      null,
      nextSpaces,
      () => readSidebarSpacesSnapshot().activeSpaceId
    )
  }
}

export function toggleBotInSpace(spaceId: string, botKey: string): boolean {
  let added = false
  updateSpaceById(spaceId, (space) => {
    added = !space.botKeys.includes(botKey)
    return added ? addBotAndLinkedRepos(space, botKey) : removeBotAndUnneededRepos(space, botKey)
  })
  return added
}

export function toggleRepoInSpace(spaceId: string, repoId: string): boolean {
  let added = false
  updateSpaceById(spaceId, (space) => {
    const exists = space.repoIds.includes(repoId)
    added = !exists
    return {
      ...space,
      repoIds: exists ? space.repoIds.filter((id) => id !== repoId) : [...space.repoIds, repoId]
    }
  })
  return added
}

function mapMatchingSpaces(
  predicate: (space: SidebarSpace) => boolean,
  updater: (space: SidebarSpace) => SidebarSpace
): void {
  updateSidebarSpacesSnapshot((prev) =>
    prev.spaces.some(predicate)
      ? { ...prev, spaces: prev.spaces.map((s) => (predicate(s) ? updater(s) : s)) }
      : prev
  )
}

export function removeBotFromAllSpaces(botKey: string): void {
  mapMatchingSpaces(
    (s) => s.botKeys.includes(botKey),
    (s) => removeBotAndUnneededRepos(s, botKey)
  )
}

export function removeRepoFromAllSpaces(repoId: string): void {
  mapMatchingSpaces(
    (s) => s.repoIds.includes(repoId),
    (s) => ({ ...s, repoIds: s.repoIds.filter((id) => id !== repoId) })
  )
}
