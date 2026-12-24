import { useCallback, useSyncExternalStore } from 'react'
import type { BotNomiConfig } from '../../../../shared/bots/bot-nomi-config'
import {
  readSidebarSpacesSnapshot,
  subscribeSidebarSpacesSnapshot
} from '@/components/sidebar/spaces/sidebar-spaces-snapshot'
import { ALL_SPACE_ID } from '@/components/sidebar/spaces/sidebar-spaces-target'

const STORAGE_KEY = 'orca.nomi.space-themes.v1'

type SpaceNomiMap = Record<string, BotNomiConfig>

let cachedRaw: string | null | undefined
let cachedMap: SpaceNomiMap = {}
const spaceListeners = new Map<string, Set<() => void>>()
const globalListeners = new Set<() => void>()

function parseSpaceNomiMap(raw: string | null): SpaceNomiMap {
  if (!raw) {
    return {}
  }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    const result: SpaceNomiMap = {}
    for (const [spaceId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        spaceId &&
        spaceId !== ALL_SPACE_ID &&
        value &&
        typeof value === 'object' &&
        typeof (value as BotNomiConfig).expression === 'string'
      ) {
        result[spaceId] = value as BotNomiConfig
      }
    }
    return result
  } catch {
    return {}
  }
}

function readSpaceNomiMap(): SpaceNomiMap {
  if (typeof window === 'undefined') {
    return {}
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) {
      return cachedMap
    }
    cachedRaw = raw
    cachedMap = parseSpaceNomiMap(raw)
    return cachedMap
  } catch {
    return {}
  }
}

function notifySpace(spaceId: string): void {
  const listeners = spaceListeners.get(spaceId)
  if (listeners) {
    for (const listener of listeners) {
      listener()
    }
  }
  for (const listener of globalListeners) {
    listener()
  }
}

function writeSpaceNomiMap(next: SpaceNomiMap, changedSpaceId?: string): void {
  const raw = JSON.stringify(next)
  cachedRaw = raw
  cachedMap = next
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, raw)
    } catch {
      // Ignore storage quota / privacy-mode errors.
    }
  }
  if (changedSpaceId) {
    notifySpace(changedSpaceId)
  } else {
    for (const listeners of spaceListeners.values()) {
      for (const listener of listeners) {
        listener()
      }
    }
    for (const listener of globalListeners) {
      listener()
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined
      readSpaceNomiMap()
      for (const listeners of spaceListeners.values()) {
        for (const listener of listeners) {
          listener()
        }
      }
      for (const listener of globalListeners) {
        listener()
      }
    }
  })
}

export function getSpaceNomiConfig(spaceId: string | null | undefined): BotNomiConfig | null {
  if (!spaceId || spaceId === ALL_SPACE_ID) {
    return null
  }
  return readSpaceNomiMap()[spaceId] ?? null
}

export function setSpaceNomiConfig(spaceId: string, config: BotNomiConfig | null): void {
  if (!spaceId || spaceId === ALL_SPACE_ID) {
    return
  }
  const prev = readSpaceNomiMap()
  if (config === null) {
    if (!(spaceId in prev)) {
      return
    }
    const next = { ...prev }
    delete next[spaceId]
    writeSpaceNomiMap(next, spaceId)
    return
  }
  writeSpaceNomiMap({ ...prev, [spaceId]: config }, spaceId)
}

export function removeSpaceNomiConfig(spaceId: string): void {
  setSpaceNomiConfig(spaceId, null)
}

function subscribeSpaceNomiConfig(spaceId: string, listener: () => void): () => void {
  let set = spaceListeners.get(spaceId)
  if (!set) {
    set = new Set()
    spaceListeners.set(spaceId, set)
  }
  set.add(listener)
  return () => {
    const current = spaceListeners.get(spaceId)
    if (!current) {
      return
    }
    current.delete(listener)
    if (current.size === 0) {
      spaceListeners.delete(spaceId)
    }
  }
}

const noopUnsubscribe = (): void => {}
const subscribeNoop = (): (() => void) => noopUnsubscribe
const getNull = (): null => null
const getAllSpaceId = (): string => ALL_SPACE_ID
const readActiveSpaceId = (): string => readSidebarSpacesSnapshot().activeSpaceId

/** Fine-grained O(1) selector for a single Space's NOMI configuration. */
export function useSpaceNomiConfig(spaceId: string | null | undefined): BotNomiConfig | null {
  const validId = spaceId && spaceId !== ALL_SPACE_ID ? spaceId : null
  const subscribe = useCallback(
    (listener: () => void) =>
      validId ? subscribeSpaceNomiConfig(validId, listener) : noopUnsubscribe,
    [validId]
  )
  const getSnapshot = useCallback(() => (validId ? getSpaceNomiConfig(validId) : null), [validId])
  return useSyncExternalStore(subscribe, getSnapshot, getNull)
}

/** Fine-grained selector for the active Space's NOMI configuration; pass `enabled=false` to skip subscribing. */
export function useActiveSpaceNomiConfig(enabled = true): BotNomiConfig | null {
  const activeSpaceId = useSyncExternalStore(
    enabled ? subscribeSidebarSpacesSnapshot : subscribeNoop,
    enabled ? readActiveSpaceId : getAllSpaceId,
    getAllSpaceId
  )
  return useSpaceNomiConfig(enabled ? activeSpaceId : null)
}
