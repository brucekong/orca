import { prefersReducedMotion } from './sidebar-space-panel-context'

export const SETTLE_ANIMATION_DURATION_MS = 210
export const MIN_SETTLE_ANIMATION_DURATION_MS = 120
export const DEFER_RESTORE_MS = 160
const SETTLE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const MAX_DRAG_SPEED_PX_PER_MS = 2.4
const DEFAULT_FRAME_DT_MS = 16.6
const MIN_FRAME_DT_MS = 4
const MAX_FRAME_DT_MS = 32

export function computeCappedWheelStep(
  pendingDelta: number,
  lastFrameTime: number | null,
  now: number
): { step: number; remaining: number; now: number } {
  const dt =
    lastFrameTime === null
      ? DEFAULT_FRAME_DT_MS
      : Math.min(MAX_FRAME_DT_MS, Math.max(MIN_FRAME_DT_MS, now - lastFrameTime))
  // Keep normal drags 1:1 while capping fast flicks per frame so they glide visibly.
  const maxStep = MAX_DRAG_SPEED_PX_PER_MS * dt
  const step = Math.abs(pendingDelta) <= maxStep ? pendingDelta : Math.sign(pendingDelta) * maxStep
  return { step, remaining: pendingDelta - step, now }
}
const FLICK_VELOCITY_THRESHOLD_PX_PER_MS = 0.35
const VELOCITY_WINDOW_MS = 100

export type VelocitySample = {
  time: number
  offset: number
}

export function clampTrackOffset(
  rawOffset: number,
  width: number,
  panelCount: number,
  gestureStartIndex: number | null = null
): number {
  const maxIndex = Math.max(0, panelCount - 1)
  if (width <= 0 || maxIndex <= 0) {
    return 0
  }
  let minOffset = -maxIndex * width
  let maxOffset = 0
  if (gestureStartIndex !== null) {
    const clampedStart = Math.max(0, Math.min(maxIndex, gestureStartIndex))
    minOffset = Math.max(minOffset, -(clampedStart + 1) * width)
    maxOffset = Math.min(maxOffset, -(clampedStart - 1) * width)
  }
  return Math.max(minOffset, Math.min(maxOffset, rawOffset))
}

export function computeNearestPanelIndex(
  offset: number,
  width: number,
  panelCount: number
): number {
  const maxIndex = Math.max(0, panelCount - 1)
  if (width <= 0 || maxIndex <= 0) {
    return 0
  }
  return Math.max(0, Math.min(maxIndex, Math.round(-offset / width)))
}

export function recordSwipeVelocitySample(samples: VelocitySample[], offset: number): void {
  const now = performance.now()
  samples.push({ time: now, offset })
  const cutoff = now - VELOCITY_WINDOW_MS
  while (samples.length > 2 && samples[0]!.time < cutoff) {
    samples.shift()
  }
}

export function computeSwipeVelocityPxPerMs(samples: readonly VelocitySample[]): number {
  const cutoff = performance.now() - VELOCITY_WINDOW_MS
  const recent = samples.filter((s) => s.time >= cutoff)
  if (recent.length < 2) {
    return 0
  }
  const first = recent[0]!
  const last = recent.at(-1)!
  const dt = last.time - first.time
  return dt >= 8 ? (last.offset - first.offset) / dt : 0
}

export function decideSwipeTargetIndex(params: {
  offset: number
  width: number
  panelCount: number
  baseIndex: number
  samples: readonly VelocitySample[]
}): number {
  const { offset, width, panelCount, baseIndex, samples } = params
  const maxIndex = panelCount - 1
  if (width <= 0 || maxIndex <= 0) {
    return 0
  }
  const deltaOffset = offset - -baseIndex * width
  const vx = computeSwipeVelocityPxPerMs(samples)

  let targetIndex = baseIndex
  if (Math.abs(vx) >= FLICK_VELOCITY_THRESHOLD_PX_PER_MS && Math.abs(deltaOffset) >= 8) {
    targetIndex = baseIndex + (vx < 0 ? 1 : -1)
  } else if (Math.abs(deltaOffset) >= width * 0.5) {
    targetIndex = Math.round(-offset / width)
  }
  return Math.max(0, Math.min(maxIndex, targetIndex))
}

export function resolvePendingSwipeTarget(params: {
  offset: number
  pendingDelta: number
  width: number
  panelCount: number
  baseIndex: number
  gestureStartIndex: number | null
  samples: readonly VelocitySample[]
}): number {
  const { offset, pendingDelta, width, panelCount, baseIndex, gestureStartIndex, samples } = params
  const effectiveOffset =
    pendingDelta !== 0
      ? clampTrackOffset(offset - pendingDelta, width, panelCount, gestureStartIndex)
      : offset
  const samplesForDecision =
    pendingDelta !== 0 && effectiveOffset !== offset
      ? [...samples, { time: performance.now(), offset: effectiveOffset }]
      : samples
  return decideSwipeTargetIndex({
    offset: effectiveOffset,
    width,
    panelCount,
    baseIndex,
    samples: samplesForDecision
  })
}

