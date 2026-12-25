import React, { useEffect, useRef, useSyncExternalStore } from 'react'
import { AgentTypeIcon } from '@/components/agent/icons/agent-type-icon'
import type { AgentDotState } from '@/components/agent/status/AgentStateDot'
import type { AgentType } from '../../../../shared/agent-status/contracts/agent-status-types'
import { formatAgentTypeLabel } from '../../../../shared/agent-status/presentation/agent-type-label'
import type { NomiAvatarConfig, NomiAvatarExpressionId } from './nomi-avatar-data'
import { configureNomiCanvas, renderNomiAvatarWithCache } from './nomi-canvas'
import { useDevicePixelRatio } from './use-device-pixel-ratio'
import {
  advanceNomiGaze,
  centerNomiGazeTarget,
  createNomiGazeTracker,
  setNomiGazeTargetFromPointer
} from './nomi-gaze'
import { getNomiSessionHatId, getNomiWorkFaceChange } from './nomi-work-animation'
import {
  getNomiSidebarAvatarPx,
  getNomiWorktreePrefs,
  subscribeNomiWorktreePrefs
} from './nomi-worktree-prefs'

const FRAME_INTERVAL = 1000 / 24

function expressionForState(
  state: AgentDotState,
  fallback: NomiAvatarExpressionId
): NomiAvatarExpressionId {
  if (state === 'working') {
    return fallback
  }
  if (state === 'blocked' || state === 'waiting' || state === 'permission') {
    return 'raise_hand'
  }
  if (state === 'failed') {
    return 'wipe_sweat'
  }
  if (state === 'done') {
    return 'pleased'
  }
  if (state === 'monitoring') {
    return 'interest'
  }
  if (state === 'interrupted') {
    return 'doubt'
  }
  return fallback
}

/** Per-session NOMI face; activity is driven by this row, never its worktree's aggregate status. */
export const NomiAgentRowAvatar = React.memo(function NomiAgentRowAvatar({
  worktreeId,
  paneKey,
  state,
  stateStartedAt
}: {
  worktreeId: string
  paneKey: string
  state: AgentDotState
  stateStartedAt: number
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dpr = useDevicePixelRatio()
  const paintRef = useRef<(() => void) | null>(null)
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const slotSize = Math.max(22, getNomiSidebarAvatarPx(prefs.avatarSize) - 2)
  const canvasSize = Math.round(slotSize * 1.34)
  const canvasOffset = (slotSize - canvasSize) / 2
  const gazeRef = useRef(createNomiGazeTracker(canvasSize, canvasSize))
  const hat = getNomiSessionHatId(`${worktreeId}\0${paneKey}`)
  const isWorking = state === 'working'
  const baseExpression = expressionForState(state, prefs.expression)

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
      expression: baseExpression,
      hat,
      bezel: prefs.bezel,
      eyeGlow: prefs.eyeGlow,
      customBezelColor: prefs.customBezelColor,
      customEyeGlowColor: prefs.customEyeGlowColor,
      cyberOptics: prefs.cyberOptics,
      showBody: false,
      tiltAngle: 0,
      yawAngle: 0,
      lookMode: prefs.lookMode,
      headFollowDeg: 18,
      interactiveLook: prefs.mouseGaze,
      ambientBreathe: isWorking && !reducedMotion,
      propSide: 'left',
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
      const gazeMoving = prefs.mouseGaze ? advanceNomiGaze(gazeRef.current) : false
      const workFace =
        isWorking && prefs.workAnim === 'face_change' && !reducedMotion
          ? getNomiWorkFaceChange({
              identity: `${worktreeId}\0${paneKey}`,
              startedAt: stateStartedAt,
              now: nowMs,
              baseExpression: prefs.expression,
              preferredStyle: prefs.faceChangeStyle
            })
          : { expression: baseExpression, nextWakeMs: 0 }

      config.expression = workFace.expression
      if (isWorking && prefs.workAnim === 'disco_hop' && !reducedMotion) {
        config.tiltAngle = Math.sin(nowMs / 190) * 8
        config.yawAngle = Math.sin(nowMs / 320) * 12
      } else {
        config.tiltAngle = 0
        config.yawAngle = 0
      }

      const workTransitionActive = Boolean(workFace.transition)
      highRate = workTransitionActive

      renderNomiAvatarWithCache(
        context,
        config,
        now / 1000,
        canvasSize,
        canvasSize,
        prefs.mouseGaze ? gazeRef.current.current : undefined,
        workFace.transition
      )
      const keepAnimating =
        gazeMoving ||
        workTransitionActive ||
        (isWorking && !reducedMotion && prefs.workAnim === 'disco_hop')
      const sleepMs =
        !keepAnimating && isWorking && !reducedMotion && prefs.workAnim === 'face_change'
          ? workFace.nextWakeMs
          : 0
      return { keepAnimating, sleepMs }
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
      if (!highRate && now - lastPaint < FRAME_INTERVAL) {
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
    baseExpression,
    canvasSize,
    dpr,
    hat,
    isWorking,
    paneKey,
    prefs.bezel,
    prefs.customBezelColor,
    prefs.customEyeGlowColor,
    prefs.cyberOptics,
    prefs.expression,
    prefs.faceChangeStyle,
    prefs.eyeGlow,
    prefs.lookMode,
    prefs.mouseGaze,
    prefs.workAnim,
    stateStartedAt,
    worktreeId
  ])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!prefs.mouseGaze) {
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

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-visible"
      style={{ width: slotSize, height: slotSize }}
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
    </span>
  )
})

/** NOMI is the primary conversation avatar; the provider mark remains legible as a corner badge. */
export const NomiAgentIdentityAvatar = React.memo(function NomiAgentIdentityAvatar({
  worktreeId,
  paneKey,
  state,
  stateStartedAt,
  agentType,
  title
}: {
  worktreeId: string
  paneKey: string
  state: AgentDotState
  stateStartedAt: number
  agentType: AgentType
  title?: string
}): React.JSX.Element {
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const slotSize = Math.max(22, getNomiSidebarAvatarPx(prefs.avatarSize) - 2)
  const agentLabel = formatAgentTypeLabel(agentType)
  return (
    <span
      role="img"
      aria-label={`${agentLabel} with NOMI avatar`}
      title={title ?? agentLabel}
      className="relative inline-flex shrink-0 items-center justify-center overflow-visible"
      style={{ width: slotSize, height: slotSize }}
    >
      <NomiAgentRowAvatar
        worktreeId={worktreeId}
        paneKey={paneKey}
        state={state}
        stateStartedAt={stateStartedAt}
      />
      <span className="absolute right-0 bottom-0 z-10 flex size-3.5 items-center justify-center rounded-full border border-background bg-background shadow-sm">
        <AgentTypeIcon agentType={agentType} size={10} />
      </span>
    </span>
  )
})
