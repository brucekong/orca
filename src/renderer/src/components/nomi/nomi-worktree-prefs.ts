import type {
  NomiAvatarExpressionId,
  NomiFaceChangeStyle,
  NomiAvatarHatId,
  NomiBezelId,
  NomiCyberOpticMode,
  NomiEyeGlowId
} from './nomi-avatar-data'

export type NomiSpecialEffect = {
  worktreeId: string
  hatId: NomiAvatarHatId
  startedAt: number
  token: number
  anchor: 'sidebar' | 'preview'
  variantIndex?: number
}

export type NomiWorktreePrefs = {
  hatsByWorktreeId: Record<string, NomiAvatarHatId>
  defaultHat: NomiAvatarHatId
  expression: NomiAvatarExpressionId
  bezel: NomiBezelId
  eyeGlow: NomiEyeGlowId
  customBezelColor: string | null
  customEyeGlowColor: string | null
  cyberOptics: NomiCyberOpticMode
  avatarSize: 'normal' | 'large' | 'xlarge'
  lookMode: '3d_head' | '2d_face'
  workAnim: 'face_change' | 'disco_hop'
  faceChangeStyle: NomiFaceChangeStyle | 'random'
  mouseGaze: boolean
  perfHud: boolean
  cheerFullscreenFx: boolean
  activeEffect: NomiSpecialEffect | null
}

type PersistedNomiPrefs = Omit<NomiWorktreePrefs, 'activeEffect'>

export const DEFAULT_NOMI_PREFS: PersistedNomiPrefs = {
  hatsByWorktreeId: {},
  defaultHat: 'none',
  expression: 'interest',
  bezel: 'silver',
  eyeGlow: 'white',
  customBezelColor: null,
  customEyeGlowColor: null,
  cyberOptics: 'auto',
  avatarSize: 'normal',
  lookMode: '3d_head',
  workAnim: 'face_change',
  faceChangeStyle: 'random',
  mouseGaze: true,
  perfHud: false,
  cheerFullscreenFx: true
}

const STORAGE_KEY = 'orca.nomi.worktree-prefs.v1'
const listeners = new Set<() => void>()
let token = 0

function readPrefs(): NomiWorktreePrefs {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_NOMI_PREFS, activeEffect: null }
  }
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    if (!value) {
      return { ...DEFAULT_NOMI_PREFS, activeEffect: null }
    }
    const parsed = JSON.parse(value) as Partial<PersistedNomiPrefs>
    return {
      ...DEFAULT_NOMI_PREFS,
      ...parsed,
      activeEffect: null
    }
  } catch {
    return { ...DEFAULT_NOMI_PREFS, activeEffect: null }
  }
}

let snapshot = readPrefs()

function publish(next: NomiWorktreePrefs, persist = true): void {
  snapshot = next
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          hatsByWorktreeId: next.hatsByWorktreeId,
          defaultHat: next.defaultHat,
          expression: next.expression,
          bezel: next.bezel,
          eyeGlow: next.eyeGlow,
          customBezelColor: next.customBezelColor,
          customEyeGlowColor: next.customEyeGlowColor,
          cyberOptics: next.cyberOptics,
          avatarSize: next.avatarSize,
          lookMode: next.lookMode,
          workAnim: next.workAnim,
          faceChangeStyle: next.faceChangeStyle,
          mouseGaze: next.mouseGaze,
          perfHud: next.perfHud,
          cheerFullscreenFx: next.cheerFullscreenFx
        } satisfies PersistedNomiPrefs)
      )
    } catch {
      // Keep the setting active for this app session when storage is unavailable.
    }
  }
  for (const listener of listeners) {
    listener()
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      publish(readPrefs(), false)
    }
  })
}

export function getNomiSidebarAvatarPx(size: NomiWorktreePrefs['avatarSize']): number {
  if (size === 'xlarge') {
    return 36
  }
  if (size === 'large') {
    return 30
  }
  return 24
}

export function getNomiWorktreePrefs(): NomiWorktreePrefs {
  return snapshot
}

export function subscribeNomiWorktreePrefs(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setNomiWorktreeHat(worktreeId: string, hatId: NomiAvatarHatId): void {
  publish({
    ...snapshot,
    hatsByWorktreeId: { ...snapshot.hatsByWorktreeId, [worktreeId]: hatId }
  })
}

export function updateNomiPreferences(patch: Partial<PersistedNomiPrefs>): void {
  publish({ ...snapshot, ...patch })
}

export function resetNomiPreferences(): void {
  publish({
    ...DEFAULT_NOMI_PREFS,
    hatsByWorktreeId: snapshot.hatsByWorktreeId,
    activeEffect: null
  })
}

export function getNomiHatForWorktree(worktreeId: string): NomiAvatarHatId {
  return snapshot.hatsByWorktreeId[worktreeId] ?? snapshot.defaultHat
}

export function toggleNomiFullscreenCheer(): void {
  publish({ ...snapshot, cheerFullscreenFx: !snapshot.cheerFullscreenFx })
}

export function playNomiSpecialEffect(
  worktreeId: string,
  hatId: NomiAvatarHatId,
  anchor: 'sidebar' | 'preview' = 'sidebar',
  variantIndex?: number
): void {
  publish(
    {
      ...snapshot,
      activeEffect: {
        worktreeId,
        hatId,
        startedAt: Date.now(),
        token: ++token,
        anchor,
        variantIndex
      }
    },
    false
  )
}

export function finishNomiSpecialEffect(tokenToFinish: number): void {
  if (snapshot.activeEffect?.token !== tokenToFinish) {
    return
  }
  publish({ ...snapshot, activeEffect: null }, false)
}
