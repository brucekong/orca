import type { NomiAvatarConfig, NomiFaceChangeTransition } from './nomi-avatar-data'
import { renderNomiAvatar } from './nomi-avatar-renderer'

const MAX_STATIC_CACHE_ENTRIES = 64
const LOW_DPI_THRESHOLD = 1.5
const BOUNDS_CANVAS_SIZE = 96
const BOUNDS_ALPHA_THRESHOLD = 12
const DEFAULT_AVATAR_BOUNDS: NomiAvatarBounds = { minX: 0.15, minY: 0.15, maxX: 0.85, maxY: 0.85 }
const staticAvatarCache = new Map<string, HTMLCanvasElement>()
const avatarBoundsCache = new Map<string, NomiAvatarBounds>()

export type NomiAvatarBounds = {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

type ScratchSurface = {
  canvas: HTMLCanvasElement
  context: CanvasRenderingContext2D
}

let scratch4x: ScratchSurface | null = null
let scratch2x: ScratchSurface | null = null
let boundsScratch: ScratchSurface | null = null

function getBoundsCacheKey(config: NomiAvatarConfig): string {
  return [
    config.hat,
    config.bezel,
    config.customBezelColor ?? '',
    config.showBody ? 1 : 0,
    config.propSide ?? 'auto'
  ].join('|')
}

/** Measure and cache normalized [0, 1] tight non-transparent pixel bounds for an avatar silhouette. */
export function measureNomiAvatarBounds(config: NomiAvatarConfig): NomiAvatarBounds {
  const key = getBoundsCacheKey(config)
  const cached = avatarBoundsCache.get(key)
  if (cached) {
    return cached
  }
  boundsScratch = ensureScratchSurface(boundsScratch, BOUNDS_CANVAS_SIZE, BOUNDS_CANVAS_SIZE)
  if (!boundsScratch) {
    return DEFAULT_AVATAR_BOUNDS
  }
  const { context } = boundsScratch
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, BOUNDS_CANVAS_SIZE, BOUNDS_CANVAS_SIZE)
  renderNomiAvatar(
    context,
    { ...config, blinking: false, ambientBreathe: false, specialEffect: undefined },
    0,
    BOUNDS_CANVAS_SIZE,
    BOUNDS_CANVAS_SIZE
  )
  const { data } = context.getImageData(0, 0, BOUNDS_CANVAS_SIZE, BOUNDS_CANVAS_SIZE)
  let minX = BOUNDS_CANVAS_SIZE
  let minY = BOUNDS_CANVAS_SIZE
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < BOUNDS_CANVAS_SIZE; y++) {
    const rowOffset = y * BOUNDS_CANVAS_SIZE * 4
    for (let x = 0; x < BOUNDS_CANVAS_SIZE; x++) {
      if (data[rowOffset + x * 4 + 3]! > BOUNDS_ALPHA_THRESHOLD) {
        if (x < minX) {
          minX = x
        }
        if (x > maxX) {
          maxX = x
        }
        if (y < minY) {
          minY = y
        }
        if (y > maxY) {
          maxY = y
        }
      }
    }
  }
  const bounds: NomiAvatarBounds =
    maxX < minX || maxY < minY
      ? DEFAULT_AVATAR_BOUNDS
      : {
          minX: minX / BOUNDS_CANVAS_SIZE,
          minY: minY / BOUNDS_CANVAS_SIZE,
          maxX: (maxX + 1) / BOUNDS_CANVAS_SIZE,
          maxY: (maxY + 1) / BOUNDS_CANVAS_SIZE
        }
  avatarBoundsCache.set(key, bounds)
  return bounds
}

function getRawDpr(): number {
  if (typeof window === 'undefined') {
    return 2
  }
  const dpr = window.devicePixelRatio
  return Number.isFinite(dpr) && dpr > 0 ? dpr : 2
}

function isLowDpi(rawDpr: number): boolean {
  return rawDpr < LOW_DPI_THRESHOLD
}

function ensureScratchSurface(
  current: ScratchSurface | null,
  minWidth: number,
  minHeight: number
): ScratchSurface | null {
  if (typeof document === 'undefined') {
    return null
  }
  let surface = current
  if (!surface) {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) {
      return null
    }
    surface = { canvas, context }
  }
  if (surface.canvas.width < minWidth) {
    surface.canvas.width = minWidth
  }
  if (surface.canvas.height < minHeight) {
    surface.canvas.height = minHeight
  }
  return surface
}

