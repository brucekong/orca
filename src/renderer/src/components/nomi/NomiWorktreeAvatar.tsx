import React, { useEffect, useRef, useSyncExternalStore } from 'react'
import { cn } from '@/lib/class-names'
import { getCrossScreenDurMs, isCrossScreenSpecialHat } from './fullscreen/nomi-fullscreen-overlay'
import {
  NOMI_CELEBRATE_DURATION_MS,
  NOMI_SPECIAL_EFFECTS,
  type NomiAvatarConfig,
  type NomiAvatarExpressionId,
  type NomiAvatarHatId,
  type NomiBezelId,
  type NomiEyeGlowId,
  type NomiFaceChangeTransition
} from './nomi-avatar-data'
import { useWorktreeCardTitleStatus } from '../sidebar/workspace-card/surface/worktree-card-title-status'
import { NomiFullscreenEffectLayer } from './NomiFullscreenEffectLayer'
import { configureNomiCanvas, renderNomiAvatarWithCache } from './nomi-canvas'
import { useDevicePixelRatio } from './use-device-pixel-ratio'
import {
  advanceNomiGaze,
  centerNomiGazeTarget,
  createNomiGazeTracker,
  setNomiGazeTargetFromPointer
} from './nomi-gaze'
import {
  getNomiSidebarAvatarPx,
  getNomiWorktreePrefs,
  playNomiSpecialEffect,
  subscribeNomiWorktreePrefs
} from './nomi-worktree-prefs'
import { getNomiWorkFaceChange } from './nomi-work-animation'
import { useActiveSpaceNomiConfig } from './space-nomi-store'
import { useWorktreeCelebrateSparkle } from './use-worktree-celebrate-sparkle'
import { getNomiMotionClass, useNomiMotionPaused } from './nomi-motion'
import { observeOffscreenAnimation } from '@/lib/window-activity/offscreen-animation-pause'

const FRAME_INTERVAL = 1000 / 24
const RAISE_HAND_FRAME_INTERVAL = 50

