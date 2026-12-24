import type { NomiAvatarConfig, NomiFaceChangeTransition } from './nomi-avatar-data'
import { renderNomiAvatar } from './nomi-avatar-renderer'

const MAX_STATIC_CACHE_ENTRIES = 64
const staticAvatarCache = new Map<string, HTMLCanvasElement>()

/** Back a logical-size NOMI canvas with exact integer supersampling on small avatars to eliminate jagged edges. */
export function configureNomiCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const dpr = Math.max(2, window.devicePixelRatio || 1)
  // Exact 2x integer supersampling on small canvases (<=64px) gives clean 4x GPU bilinear SSAA without Moire.
  const supersample = width <= 64 && height <= 64 ? 2 : 1
  const scale = dpr * supersample
  const pixelWidth = Math.max(1, Math.round(width * scale))
  const pixelHeight = Math.max(1, Math.round(height * scale))
  if (canvas.width !== pixelWidth) {
    canvas.width = pixelWidth
  }
  if (canvas.height !== pixelHeight) {
    canvas.height = pixelHeight
  }
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
}

function getStaticCacheKey(config: NomiAvatarConfig, width: number, height: number): string {
  const dpr = Math.max(2, window.devicePixelRatio || 1)
  return [
    width,
    height,
    dpr,
    config.hat,
    config.expression,
    config.bezel,
    config.eyeGlow,
    config.customBezelColor ?? '',
    config.customEyeGlowColor ?? '',
    config.cyberOptics,
    config.lookMode,
    config.showBody ? 1 : 0,
    config.propSide ?? 'auto'
  ].join('|')
}

/** Render a NOMI avatar, reusing a lightweight offscreen bitmap cache for static idle frames. */
export function renderNomiAvatarWithCache(
  context: CanvasRenderingContext2D,
  config: NomiAvatarConfig,
  timeSec: number,
  width: number,
  height: number,
  gaze?: { x: number; y: number },
  faceChange?: NomiFaceChangeTransition
): void {
  const isStatic =
    typeof document !== 'undefined' &&
    !gaze &&
    !faceChange &&
    !config.specialEffect &&
    !config.ambientBreathe &&
    !config.tiltAngle &&
    !config.yawAngle &&
    !config.fastMotion &&
    config.expression !== 'raise_hand'

  if (!isStatic) {
    renderNomiAvatar(context, config, timeSec, width, height, gaze, faceChange)
    return
  }

  const key = getStaticCacheKey(config, width, height)
  let cached = staticAvatarCache.get(key)
  if (cached) {
    staticAvatarCache.delete(key)
    staticAvatarCache.set(key, cached)
  } else {
    const offscreen = document.createElement('canvas')
    const offCtx = offscreen.getContext('2d')
    if (!offCtx) {
      renderNomiAvatar(context, config, timeSec, width, height, gaze, faceChange)
      return
    }
    configureNomiCanvas(offscreen, offCtx, width, height)
    renderNomiAvatar(offCtx, config, 0, width, height)
    if (staticAvatarCache.size >= MAX_STATIC_CACHE_ENTRIES) {
      const oldestKey = staticAvatarCache.keys().next().value
      if (oldestKey !== undefined) {
        staticAvatarCache.delete(oldestKey)
      }
    }
    staticAvatarCache.set(key, offscreen)
    cached = offscreen
  }

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.clearRect(0, 0, width, height)
  context.drawImage(cached, 0, 0, width, height)
}