function renderWithMipmapStepDown(
  targetContext: CanvasRenderingContext2D,
  width: number,
  height: number,
  targetWidth: number,
  targetHeight: number,
  drawHighRes: (ctx: CanvasRenderingContext2D) => void
): boolean {
  const w4 = Math.max(1, targetWidth * 4)
  const h4 = Math.max(1, targetHeight * 4)
  const w2 = Math.max(1, targetWidth * 2)
  const h2 = Math.max(1, targetHeight * 2)

  scratch4x = ensureScratchSurface(scratch4x, w4, h4)
  scratch2x = ensureScratchSurface(scratch2x, w2, h2)
  if (!scratch4x || !scratch2x) {
    return false
  }

  const { canvas: c4, context: ctx4 } = scratch4x
  const { canvas: c2, context: ctx2 } = scratch2x

  // Stage 1: Render at 4x physical resolution.
  ctx4.setTransform(w4 / width, 0, 0, h4 / height, 0, 0)
  ctx4.imageSmoothingEnabled = true
  ctx4.imageSmoothingQuality = 'high'
  ctx4.clearRect(0, 0, width, height)
  drawHighRes(ctx4)

  // Stage 2: Downsample 4x -> 2x.
  ctx2.setTransform(1, 0, 0, 1, 0, 0)
  ctx2.imageSmoothingEnabled = true
  ctx2.imageSmoothingQuality = 'high'
  ctx2.clearRect(0, 0, w2, h2)
  ctx2.drawImage(c4, 0, 0, w4, h4, 0, 0, w2, h2)

  // Stage 3: Downsample 2x -> 1x physical display pixels.
  targetContext.save()
  targetContext.setTransform(1, 0, 0, 1, 0, 0)
  targetContext.imageSmoothingEnabled = true
  targetContext.imageSmoothingQuality = 'high'
  targetContext.clearRect(0, 0, targetWidth, targetHeight)
  targetContext.drawImage(c2, 0, 0, w2, h2, 0, 0, targetWidth, targetHeight)
  targetContext.restore()
  return true
}

/** Back a logical-size NOMI canvas with exact integer supersampling on Retina or 1x physical pixels for mipmap targets. */
export function configureNomiCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  options?: { mipmapTarget?: boolean }
): void {
  const rawDpr = getRawDpr()
  let pixelWidth: number
  let pixelHeight: number
  let scaleX: number
  let scaleY: number

  if (options?.mipmapTarget && isLowDpi(rawDpr)) {
    pixelWidth = Math.max(1, Math.round(width * rawDpr))
    pixelHeight = Math.max(1, Math.round(height * rawDpr))
    scaleX = pixelWidth / Math.max(1, width)
    scaleY = pixelHeight / Math.max(1, height)
  } else {
    const dpr = Math.max(2, rawDpr)
    // Exact 2x integer supersampling on small canvases (<=64px) gives clean 4x GPU bilinear SSAA without Moire.
    const supersample = width <= 64 && height <= 64 ? 2 : 1
    const scale = dpr * supersample
    pixelWidth = Math.max(1, Math.round(width * scale))
    pixelHeight = Math.max(1, Math.round(height * scale))
    scaleX = scale
    scaleY = scale
  }

  if (canvas.width !== pixelWidth) {
    canvas.width = pixelWidth
  }
  if (canvas.height !== pixelHeight) {
    canvas.height = pixelHeight
  }
  context.setTransform(scaleX, 0, 0, scaleY, 0, 0)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
}

function getStaticCacheKey(
  config: NomiAvatarConfig,
  width: number,
  height: number,
  rawDpr: number
): string {
  const dprKey = isLowDpi(rawDpr) ? rawDpr.toFixed(2) : String(Math.max(2, rawDpr))
  return [
    width,
    height,
    dprKey,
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
  const rawDpr = getRawDpr()
  const lowDpi = isLowDpi(rawDpr)
  const targetWidth = Math.max(1, Math.round(width * rawDpr))
  const targetHeight = Math.max(1, Math.round(height * rawDpr))

  const isStatic =
    typeof document !== 'undefined' &&
    !gaze &&
    !faceChange &&
    !config.blinking &&
    !config.specialEffect &&
    !config.ambientBreathe &&
    !config.tiltAngle &&
    !config.yawAngle &&
    !config.fastMotion &&
    config.expression !== 'raise_hand'

  if (!isStatic) {
    if (
      lowDpi &&
      renderWithMipmapStepDown(context, width, height, targetWidth, targetHeight, (ctx4) => {
        renderNomiAvatar(ctx4, config, timeSec, width, height, gaze, faceChange, true)
      })
    ) {
      return
    }
    renderNomiAvatar(context, config, timeSec, width, height, gaze, faceChange)
    return
  }

  const key = getStaticCacheKey(config, width, height, rawDpr)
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
    configureNomiCanvas(offscreen, offCtx, width, height, { mipmapTarget: lowDpi })
    if (lowDpi) {
      const ok = renderWithMipmapStepDown(
        offCtx,
        width,
        height,
        targetWidth,
        targetHeight,
        (ctx4) => {
          renderNomiAvatar(ctx4, config, 0, width, height, undefined, undefined, true)
        }
      )
      if (!ok) {
        renderNomiAvatar(offCtx, config, 0, width, height)
      }
    } else {
      renderNomiAvatar(offCtx, config, 0, width, height)
    }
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