/** Compact animated NOMI avatar for a workspace card in the sidebar. */
export const NomiWorktreeAvatar = React.memo(function NomiWorktreeAvatar({
  worktreeId,
  prMerged,
  checksPassed
}: {
  worktreeId: string
  prMerged?: boolean
  checksPassed?: boolean
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dpr = useDevicePixelRatio()
  const paintRef = useRef<(() => void) | null>(null)
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const spaceNomi = useActiveSpaceNomiConfig(true)
  const avatarSize = getNomiSidebarAvatarPx(prefs.avatarSize)
  const canvasSize = Math.round(avatarSize * 1.34)
  const canvasOffset = (avatarSize - canvasSize) / 2
  const gazeRef = useRef(createNomiGazeTracker(canvasSize, canvasSize))
  const status = useWorktreeCardTitleStatus()
  const previousLiveWork = useRef(status?.liveWork === 'working')
  const isCelebrating = useWorktreeCelebrateSparkle(worktreeId, prMerged, checksPassed)

  const hat: NomiAvatarHatId =
    prefs.hatsByWorktreeId[worktreeId] ??
    (spaceNomi?.hat as NomiAvatarHatId | undefined) ??
    prefs.defaultHat
  const bezel: NomiBezelId = (spaceNomi?.bezel as NomiBezelId | undefined) ?? prefs.bezel
  const eyeGlow: NomiEyeGlowId = (spaceNomi?.eyeGlow as NomiEyeGlowId | undefined) ?? prefs.eyeGlow
  const customBezelColor =
    spaceNomi?.customBezelColor !== undefined ? spaceNomi.customBezelColor : prefs.customBezelColor
  const customEyeGlowColor =
    spaceNomi?.customEyeGlowColor !== undefined
      ? spaceNomi.customEyeGlowColor
      : prefs.customEyeGlowColor
  const baseExpression: NomiAvatarExpressionId =
    (spaceNomi?.expression as NomiAvatarExpressionId | undefined) ?? prefs.expression

  const isWorking = status?.liveWork === 'working'
  const workStartedAt =
    status?.agentRows.find(
      (row) => row.state === 'working' && row.entry.workingMode !== 'monitoring'
    )?.entry.stateStartedAt ??
    status?.at ??
    0
  const activeEffect =
    prefs.activeEffect?.worktreeId === worktreeId && prefs.activeEffect.anchor === 'sidebar'
      ? prefs.activeEffect
      : null
  const expression: NomiAvatarExpressionId = isCelebrating
    ? 'celebrate_sparkle'
    : status?.ownAttention === 'needs'
      ? 'raise_hand'
      : status?.ownAttention === 'failed'
        ? 'wipe_sweat'
        : status?.liveWork
          ? 'concentration'
          : status?.sleeping
            ? 'sleeping'
            : baseExpression

  useEffect(() => {
    const wasWorking = previousLiveWork.current
    previousLiveWork.current = isWorking
    if (
      wasWorking &&
      status !== null &&
      status.liveWork === null &&
      status.ownAttention === null &&
      !status.offline &&
      prefs.cheerFullscreenFx &&
      NOMI_SPECIAL_EFFECTS[hat]
    ) {
      playNomiSpecialEffect(worktreeId, hat)
    }
  }, [hat, isWorking, prefs.cheerFullscreenFx, status, worktreeId])

  useEffect(() => {
    gazeRef.current = createNomiGazeTracker(canvasSize, canvasSize)
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    configureNomiCanvas(canvas, context, canvasSize, canvasSize, { mipmapTarget: true })

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const config: NomiAvatarConfig = {
      expression,
      hat,
      bezel,
      eyeGlow,
      customBezelColor,
      customEyeGlowColor,
      cyberOptics: spaceNomi?.cyberOptics ?? prefs.cyberOptics,
      showBody: false,
      tiltAngle: 0,
      yawAngle: 0,
      lookMode: spaceNomi?.lookMode ?? prefs.lookMode,
      headFollowDeg: 18,
      interactiveLook: prefs.mouseGaze,
      ambientBreathe: isWorking && !reducedMotion,
      fastMotion: false
    }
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
      const now = performance.now()
      const nowMs = Date.now()
      const gazeMoving = prefs.mouseGaze && !activeEffect ? advanceNomiGaze(gazeRef.current) : false
      const specialDuration = activeEffect
        ? isCrossScreenSpecialHat(activeEffect.hatId)
          ? getCrossScreenDurMs(activeEffect.hatId)
          : NOMI_CELEBRATE_DURATION_MS
        : 1
      const progress = activeEffect
        ? Math.min(0.999, Math.max(0, nowMs - activeEffect.startedAt) / specialDuration)
        : 0

      let nextExpression = expression
      let tiltAngle = 0
      let yawAngle = 0
      let faceChange: NomiFaceChangeTransition | undefined
      let workTransitionActive = false
      let workSleepMs = 0

      if (isWorking && !isCelebrating && !activeEffect && !reducedMotion) {
        if (prefs.workAnim === 'face_change') {
          const workFace = getNomiWorkFaceChange({
            identity: worktreeId,
            startedAt: workStartedAt,
            now: nowMs,
            baseExpression,
            preferredStyle: prefs.faceChangeStyle
          })
          nextExpression = workFace.expression
          faceChange = workFace.transition
          workTransitionActive = Boolean(workFace.transition)
          if (!workTransitionActive) {
            workSleepMs = workFace.nextWakeMs
          }
        } else if (prefs.workAnim === 'disco_hop') {
          tiltAngle = Math.sin(nowMs / 190) * 8
          yawAngle = Math.sin(nowMs / 320) * 12
        }
      }

      highRate = Boolean(activeEffect) || workTransitionActive

      const renderConfig: NomiAvatarConfig = {
        ...config,
        expression: nextExpression,
        tiltAngle,
        yawAngle,
        specialEffect: activeEffect
          ? { id: activeEffect.hatId, progress, variantIndex: activeEffect.variantIndex }
          : null
      }

      renderNomiAvatarWithCache(
        context,
        renderConfig,
        now / 1000,
        canvasSize,
        canvasSize,
        prefs.mouseGaze ? gazeRef.current.current : undefined,
        faceChange
      )

      const animateRaiseHand =
        !reducedMotion &&
        !isWorking &&
        !isCelebrating &&
        !activeEffect &&
        expression === 'raise_hand'

      const keepAnimating =
        gazeMoving ||
        Boolean(activeEffect) ||
        animateRaiseHand ||
        workTransitionActive ||
        (isWorking && !reducedMotion && prefs.workAnim === 'disco_hop')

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
        !reducedMotion && !isWorking && !isCelebrating && expression === 'raise_hand'
          ? RAISE_HAND_FRAME_INTERVAL
          : FRAME_INTERVAL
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
    baseExpression,
    bezel,
    canvasSize,
    customBezelColor,
    customEyeGlowColor,
    dpr,
    expression,
    eyeGlow,
    hat,
    isCelebrating,
    isWorking,
    prefs.cyberOptics,
    prefs.faceChangeStyle,
    prefs.lookMode,
    prefs.mouseGaze,
    prefs.workAnim,
    spaceNomi?.cyberOptics,
    spaceNomi?.lookMode,
    workStartedAt,
    worktreeId
  ])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!prefs.mouseGaze || activeEffect) {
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

  const handlePointerLeave = () => {
    centerNomiGazeTarget(gazeRef.current)
    paintRef.current?.()
  }

  const motionClass = getNomiMotionClass(expression)
  const motionPaused = useNomiMotionPaused(Boolean(motionClass))

  return (
    <span
      ref={motionClass ? observeOffscreenAnimation : undefined}
      data-nomi-paused={motionPaused ? 'true' : undefined}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-visible',
        motionClass
      )}
      aria-label="NOMI"
      style={{ width: avatarSize, height: avatarSize }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute"
        style={{
          width: canvasSize,
          height: canvasSize,
          left: canvasOffset,
          top: canvasOffset
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      />
      {activeEffect ? (
        <NomiFullscreenEffectLayer effect={activeEffect} avatarRef={canvasRef} />
      ) : null}
    </span>
  )
})
