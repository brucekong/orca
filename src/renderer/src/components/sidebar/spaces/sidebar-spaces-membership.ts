import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import {
  readSidebarSpacesSnapshot,
  updateSidebarSpacesSnapshot,
  writeSidebarSpacesSnapshot
} from './sidebar-spaces-snapshot'
import {
  ALL_SPACE_ID,
  addBotAndLinkedRepos,
  removeBotAndUnneededRepos,
  type SidebarSpace
} from './sidebar-spaces-target'

function updateSpaceById(spaceId: string, updater: (space: SidebarSpace) => SidebarSpace): void {
  updateSidebarSpacesSnapshot((prev) => ({
    ...prev,
    spaces: prev.spaces.map((space) => (space.id === spaceId ? updater(space) : space))
  }))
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

function moveMembershipToSpace(
  spaceId: string,
  hasItem: (space: SidebarSpace) => boolean,
  addItem: (space: SidebarSpace) => SidebarSpace,
  removeItem: (space: SidebarSpace) => SidebarSpace
): boolean {
  let moved = false
  updateSidebarSpacesSnapshot((prev) => {
    if (!prev.spaces.some((s) => s.id === spaceId)) {
      return prev
    }
    let changed = false
    const nextSpaces = prev.spaces.map((space) => {
      if (space.id === spaceId) {
        if (hasItem(space)) {
          return space
        }
        changed = true
        return addItem(space)
      }
      if (hasItem(space)) {
        changed = true
        return removeItem(space)
      }
      return space
    })
    if (!changed) {
      return prev
    }
    moved = true
    return { ...prev, spaces: nextSpaces }
  })
  return moved
}

export function toggleBotInSpace(spaceId: string, botKey: string): boolean {
  let added = false
  updateSpaceById(spaceId, (space) => {
    added = !space.botKeys.includes(botKey)
    return added ? addBotAndLinkedRepos(space, botKey) : removeBotAndUnneededRepos(space, botKey)
  })
  return added
}

export function moveBotToSpace(spaceId: string, botKey: string): boolean {
  return moveMembershipToSpace(
    spaceId,
    (space) => space.botKeys.includes(botKey),
    (space) => addBotAndLinkedRepos(space, botKey),
    (space) => removeBotAndUnneededRepos(space, botKey)
  )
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

export function moveRepoToSpace(spaceId: string, repoId: string): boolean {
  return moveMembershipToSpace(
    spaceId,
    (space) => space.repoIds.includes(repoId),
    (space) => ({ ...space, repoIds: [...space.repoIds, repoId] }),
    (space) => ({ ...space, repoIds: space.repoIds.filter((id) => id !== repoId) })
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

function activeCustomSpaceId(): string | null {
  if (!isMainWindow()) {
    return null
  }
  const { activeSpaceId, spaces } = readSidebarSpacesSnapshot()
  if (activeSpaceId === ALL_SPACE_ID || !spaces.some((s) => s.id === activeSpaceId)) {
    return null
  }
  return activeSpaceId
}

export function assignRepoToActiveSpace(repoId: string): boolean {
  const spaceId = activeCustomSpaceId()
  return spaceId ? moveRepoToSpace(spaceId, repoId) : false
}

export function assignBotToActiveSpace(botKey: string): boolean {
  const spaceId = activeCustomSpaceId()
  return spaceId ? moveBotToSpace(spaceId, botKey) : false
}

export function moveBotFolderToSpace(spaceId: string, folderId: string): boolean {
  return moveMembershipToSpace(
    spaceId,
    (space) => Boolean(space.botFolderIds?.includes(folderId)),
    (space) => ({ ...space, botFolderIds: [...(space.botFolderIds ?? []), folderId] }),
    (space) => {
      const next = (space.botFolderIds ?? []).filter((id) => id !== folderId)
      if (next.length > 0) {
        return { ...space, botFolderIds: next }
      }
      const { botFolderIds: _removed, ...rest } = space
      return rest
    }
  )
}

export function removeBotFolderFromAllSpaces(folderId: string): void {
  mapMatchingSpaces(
    (s) => Boolean(s.botFolderIds?.includes(folderId)),
    (s) => {
      const next = (s.botFolderIds ?? []).filter((id) => id !== folderId)
      if (next.length > 0) {
        return { ...s, botFolderIds: next }
      }
      const { botFolderIds: _removed, ...rest } = s
      return rest
    }
  )
}

export function assignBotFolderToActiveSpace(folderId: string): boolean {
  const spaceId = activeCustomSpaceId()
  return spaceId ? moveBotFolderToSpace(spaceId, folderId) : false
}

export function reorderSpaces(orderedIds: readonly string[]): boolean {
  const prev = readSidebarSpacesSnapshot()
  if (prev.spaces.length <= 1) {
    return false
  }
  const byId = new Map(prev.spaces.map((space) => [space.id, space]))
  const nextSpaces: SidebarSpace[] = []
  const seen = new Set<string>()
  for (const id of orderedIds) {
    if (id === ALL_SPACE_ID || seen.has(id)) {
      continue
    }
    const space = byId.get(id)
    if (space) {
      seen.add(id)
      nextSpaces.push(space)
    }
  }
  for (const space of prev.spaces) {
    if (!seen.has(space.id)) {
      nextSpaces.push(space)
    }
  }
  const unchanged =
    nextSpaces.length === prev.spaces.length &&
    nextSpaces.every((space, index) => space.id === prev.spaces[index]?.id)
  if (unchanged) {
    return false
  }
  writeSidebarSpacesSnapshot({
    ...prev,
    spaces: nextSpaces
  })
  return true
}
