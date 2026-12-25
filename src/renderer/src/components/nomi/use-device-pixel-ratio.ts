import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
let currentDpr = readDevicePixelRatio()
let removeMediaListener: (() => void) | null = null

function readDevicePixelRatio(): number {
  if (typeof window === 'undefined') {
    return 2
  }
  const dpr = window.devicePixelRatio
  return Number.isFinite(dpr) && dpr > 0 ? dpr : 2
}

function stopMediaWatch(): void {
  if (removeMediaListener) {
    removeMediaListener()
    removeMediaListener = null
  }
}

function startMediaWatch(): void {
  stopMediaWatch()
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function' ||
    listeners.size === 0
  ) {
    return
  }
  const dpr = readDevicePixelRatio()
  currentDpr = dpr
  const mql = window.matchMedia(`(resolution: ${dpr}dppx)`)
  const handleChange = (): void => {
    const next = readDevicePixelRatio()
    if (next !== currentDpr) {
      currentDpr = next
      for (const listener of listeners) {
        listener()
      }
    }
    // Re-subscribe to the new DPR media query so subsequent monitor drags continue firing.
    startMediaWatch()
  }
  mql.addEventListener('change', handleChange)
  removeMediaListener = () => mql.removeEventListener('change', handleChange)
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  if (listeners.size === 1) {
    startMediaWatch()
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      stopMediaWatch()
    }
  }
}

function getSnapshot(): number {
  return listeners.size > 0 ? currentDpr : readDevicePixelRatio()
}

function getServerSnapshot(): number {
  return 2
}

/** Subscribe to live window.devicePixelRatio changes across monitor drags via a single shared matchMedia listener. */
export function useDevicePixelRatio(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
