import { useAppStore } from '@/store'
import { readBots } from '@/lib/bot-catalog'
import { openBotWorkspace } from '@/lib/bot-home-open'
import { openBotGroup, selectActiveBotGroupRoomId } from '@/lib/bot-group-catalog'
import { readBotGroups } from '@/lib/bot-group-catalog-snapshot'
import { botSidebarEntryKey } from '@/components/bots/hosts/bot-sidebar-entry-keys'
import { findBotGroupRoom } from '../../../../../shared/bots/groups/bot-group'
import type { ExecutionHostId } from '../../../../../shared/execution-host/execution-host'
import { folderWorkspaceKey } from '../../../../../shared/workspace/identity/workspace-scope'

export const ALL_SPACE_ID = 'all'

export type SidebarSpace = {
  id: string
  name: string
  icon: string
  botKeys: string[]
  repoIds: string[]
  botFolderIds?: string[]
}

export type SidebarSpacesSnapshot = {
  spaces: SidebarSpace[]
  activeSpaceId: string
  lastActiveBySpaceId: Record<string, SidebarSpaceActiveTarget | null>
}

export const DEFAULT_SPACES_SNAPSHOT: SidebarSpacesSnapshot = {
  spaces: [],
  activeSpaceId: ALL_SPACE_ID,
  lastActiveBySpaceId: {}
}

const uniqueStrings = (raw: unknown): string[] =>
  Array.isArray(raw)
    ? Array.from(new Set(raw.filter((v): v is string => typeof v === 'string' && v.length > 0)))
    : []

export function normalizeSpace(raw: unknown): SidebarSpace | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }
  const record = raw as Record<string, unknown>
  if (typeof record.id !== 'string' || !record.id || record.id === ALL_SPACE_ID) {
    return null
  }
  const name = typeof record.name === 'string' ? record.name.trim() : ''
  if (!name) {
    return null
  }
  const icon = typeof record.icon === 'string' && record.icon.trim() ? record.icon.trim() : 'layers'
  const botFolderIds = uniqueStrings(record.botFolderIds)
  return {
    id: record.id,
    name,
    icon,
    botKeys: uniqueStrings(record.botKeys),
    repoIds: uniqueStrings(record.repoIds),
    ...(botFolderIds.length > 0 ? { botFolderIds } : {})
  }
}

export function parseSpacesSnapshot(raw: string | null): SidebarSpacesSnapshot {
  if (!raw) {
    return DEFAULT_SPACES_SNAPSHOT
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const spaces = Array.isArray(parsed.spaces)
      ? parsed.spaces.map(normalizeSpace).filter((s): s is SidebarSpace => s !== null)
      : []
    const spaceIds = new Set(spaces.map((s) => s.id))
    const activeSpaceId =
      typeof parsed.activeSpaceId === 'string' && spaceIds.has(parsed.activeSpaceId)
        ? parsed.activeSpaceId
        : ALL_SPACE_ID
    const lastActiveBySpaceId: Record<string, SidebarSpaceActiveTarget | null> = {}
    if (parsed.lastActiveBySpaceId && typeof parsed.lastActiveBySpaceId === 'object') {
      for (const [key, value] of Object.entries(
        parsed.lastActiveBySpaceId as Record<string, unknown>
      )) {
        if (key === ALL_SPACE_ID || spaceIds.has(key)) {
          const target = normalizeTarget(value)
          if (target) {
            lastActiveBySpaceId[key] = target
          }
        }
      }
    }
    return { spaces, activeSpaceId, lastActiveBySpaceId }
  } catch {
    return DEFAULT_SPACES_SNAPSHOT
  }
}

export type SidebarSpaceActiveTarget =
  | { kind: 'bot'; botKey: string }
  | { kind: 'group'; groupKey: string }
  | { kind: 'worktree'; worktreeId: string; hostId?: ExecutionHostId | null }

export type SpaceMembershipRef = {
  botKeys: string[]
  repoIds: string[]
}

