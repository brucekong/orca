import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { BotNomiConfig } from '../../../../shared/bots/bot-nomi-config'
import type {
  NomiAvatarConfig,
  NomiAvatarExpressionId,
  NomiAvatarHatId,
  NomiBezelId,
  NomiEyeGlowId,
  NomiFaceChangeTransition
} from '@/components/nomi/nomi-avatar-data'
import { getNomiWorkFaceChange } from '@/components/nomi/nomi-work-animation'
import {
  getCrossScreenDurMs,
  isCrossScreenSpecialHat
} from '@/components/nomi/fullscreen/nomi-fullscreen-overlay'
import { NomiFullscreenEffectLayer } from '@/components/nomi/NomiFullscreenEffectLayer'
import { configureNomiCanvas, renderNomiAvatarWithCache } from '@/components/nomi/nomi-canvas'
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

const FRAME_INTERVAL = 1000 / 24
const RAISE_HAND_FRAME_INTERVAL = 50

function toNomiRenderConfig(config: BotNomiConfig): NomiAvatarConfig {
  return {
    expression: config.expression as NomiAvatarExpressionId,
    hat: (config.hat ?? 'none') as NomiAvatarHatId,
    bezel: (config.bezel ?? 'silver') as NomiBezelId,
    eyeGlow: (config.eyeGlow ?? 'white') as NomiEyeGlowId,
    customBezelColor: config.customBezelColor ?? null,
    customEyeGlowColor: config.customEyeGlowColor ?? null,
    cyberOptics: config.cyberOptics ?? 'auto',
    showBody: config.showBody ?? false,
    tiltAngle: 0,
    yawAngle: 0,
    lookMode: config.lookMode ?? '3d_head',
    headFollowDeg: 18,
    interactiveLook: config.mouseGaze ?? true,
    ambientBreathe: false,
    propSide: 'auto',
    fastMotion: false
  }
}

/** Canvas-based NOMI avatar for bots; sizes to its parent tile and animates gaze on pointer hover. */
export const NomiBotAvatarCanvas = React.memo(function NomiBotAvatarCanvas({
  config,
  defaultSize = 32,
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
  interactive?: boolean
  hovered?: boolean
  working?: boolean
  expressionOverride?: NomiAvatarExpressionId
  workIdentity?: string
  workStartedAt?: number | null
  fullscreenWorktreeId?: string
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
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
  }>(() => {
    const cSize = Math.round(defaultSize * 1.34)
    return { parentWidth: defaultSize, parentHeight: defaultSize, width: cSize, height: cSize }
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
        const w = Math.round(pw * 1.34)
        const h = Math.round(ph * 1.34)
        setLayoutBox((prev) =>
          prev.parentWidth === pw &&
          prev.parentHeight === ph &&
          prev.width === w &&
          prev.height === h
            ? prev
            : { parentWidth: pw, parentHeight: ph, width: w, height: h }
        )
      }
    }
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const width = canvasWidth
    const height = canvasHeight
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    gazeRef.current = createNomiGazeTracker(width, height)
    configureNomiCanvas(canvas, context, width, height)

    const renderConfig = expressionOverride
      ? { ...toNomiRenderConfig(config), expression: expressionOverride }
      : toNomiRenderConfig(config)
    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const animateHover = isHovered && !reducedMotion
    const animateRaiseHand =
      !reducedMotion && !working && !activeEffect && renderConfig.expression === 'raise_hand'
    const mouseGaze = !working && interactive && (config.mouseGaze ?? true)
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
      const duration = activeEffect
        ? isCrossScreenSpecialHat(activeEffect.hatId)
          ? getCrossScreenDurMs(activeEffect.hatId)
          : 2400
        : 1
      const progress = activeEffect
        ? Math.min(0.999, Math.max(0, nowMs - activeEffect.startedAt) / duration)
        : 0

      let nextConfig: NomiAvatarConfig = animateHover
        ? { ...renderConfig, ambientBreathe: true }
        : renderConfig
      let faceChange: NomiFaceChangeTransition | undefined
      let workTransitionActive = false
      let workSleepMs = 0

      if (working && !reducedMotion && !activeEffect) {
        if (prefs.workAnim === 'face_change') {
          const workFace = getNomiWorkFaceChange({
            identity: workIdentity,
            startedAt: workStartedAt ?? (workStartedAtRef.current || nowMs),
            now: nowMs,
            baseExpression: renderConfig.expression,
            preferredStyle: prefs.faceChangeStyle
          })
          nextConfig = {
            ...nextConfig,
            expression: workFace.expression,
            tiltAngle: 0,
            yawAngle: 0,
            interactiveLook: false
          }
          faceChange = workFace.transition
          workTransitionActive = Boolean(workFace.transition)
          if (!workTransitionActive) {
            workSleepMs = workFace.nextWakeMs
          }
        } else {
          nextConfig = {
            ...nextConfig,
            tiltAngle: Math.sin(nowMs / 190) * 8,
            yawAngle: Math.sin(nowMs / 320) * 12,
            interactiveLook: false
          }
        }
      }

      if (activeEffect) {
        nextConfig = {
          ...nextConfig,
          specialEffect: {
            id: activeEffect.hatId,
            progress,
            variantIndex: activeEffect.variantIndex
          }
        }
      }

      highRate = Boolean(activeEffect) || workTransitionActive

      renderNomiAvatarWithCache(
        context,
        nextConfig,
        performance.now() / 1000,
        width,
        height,
        mouseGaze ? gazeRef.current.current : undefined,
        faceChange
      )

      const keepAnimating =
        gazeMoving ||
        Boolean(activeEffect) ||
        animateHover ||
        animateRaiseHand ||
        workTransitionActive ||
        (working && !reducedMotion && prefs.workAnim === 'disco_hop')
      return { keepAnimating, sleepMs: keepAnimating ? 0 : workSleepMs }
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

  const offsetX = Math.round((layoutBox.parentWidth - layoutBox.width) / 2)
  const offsetY = Math.round((layoutBox.parentHeight - layoutBox.height) / 2)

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
