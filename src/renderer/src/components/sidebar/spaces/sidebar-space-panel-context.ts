import type { TrackpadScrollPhaseEvent } from '../../../../../shared/trackpad/trackpad-scroll-phase'
import React, { createContext, useContext, useMemo } from 'react'
import type { Bot } from '../../../../../shared/bot-types'
import type { BotGroup } from '../../../../../shared/bots/bot-group'
import type { FolderWorkspace } from '../../../../../shared/folder-workspaces/folder-workspace-types'
import { getHostKeyedBotSidebarEntries } from '@/components/bots/bot-sidebar-entry-keys'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { useActiveSidebarSpace, useSidebarSpaces, type SidebarSpace } from './sidebar-spaces-store'

const SidebarSpacePanelContext = createContext<SidebarSpace | null | undefined>(undefined)
const SidebarSpacePanelActiveContext = createContext<boolean>(true)

export function SidebarSpacePanelProvider({
  space,
  active = true,
  children
}: {
  space: SidebarSpace | null
  active?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  return React.createElement(
    SidebarSpacePanelContext.Provider,
    { value: space },
    React.createElement(SidebarSpacePanelActiveContext.Provider, { value: active }, children)
  )
}

export function useIsPanelSidebarSpaceActive(): boolean {
  return useContext(SidebarSpacePanelActiveContext)
}

export function usePanelSidebarSpace(): SidebarSpace | null {
  const panelSpace = useContext(SidebarSpacePanelContext)
  const { activeSpace } = useActiveSidebarSpace()
  return panelSpace === undefined ? activeSpace : panelSpace
}

export function useSpaceFilteredFilterState<T extends { filterRepoIds: readonly string[] }>(
  rawFilterState: T,
  isMainScoped: boolean
): { filterState: T; activeSpace: SidebarSpace | null } {
  const activeSpace = usePanelSidebarSpace()
  const { spaces } = useSidebarSpaces()
  const repos = useAppStoreKey('repos')
  const filterState = useMemo(() => {
    if (!isMainScoped) {
      return rawFilterState
    }
    if (activeSpace) {
      const allowed = activeSpace.repoIds
      const nextRepoIds =
        allowed.length === 0
          ? ['__orca_space_empty__']
          : rawFilterState.filterRepoIds.length > 0
            ? rawFilterState.filterRepoIds.filter((id) => allowed.includes(id))
            : allowed
      return {
        ...rawFilterState,
        filterRepoIds: nextRepoIds.length > 0 ? nextRepoIds : ['__orca_space_empty__']
      }
    }

    const assignedRepoIds = new Set(spaces.flatMap((s) => s.repoIds))
    if (assignedRepoIds.size === 0) {
      return rawFilterState
    }
    const nextRepoIds =
      rawFilterState.filterRepoIds.length > 0
        ? rawFilterState.filterRepoIds.filter((id) => !assignedRepoIds.has(id))
        : repos.filter((r) => !assignedRepoIds.has(r.id)).map((r) => r.id)
    return {
      ...rawFilterState,
      filterRepoIds: nextRepoIds.length > 0 ? nextRepoIds : ['__orca_space_empty__']
    }
  }, [rawFilterState, isMainScoped, activeSpace, spaces, repos])

  return { filterState, activeSpace }
}

export function prefersReducedMotion(): boolean {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

export function subscribeTrackpadScrollPhase(
  handler: (event: TrackpadScrollPhaseEvent) => void
): () => void {
  const unsubNative = window.api?.ui?.onTrackpadScrollPhase?.(handler)
  const onSynthetic = (e: Event): void => {
    const detail = (e as CustomEvent<TrackpadScrollPhaseEvent>).detail
    if (detail) {
      handler(detail)
    }
  }
  window.addEventListener('orca:trackpad-scroll-phase', onSynthetic)
  return () => {
    unsubNative?.()
    window.removeEventListener('orca:trackpad-scroll-phase', onSynthetic)
  }
}

export function useSpaceBots(
  bots: readonly Bot[],
  groups: readonly BotGroup[],
  folderWorkspaces: readonly FolderWorkspace[],
  enabled: boolean
) {
  const activeSpace = usePanelSidebarSpace()
  const { spaces } = useSidebarSpaces()
  const allEntries = useMemo(
    () => getHostKeyedBotSidebarEntries(bots, groups, folderWorkspaces),
    [bots, groups, folderWorkspaces]
  )
  return useMemo(() => {
    if (!enabled) {
      return allEntries
    }
    if (activeSpace) {
      const allowed = new Set(activeSpace.botKeys)
      return allEntries.filter((entry) => allowed.has(entry.id))
    }
    const assignedBotKeys = new Set(spaces.flatMap((s) => s.botKeys))
    if (assignedBotKeys.size === 0) {
      return allEntries
    }
    return allEntries.filter((entry) => !assignedBotKeys.has(entry.id))
  }, [allEntries, enabled, activeSpace, spaces])
}