function readComputedTranslateX(track: HTMLDivElement, fallback: number): number {
  const raw = getComputedStyle(track).transform
  if (!raw || raw === 'none') {
    return fallback
  }
  try {
    return new DOMMatrixReadOnly(raw).m41
  } catch {
    return fallback
  }
}

export function computeSettleAnimationDurationMs(distance: number, viewportWidth?: number): number {
  if (!viewportWidth || viewportWidth <= 0) {
    return SETTLE_ANIMATION_DURATION_MS
  }
  const ratio = Math.min(1, Math.abs(distance) / viewportWidth)
  return Math.round(
    MIN_SETTLE_ANIMATION_DURATION_MS +
      (SETTLE_ANIMATION_DURATION_MS - MIN_SETTLE_ANIMATION_DURATION_MS) * ratio
  )
}

export function runCompositorTrackAnimation(params: {
  track: HTMLDivElement | null
  startOffset: number
  targetOffset: number
  viewportWidth?: number
  onCommitOffset: (offset: number) => void
  onDone: () => void
  onComplete?: () => void
}): () => number {
  const { track, startOffset, targetOffset, viewportWidth, onCommitOffset, onDone, onComplete } =
    params
  const distance = targetOffset - startOffset
  if (
    !track ||
    typeof track.animate !== 'function' ||
    prefersReducedMotion() ||
    Math.abs(distance) <= 0.5
  ) {
    onCommitOffset(targetOffset)
    if (track) {
      track.style.willChange = 'auto'
    }
    onDone()
    onComplete?.()
    return () => targetOffset
  }

  let cancelled = false
  track.style.willChange = 'transform'
  const animation = track.animate(
    [
      { transform: `translate3d(${startOffset}px, 0, 0)` },
      { transform: `translate3d(${targetOffset}px, 0, 0)` }
    ],
    {
      duration: computeSettleAnimationDurationMs(distance, viewportWidth),
      easing: SETTLE_EASING,
      fill: 'forwards'
    }
  )

  void animation.finished
    .then(() => {
      if (cancelled) {
        return
      }
      onCommitOffset(targetOffset)
      animation.cancel()
      track.style.willChange = 'auto'
      onDone()
      onComplete?.()
    })
    .catch(() => {
      // Cancelled animations reject `finished`; caller handles cleanup.
    })

  return () => {
    if (cancelled) {
      return startOffset
    }
    cancelled = true
    const currentOffset = readComputedTranslateX(track, startOffset)
    onCommitOffset(currentOffset)
    animation.cancel()
    return currentOffset
  }
}

const POINTER_DRAG_THRESHOLD_PX = 6

export function attachPointerSwipeDrag(params: {
  viewport: HTMLDivElement
  getPanelCount: () => number
  getOffset: () => number
  onStartDrag: () => void
  onDragOffset: (rawOffset: number) => void
  onEndDrag: () => void
}): () => void {
  const { viewport, getPanelCount, getOffset, onStartDrag, onDragOffset, onEndDrag } = params
  let pointerId: number | null = null
  let startX = 0
  let startY = 0
  let startOffset = 0
  let dragging = false

  const onPointerDown = (e: PointerEvent): void => {
    if (
      e.button !== 0 ||
      getPanelCount() <= 1 ||
      (e.target instanceof Element &&
        Boolean(e.target.closest('button, a, input, textarea, select, [role="button"]')))
    ) {
      return
    }
    pointerId = e.pointerId
    startX = e.clientX
    startY = e.clientY
    startOffset = getOffset()
    dragging = false
  }

  const onPointerMove = (e: PointerEvent): void => {
    if (pointerId !== e.pointerId) {
      return
    }
    const dx = e.clientX - startX
    const dy = e.clientY - startY
    if (!dragging) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > POINTER_DRAG_THRESHOLD_PX) {
        pointerId = null
        return
      }
      if (Math.abs(dx) <= POINTER_DRAG_THRESHOLD_PX) {
        return
      }
      dragging = true
      onStartDrag()
      viewport.setPointerCapture?.(e.pointerId)
    }
    onDragOffset(startOffset + dx)
  }

  const finishDrag = (e: PointerEvent): void => {
    if (pointerId !== e.pointerId) {
      return
    }
    const wasDragging = dragging
    pointerId = null
    dragging = false
    if (viewport.hasPointerCapture?.(e.pointerId)) {
      viewport.releasePointerCapture(e.pointerId)
    }
    if (wasDragging) {
      onEndDrag()
    }
  }

  viewport.addEventListener('pointerdown', onPointerDown)
  viewport.addEventListener('pointermove', onPointerMove)
  viewport.addEventListener('pointerup', finishDrag)
  viewport.addEventListener('pointercancel', finishDrag)

  return () => {
    viewport.removeEventListener('pointerdown', onPointerDown)
    viewport.removeEventListener('pointermove', onPointerMove)
    viewport.removeEventListener('pointerup', finishDrag)
    viewport.removeEventListener('pointercancel', finishDrag)
  }
}
