import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { BotNomiConfig } from '../../../../shared/bots/bot-nomi-config'
import type { NomiAvatarExpressionId } from '@/components/nomi/nomi-avatar-data'
import { isNomiIdleBlinkEligible } from '@/components/nomi/nomi-work-animation'
import { NomiFullscreenEffectLayer } from '@/components/nomi/NomiFullscreenEffectLayer'
import {
  configureNomiCanvas,
  measureNomiAvatarBounds,
  renderNomiAvatarWithCache
} from '@/components/nomi/nomi-canvas'
import { useDevicePixelRatio } from '@/components/nomi/use-device-pixel-ratio'
import {
  advanceNomiGaze,
  centerNomiGazeTarget,
  createNomiGazeTracker,
  setNomiGazeTargetFromPointer
} from '@/components/nomi/nomi-gaze'
import {
  getNomiWorktreePrefs,
  subscribeNomiWorktreePrefs
} from '@/components/nomi/nomi-worktree-prefs'
import { resolveNomiBotFrame, toNomiRenderConfig } from './nomi-bot-avatar-frame'

const FRAME_INTERVAL = 1000 / 24
const RAISE_HAND_FRAME_INTERVAL = 50

function computeFramedCanvasBox(
  parentWidth: number,
  parentHeight: number,
  config: BotNomiConfig
): { width: number; height: number; offsetX: number; offsetY: number } {
  const tileSize = Math.min(parentWidth, parentHeight)
  const bounds = measureNomiAvatarBounds(toNomiRenderConfig(config))
  const bw = Math.max(0.1, bounds.maxX - bounds.minX)
  const bh = Math.max(0.1, bounds.maxY - bounds.minY)
  const safeBox = Math.max(1, tileSize - 7)
  const maxCanvasSize = Math.round(tileSize * 1.34 * 0.95)
  const cSize = Math.min(maxCanvasSize, Math.max(1, Math.round(safeBox / Math.max(bw, bh))))
  const cx = (bounds.minX + bounds.maxX) / 2
  const cy = (bounds.minY + bounds.maxY) / 2
  return {
    width: cSize,
    height: cSize,
    offsetX: Math.round(parentWidth / 2 - cx * cSize),
    offsetY: Math.round(parentHeight / 2 - cy * cSize)
  }
}