export function normalizeTarget(raw: unknown): SidebarSpaceActiveTarget | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }
  const record = raw as Record<string, unknown>
  if (record.kind === 'bot' && typeof record.botKey === 'string' && record.botKey) {
    return { kind: 'bot', botKey: record.botKey }
  }
  if (record.kind === 'group' && typeof record.groupKey === 'string' && record.groupKey) {
    return { kind: 'group', groupKey: record.groupKey }
  }
  if (record.kind === 'worktree' && typeof record.worktreeId === 'string' && record.worktreeId) {
    return {
      kind: 'worktree',
      worktreeId: record.worktreeId,
      hostId: typeof record.hostId === 'string' ? (record.hostId as ExecutionHostId) : null
    }
  }
  return null
}

/** Captures the currently active Bot, BotGroup, or Worktree from appStore. */
export function captureCurrentActiveTarget(): SidebarSpaceActiveTarget | null {
  const state = useAppStore.getState()
  const groups = readBotGroups()
  const activeRoomId = selectActiveBotGroupRoomId(state)
  if (activeRoomId) {
    const found = findBotGroupRoom(groups, activeRoomId)
    if (found) {
      return { kind: 'group', groupKey: botSidebarEntryKey(found.group) }
    }
  }

  const activeWorktreeId = state.activeWorktreeId ?? state.activeWorkspaceKey
  if (!activeWorktreeId) {
    return null
  }

  const bots = readBots()
  const matchingBot = bots.find(
    (bot) => folderWorkspaceKey(bot.folderWorkspaceId) === activeWorktreeId
  )
  if (matchingBot) {
    return { kind: 'bot', botKey: botSidebarEntryKey(matchingBot) }
  }

  const knownWorktree = state.getKnownWorktreeById(
    activeWorktreeId,
    state.activeWorkspaceExecutionHostId ?? undefined
  )
  if (knownWorktree) {
    return {
      kind: 'worktree',
      worktreeId: knownWorktree.id,
      hostId: knownWorktree.hostId
    }
  }

  return {
    kind: 'worktree',
    worktreeId: activeWorktreeId,
    hostId: state.activeWorkspaceExecutionHostId ?? null
  }
}

export function isTargetInSpace(
  target: SidebarSpaceActiveTarget,
  space: SpaceMembershipRef | null,
  allSpaces?: readonly SpaceMembershipRef[]
): boolean {
  if (!space) {
    if (!allSpaces || allSpaces.length === 0) {
      return true
    }
    if (target.kind === 'bot') {
      return !allSpaces.some((s) => s.botKeys.includes(target.botKey))
    }
    if (target.kind === 'group') {
      return !allSpaces.some((s) => s.botKeys.includes(target.groupKey))
    }
    const state = useAppStore.getState()
    const worktree = state.getKnownWorktreeById(target.worktreeId, target.hostId ?? undefined)
    if (!worktree) {
      return false
    }
    return !allSpaces.some((s) => s.repoIds.includes(worktree.repoId))
  }
  if (target.kind === 'bot') {
    return space.botKeys.includes(target.botKey)
  }
  if (target.kind === 'group') {
    return space.botKeys.includes(target.groupKey)
  }
  const state = useAppStore.getState()
  const worktree = state.getKnownWorktreeById(target.worktreeId, target.hostId ?? undefined)
  if (!worktree) {
    return false
  }
  return space.repoIds.includes(worktree.repoId)
}

/** Resolves which Space owns `target`, keeping the current Space if it already contains it. */
export function resolveSpaceIdForTarget(
  target: SidebarSpaceActiveTarget,
  snapshot: Pick<SidebarSpacesSnapshot, 'spaces' | 'activeSpaceId'>
): string | null {
  const currentSpace =
    snapshot.activeSpaceId === ALL_SPACE_ID
      ? null
      : (snapshot.spaces.find((s) => s.id === snapshot.activeSpaceId) ?? null)
  if (isTargetInSpace(target, currentSpace, snapshot.spaces)) {
    return currentSpace ? currentSpace.id : ALL_SPACE_ID
  }
  const matchingSpace = snapshot.spaces.find((space) =>
    isTargetInSpace(target, space, snapshot.spaces)
  )
  if (matchingSpace) {
    return matchingSpace.id
  }
  return isTargetInSpace(target, null, snapshot.spaces) ? ALL_SPACE_ID : null
}

