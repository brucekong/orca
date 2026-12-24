import { useSyncExternalStore } from 'react'

let open = false
const listeners = new Set<() => void>()

function emit(): void {
  listeners.forEach((listener) => listener())
}

export function isAgentMonitorOverlayOpen(): boolean {
  return open
}

export function setAgentMonitorOverlayOpen(next: boolean): void {
  if (open === next) {
    return
  }
  open = next
  emit()
}

export function toggleAgentMonitorOverlay(): void {
  setAgentMonitorOverlayOpen(!open)
}

export function closeAgentMonitorOverlay(): void {
  setAgentMonitorOverlayOpen(false)
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAgentMonitorOverlayOpen(): boolean {
  return useSyncExternalStore(subscribe, isAgentMonitorOverlayOpen, isAgentMonitorOverlayOpen)
}
