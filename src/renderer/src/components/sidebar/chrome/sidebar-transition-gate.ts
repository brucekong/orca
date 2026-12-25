import { useSyncExternalStore } from 'react'

export type SidebarTransitionSource = 'left' | 'right'

const activeSources = new Set<SidebarTransitionSource>()
const transitionListeners = new Set<() => void>()
const settleListeners = new Set<() => void>()

export function isSidebarTransitioning(source?: SidebarTransitionSource): boolean {
  return source ? activeSources.has(source) : activeSources.size > 0
}

function subscribeSidebarTransitioning(listener: () => void): () => void {
  transitionListeners.add(listener)
  return () => transitionListeners.delete(listener)
}

export function useSidebarTransitioning(source?: SidebarTransitionSource): boolean {
  return useSyncExternalStore(
    subscribeSidebarTransitioning,
    () => isSidebarTransitioning(source),
    () => isSidebarTransitioning(source)
  )
}

export function setSidebarTransitioning(
  active: boolean,
  source: SidebarTransitionSource = 'left'
): void {
  const wasActive = activeSources.has(source)
  if (wasActive === active) {
    return
  }
  if (active) {
    activeSources.add(source)
  } else {
    activeSources.delete(source)
  }
  for (const listener of transitionListeners) {
    listener()
  }
  if (activeSources.size === 0) {
    const listeners = Array.from(settleListeners)
    settleListeners.clear()
    for (const listener of listeners) {
      listener()
    }
  }
}

export function onSidebarTransitionSettled(listener: () => void): () => void {
  settleListeners.add(listener)
  return () => settleListeners.delete(listener)
}
