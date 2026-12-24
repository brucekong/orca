import { useSyncExternalStore } from 'react'
import type { NomiAvatarExpressionId } from './nomi-avatar-data'

function subscribeVisibility(listener: () => void): () => void {
  if (typeof document === 'undefined') {
    return () => {}
  }
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}

function getDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.visibilityState === 'hidden'
}

/** True while the renderer window is hidden so GPU CSS animations pause cleanly. */
export function useNomiMotionPaused(active: boolean): boolean {
  const hidden = useSyncExternalStore(
    active ? subscribeVisibility : () => () => {},
    active ? getDocumentHidden : () => false,
    () => false
  )
  return active && hidden
}

/** Maps NOMI status expressions to lightweight GPU-only container transform classes. */
export function getNomiMotionClass(
  expression: NomiAvatarExpressionId | string | undefined
): string | undefined {
  if (expression === 'raise_hand') {
    return 'nomi-motion-raise-hand'
  }
  if (expression === 'wipe_sweat') {
    return 'nomi-motion-wipe-sweat'
  }
  if (expression === 'celebrate_sparkle') {
    return 'nomi-motion-celebrate'
  }
  return undefined
}