/** Canvas-based NOMI avatar for bots; sizes to its parent tile and animates gaze on pointer hover. */
export const NomiBotAvatarCanvas = React.memo(function NomiBotAvatarCanvas({
  config,
  defaultSize = 32,
  framed = false,
  interactive = true,
  hovered = false,
  working = false,
  expressionOverride,
  workIdentity = 'bot',
  workStartedAt,
  fullscreenWorktreeId
}: {
  config: BotNomiConfig
  defaultSize?: number
  framed?: boolean
  interactive?: boolean
  hovered?: boolean
  working?: boolean
  expressionOverride?: NomiAvatarExpressionId
  workIdentity?: string
  workStartedAt?: number | null
  fullscreenWorktreeId?: string
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dpr = useDevicePixelRatio()
  const [localHovered, setLocalHovered] = useState(false)
  const isHovered = Boolean(hovered || localHovered)
  const workStartedAtRef = useRef<number>(0)
  useEffect(() => {
    workStartedAtRef.current = working ? Date.now() : 0
  }, [working])
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const activeEffect =
    fullscreenWorktreeId &&
    prefs.activeEffect?.worktreeId === fullscreenWorktreeId &&
    prefs.activeEffect.anchor === 'sidebar'
      ? prefs.activeEffect
      : null
  const [layoutBox, setLayoutBox] = useState<{
    parentWidth: number
    parentHeight: number
    width: number
    height: number
    offsetX: number
    offsetY: number
  }>(() => {
    if (framed) {
      const box = computeFramedCanvasBox(defaultSize, defaultSize, config)
      return { parentWidth: defaultSize, parentHeight: defaultSize, ...box }
    }
    const cSize = Math.round(defaultSize * 1.34)
    return {
      parentWidth: defaultSize,
      parentHeight: defaultSize,
      width: cSize,
      height: cSize,
      offsetX: Math.round((defaultSize - cSize) / 2),
      offsetY: Math.round((defaultSize - cSize) / 2)
    }
  })
  const canvasWidth = layoutBox.width
  const canvasHeight = layoutBox.height
  const gazeRef = useRef(createNomiGazeTracker(canvasWidth, canvasHeight))
  const paintRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!parent || typeof ResizeObserver === 'undefined') {
      return
    }
    const updateSize = (): void => {
      const pw = Math.round(parent.clientWidth)
      const ph = Math.round(parent.clientHeight)
      if (pw > 0 && ph > 0) {
        const next = framed
          ? computeFramedCanvasBox(pw, ph, config)
          : (() => {
              const w = Math.round(pw * 1.34)
              const h = Math.round(ph * 1.34)
              return {
                width: w,
                height: h,
                offsetX: Math.round((pw - w) / 2),
                offsetY: Math.round((ph - h) / 2)
              }
            })()
        setLayoutBox((prev) =>
          prev.parentWidth === pw &&
          prev.parentHeight === ph &&
          prev.width === next.width &&
          prev.height === next.height &&
          prev.offsetX === next.offsetX &&
          prev.offsetY === next.offsetY
            ? prev
            : { parentWidth: pw, parentHeight: ph, ...next }
        )
      }
    }
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [config, framed])

  useEffect(() => {
    const width = canvasWidth
    const height = canvasHeight
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    gazeRef.current = createNomiGazeTracker(width, height)
    configureNomiCanvas(canvas, context, width, height, { mipmapTarget: true })

    const renderConfig = expressionOverride
      ? { ...toNomiRenderConfig(config), expression: expressionOverride }
      : toNomiRenderConfig(config)
    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animateHover = isHovered && !reducedMotion
    const animateRaiseHand =
      !reducedMotion && !working && !activeEffect && renderConfig.expression === 'raise_hand'
    const mouseGaze = !working && interactive && (config.mouseGaze ?? true)
    const blinkIdentity =
      workIdentity === 'bot' ? `bot:${renderConfig.hat}:${renderConfig.expression}` : workIdentity
    const canIdleBlink =
      interactive &&
      !reducedMotion &&
      !working &&
      !activeEffect &&
      !animateHover &&
      !animateRaiseHand &&
      isNomiIdleBlinkEligible(renderConfig.expression)
    let frame = 0
    let sleepTimer = 0
    let lastPaint = 0
    let highRate = false
    let inViewport = true
    let docVisible = typeof document === 'undefined' || document.visibilityState !== 'hidden'
    let disposed = false

    const isVisible = (): boolean => inViewport && docVisible

    const clearSleepTimer = (): void => {
      if (sleepTimer) {
        window.clearTimeout(sleepTimer)
        sleepTimer = 0
      }
    }

    const pauseAll = (): void => {
      clearSleepTimer()
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const paintOnce = (): { keepAnimating: boolean; sleepMs: number } => {
      if (disposed || !isVisible()) {
        return { keepAnimating: false, sleepMs: 0 }
      }
      const nowMs = Date.now()
      const gazeMoving = mouseGaze && !activeEffect ? advanceNomiGaze(gazeRef.current) : false
      const gazeCentered =
        Math.abs(gazeRef.current.current.x - width / 2) < 0.2 &&
        Math.abs(gazeRef.current.current.y - height / 2) < 0.2
      const activeGaze = mouseGaze && !gazeCentered ? gazeRef.current.current : undefined
      const resolved = resolveNomiBotFrame({
        renderConfig,
        nowMs,
        perfSec: performance.now() / 1000,
        reducedMotion,
        working,
        workAnim: prefs.workAnim,
        faceChangeStyle: prefs.faceChangeStyle,
        workIdentity,
        workStartedAt: workStartedAt ?? (workStartedAtRef.current || nowMs),
        animateHover,
        animateRaiseHand,
        canIdleBlink,
        blinkIdentity,
        gazeMoving,
        activeGaze,
        activeEffect
      })
      highRate = resolved.highRate
      renderNomiAvatarWithCache(
        context,
        resolved.nextConfig,
        resolved.renderTimeSec,
        width,
        height,
        activeGaze,
        resolved.faceChange
      )
      return { keepAnimating: resolved.keepAnimating, sleepMs: resolved.sleepMs }
    }

    const scheduleSleep = (sleepMs: number): void => {
      clearSleepTimer()
      if (sleepMs > 0 && !disposed && isVisible()) {
        sleepTimer = window.setTimeout(() => {
          sleepTimer = 0
          ensureLoop()
        }, sleepMs)
      }
    }

    const paint = (now: number): void => {
      if (disposed || !isVisible()) {
        frame = 0
        return
      }
      const interval =
        animateRaiseHand && !animateHover ? RAISE_HAND_FRAME_INTERVAL : FRAME_INTERVAL
      if (!highRate && now - lastPaint < interval) {
        frame = window.requestAnimationFrame(paint)
        return
      }
      lastPaint = now
      const { keepAnimating, sleepMs } = paintOnce()
      if (keepAnimating) {
        frame = window.requestAnimationFrame(paint)
      } else {
        frame = 0
        scheduleSleep(sleepMs)
      }
    }

    const ensureLoop = (): void => {
      if (disposed || !isVisible()) {
        return
      }
      clearSleepTimer()
      if (!frame) {
        lastPaint = 0
        frame = window.requestAnimationFrame(paint)
      }
    }

    paintRef.current = ensureLoop

    const handleVisibilityChange = (): void => {
      docVisible = document.visibilityState !== 'hidden'
      if (!isVisible()) {
        pauseAll()
        return
      }
      const { keepAnimating, sleepMs } = paintOnce()
      if (keepAnimating) {
        ensureLoop()
      } else {
        scheduleSleep(sleepMs)
      }
    }

    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            inViewport = entry.isIntersecting
            if (!isVisible()) {
              pauseAll()
              return
            }
            const { keepAnimating, sleepMs } = paintOnce()
            if (keepAnimating) {
              ensureLoop()
            } else {
              scheduleSleep(sleepMs)
            }
          })

    observer?.observe(canvas)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    const initial = paintOnce()
    if (initial.keepAnimating) {
      ensureLoop()
    } else {
      scheduleSleep(initial.sleepMs)
    }

    return () => {
      disposed = true
      paintRef.current = null
      pauseAll()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [
    activeEffect,
    canvasHeight,
    canvasWidth,
    config,
    dpr,
    expressionOverride,
    interactive,
    isHovered,
    prefs.faceChangeStyle,
    prefs.workAnim,
    workIdentity,
    workStartedAt,
    working
  ])

  const mouseGaze = !working && interactive && (config.mouseGaze ?? true)

  const offsetX = layoutBox.offsetX
  const offsetY = layoutBox.offsetY

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{
          width: layoutBox.width,
          height: layoutBox.height,
          left: offsetX,
          top: offsetY
        }}
        className="absolute block"
        onPointerEnter={interactive ? () => setLocalHovered(true) : undefined}
        onPointerMove={
          mouseGaze
            ? (event) => {
                if (activeEffect) {
                  return
                }
                setNomiGazeTargetFromPointer(
                  gazeRef.current,
                  event.clientX,
                  event.clientY,
                  event.currentTarget.getBoundingClientRect()
                )
                paintRef.current?.()
              }
            : undefined
        }
        onPointerLeave={
          interactive || mouseGaze
            ? () => {
                if (interactive) {
                  setLocalHovered(false)
                }
                if (mouseGaze) {
                  centerNomiGazeTarget(gazeRef.current)
                  paintRef.current?.()
                }
              }
            : undefined
        }
      />
      {activeEffect ? (
        <NomiFullscreenEffectLayer effect={activeEffect} avatarRef={canvasRef} />
      ) : null}
    </>
  )
})
