import {
  DEFAULT_SPACES_SNAPSHOT,
  parseSpacesSnapshot,
  type SidebarSpacesSnapshot
} from './sidebar-spaces-target'

const STORAGE_KEY = 'orca.sidebar.spaces.v1'

let cachedRaw: string | null | undefined
let cachedSnapshot: SidebarSpacesSnapshot = DEFAULT_SPACES_SNAPSHOT
const listeners = new Set<() => void>()

export function readSidebarSpacesSnapshot(): SidebarSpacesSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) {
      return cachedSnapshot
    }
    cachedRaw = raw
    cachedSnapshot = parseSpacesSnapshot(raw)
    return cachedSnapshot
  } catch {
    return DEFAULT_SPACES_SNAPSHOT
  }
}

export function writeSidebarSpacesSnapshot(next: SidebarSpacesSnapshot): void {
  const raw = JSON.stringify(next)
  cachedRaw = raw
  cachedSnapshot = next
  try {
    localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Ignore storage quota / privacy-mode errors.
  }
  for (const listener of listeners) {
    listener()
  }
}

export function updateSidebarSpacesSnapshot(
  updater: (prev: SidebarSpacesSnapshot) => SidebarSpacesSnapshot
): void {
  const prev = readSidebarSpacesSnapshot()
  const next = updater(prev)
  if (next !== prev) {
    writeSidebarSpacesSnapshot(next)
  }
}

export function subscribeSidebarSpacesSnapshot(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent): void => {
    if (event.key === STORAGE_KEY) {
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
