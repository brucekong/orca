import type { TrackpadScrollPhaseEvent } from '../../../../../shared/trackpad/trackpad-scroll-phase'
import type { BoundaryGlowController } from './sidebar-space-edge-glow'
import { subscribeTrackpadScrollPhase } from './sidebar-space-panel-context'
import {
  DEFER_RESTORE_MS,
  attachPointerSwipeDrag,
  clampTrackOffset,
  computeCappedWheelStep,
  computeNearestPanelIndex,
  recordSwipeVelocitySample,
  resolvePendingSwipeTarget,
  runCompositorTrackAnimation,
  type VelocitySample
} from './sidebar-space-track-motion'

export type SpaceSwipeControllerOptions = {
  viewport: HTMLDivElement
  getTrack: () => HTMLDivElement | null
  boundaryGlow?: BoundaryGlowController
  getPanelCount: () => number
  getActiveIndex: () => number
  hasNativeTrackpadPhase: () => boolean
  onCommitIndex: (targetIndex: number, onSettle: () => void, deferRestoreMs: number) => void
}

export type SpaceSwipeController = {
  snapToIndex: (index: number) => void
  animateToIndex: (index: number, onComplete?: () => void) => void
  isBusy: () => boolean
  destroy: () => void
}

export function createSpaceSwipeController(
  options: SpaceSwipeControllerOptions
): SpaceSwipeController {
  const { viewport, boundaryGlow } = options

  let offset = 0
  let cancelAnimation: (() => number) | null = null
  let wheelRafId: number | null = null
  let pendingWheelDeltaX = 0
  let lastWheelFrameTime: number | null = null
  let fallbackTimer: number | null = null
  let isAnimating = false

  let isTrackpadTouching = false
  let isPointerDragging = false
  let ignoringMomentum = false
  let gestureAxis: 'x' | 'y' | null = null
  let gestureStartIndex: number | null = null
  let velocitySamples: VelocitySample[] = []

  const clearFallbackTimer = (): void => {
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer)
      fallbackTimer = null
    }
  }
  const applyOffset = (rawOffset: number): void => {
    offset = clampTrackOffset(
      rawOffset,
      viewport.clientWidth,
      options.getPanelCount(),
      gestureStartIndex
    )
    options.getTrack()?.style.setProperty('transform', `translate3d(${offset}px, 0, 0)`)
  }
  const setTrackWillChange = (value: 'transform' | 'auto'): void => {
    options.getTrack()?.style.setProperty('will-change', value)
  }

  const clearPendingWheelFrame = (): void => {
    if (wheelRafId !== null) {
      cancelAnimationFrame(wheelRafId)
      wheelRafId = null
    }
    pendingWheelDeltaX = 0
    lastWheelFrameTime = null
  }

  const scheduleWheelFrame = (): void => {
    if (wheelRafId !== null) {
      return
    }
    wheelRafId = requestAnimationFrame(() => {
      wheelRafId = null
      if (pendingWheelDeltaX === 0) {
        return
      }
      const { step, remaining, now } = computeCappedWheelStep(
        pendingWheelDeltaX,
        lastWheelFrameTime,
        performance.now()
      )
      lastWheelFrameTime = now
      pendingWheelDeltaX = remaining

      const prevOffset = offset
      const rawOffset = offset - step
      applyOffset(rawOffset)
      boundaryGlow?.update(offset, rawOffset, 'accumulate')
      recordSwipeVelocitySample(velocitySamples, offset)

      if (offset === prevOffset) {
        pendingWheelDeltaX = 0
        return
      }
      if (pendingWheelDeltaX !== 0) {
        scheduleWheelFrame()
      }
    })
  }

  const stopAnimation = (): void => {
    clearPendingWheelFrame()
    offset = cancelAnimation ? cancelAnimation() : offset
    cancelAnimation = null
    isAnimating = false
  }

  const resetGesture = (): void => {
    gestureStartIndex = null
    velocitySamples = []
  }

  const snapToIndex = (index: number): void => {
    isTrackpadTouching = isPointerDragging = ignoringMomentum = false
    gestureAxis = null
    resetGesture()
    stopAnimation()
    clearFallbackTimer()
    boundaryGlow?.clear()
    setTrackWillChange('auto')
    const width = viewport.clientWidth
    applyOffset(width > 0 ? -index * width : 0)
  }

  const animateToIndex = (index: number, onComplete?: () => void): void => {
    const width = viewport.clientWidth
    if (width <= 0) {
      setTrackWillChange('auto')
      onComplete?.()
      return
    }
    stopAnimation()
    clearFallbackTimer()
    boundaryGlow?.clear()
    isAnimating = true
    cancelAnimation = runCompositorTrackAnimation({
      track: options.getTrack(),
      startOffset: offset,
      targetOffset: -index * width,
      viewportWidth: width,
      onCommitOffset: applyOffset,
      onDone: () => {
        cancelAnimation = null
        isAnimating = false
      },
      onComplete
    })
  }

  const commitTarget = (): void => {
    const targetIndex = resolvePendingSwipeTarget({
      offset,
      pendingDelta: pendingWheelDeltaX,
      width: viewport.clientWidth,
      panelCount: options.getPanelCount(),
      baseIndex: gestureStartIndex ?? options.getActiveIndex(),
      gestureStartIndex,
      samples: velocitySamples
    })
    clearPendingWheelFrame()
    options.onCommitIndex(targetIndex, () => animateToIndex(targetIndex), DEFER_RESTORE_MS)
  }

  const beginGesture = (): void => {
    stopAnimation()
    setTrackWillChange('transform')
    gestureStartIndex = computeNearestPanelIndex(
      offset,
      viewport.clientWidth,
      options.getPanelCount()
    )
    velocitySamples = [{ time: performance.now(), offset }]
  }

  const handleTrackpadPhase = (event: TrackpadScrollPhaseEvent): void => {
    if (event.phase === 'mayBegin') {
      ignoringMomentum = false
      return
    }
    if (event.phase === 'began') {
      isTrackpadTouching = true
      ignoringMomentum = false
      gestureAxis = null
      clearFallbackTimer()
      return
    }
    if (event.phase === 'changed' || event.phase === 'stationary') {
      isTrackpadTouching ||= !ignoringMomentum
      return
    }
    if (event.phase === 'ended' || event.phase === 'cancelled') {
      const shouldCommit = isTrackpadTouching && gestureAxis === 'x'
      isTrackpadTouching = false
      ignoringMomentum = true
      gestureAxis = null
      clearFallbackTimer()
      boundaryGlow?.clear()
      if (shouldCommit) {
        commitTarget()
      } else {
        clearPendingWheelFrame()
        if (!isAnimating) {
          setTrackWillChange('auto')
        }
      }
      resetGesture()
      return
    }
    if (
      !isTrackpadTouching &&
      (event.momentumPhase === 'ended' || event.momentumPhase === 'cancelled')
    ) {
      ignoringMomentum = false
    }
  }

  const unsubscribeTrackpadPhase = subscribeTrackpadScrollPhase(handleTrackpadPhase)

  const onWheel = (e: WheelEvent): void => {
    if (options.getPanelCount() <= 1) {
      return
    }
    const absX = Math.abs(e.deltaX)
    const absY = Math.abs(e.deltaY)
    if (ignoringMomentum && !isTrackpadTouching) {
      if (absX > absY && absX > 0) {
        e.preventDefault()
      }
      return
    }
    if (gestureAxis === 'y' || (gestureAxis === null && absY > absX && absY >= 1)) {
      gestureAxis = 'y'
      return
    }
    if (gestureAxis === null) {
      if (absX <= absY || absX < 1) {
        return
      }
      gestureAxis = 'x'
      beginGesture()
    }

    e.preventDefault()
    if (viewport.clientWidth <= 0) {
      return
    }
    pendingWheelDeltaX += e.deltaX
    scheduleWheelFrame()

    // Never auto-snap or timeout while native trackpad fingers are still touching.
    if (options.hasNativeTrackpadPhase() && isTrackpadTouching) {
      clearFallbackTimer()
      return
    }

    clearFallbackTimer()
    fallbackTimer = window.setTimeout(() => {
      fallbackTimer = null
      gestureAxis = null
      boundaryGlow?.clear()
      commitTarget()
      resetGesture()
    }, 140)
  }

  viewport.addEventListener('wheel', onWheel, { passive: false })

  const detachPointerDrag = attachPointerSwipeDrag({
    viewport,
    getPanelCount: options.getPanelCount,
    getOffset: () => offset,
    onStartDrag: () => {
      isPointerDragging = true
      beginGesture()
    },
    onDragOffset: (rawOffset) => {
      applyOffset(rawOffset)
      boundaryGlow?.update(offset, rawOffset, 'absolute')
      recordSwipeVelocitySample(velocitySamples, offset)
    },
    onEndDrag: () => {
      isPointerDragging = false
      boundaryGlow?.clear()
      commitTarget()
      resetGesture()
    }
  })

  const observer =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (!isAnimating && !isTrackpadTouching && !isPointerDragging) {
            snapToIndex(options.getActiveIndex())
          }
        })
      : null
  observer?.observe(viewport)

  return {
    snapToIndex,
    animateToIndex,
    isBusy: () => isAnimating || isTrackpadTouching || isPointerDragging,
    destroy: () => {
      unsubscribeTrackpadPhase()
      viewport.removeEventListener('wheel', onWheel)
      detachPointerDrag()
      observer?.disconnect()
      stopAnimation()
      clearFallbackTimer()
      boundaryGlow?.clear()
    }
  }
}