export function restoreTargetForSpace(
  target: SidebarSpaceActiveTarget | null | undefined,
  space: SpaceMembershipRef | null,
  allSpaces?: readonly SpaceMembershipRef[],
  options?: { isSpaceStillActive?: () => boolean }
): void {
  if (!target || !isTargetInSpace(target, space, allSpaces)) {
    return
  }
  if (target.kind === 'bot') {
    const bot = readBots().find((b) => botSidebarEntryKey(b) === target.botKey)
    if (bot) {
      void openBotWorkspace(
        bot,
        options?.isSpaceStillActive ? { current: options.isSpaceStillActive } : undefined
      )
    }
    return
  }
  if (target.kind === 'group') {
    const group = readBotGroups().find((g) => botSidebarEntryKey(g) === target.groupKey)
    if (group) {
      void openBotGroup(
        group,
        undefined,
        options?.isSpaceStillActive ? { current: options.isSpaceStillActive } : undefined
      )
    }
    return
  }
  const state = useAppStore.getState()
  const worktree = state.getKnownWorktreeById(target.worktreeId, target.hostId ?? undefined)
  if (worktree && state.setActiveWorktree(worktree.id, worktree.hostId) !== false) {
    useAppStore.getState().recordWorktreeVisit(worktree.id)
  }
}

export function getBotLinkedRepoIds(botKey: string): string[] {
  const state = useAppStore.getState()
  const bot = readBots().find((b) => botSidebarEntryKey(b) === botKey)
  if (!bot?.projectId) {
    return []
  }
  const repoIdSet = new Set(state.repos.map((r) => r.id))
  const project = state.projects.find((p) => p.id === bot.projectId)
  if (!project) {
    return repoIdSet.has(bot.projectId) ? [bot.projectId] : []
  }
  const linked = new Set<string>()
  for (const id of project.sourceRepoIds) {
    if (repoIdSet.has(id)) {
      linked.add(id)
    }
  }
  for (const member of project.members ?? []) {
    if (member.repoId && repoIdSet.has(member.repoId)) {
      linked.add(member.repoId)
    }
  }
  for (const setup of state.projectHostSetups) {
    if (setup.projectId === project.id && repoIdSet.has(setup.repoId)) {
      linked.add(setup.repoId)
    }
  }
  return Array.from(linked)
}

export function addBotAndLinkedRepos(space: SidebarSpace, botKey: string): SidebarSpace {
  const linkedRepos = getBotLinkedRepoIds(botKey)
  return {
    ...space,
    botKeys: [...space.botKeys, botKey],
    repoIds:
      linkedRepos.length > 0
        ? Array.from(new Set([...space.repoIds, ...linkedRepos]))
        : space.repoIds
  }
}

export function removeBotAndUnneededRepos(space: SidebarSpace, botKey: string): SidebarSpace {
  const nextBotKeys = space.botKeys.filter((k) => k !== botKey)
  const linkedRepos = getBotLinkedRepoIds(botKey)
  if (linkedRepos.length === 0) {
    return { ...space, botKeys: nextBotKeys }
  }
  const stillNeeded = new Set(nextBotKeys.flatMap(getBotLinkedRepoIds))
  const removable = new Set(linkedRepos.filter((id) => !stillNeeded.has(id)))
  return {
    ...space,
    botKeys: nextBotKeys,
    repoIds: removable.size > 0 ? space.repoIds.filter((id) => !removable.has(id)) : space.repoIds
  }
}
