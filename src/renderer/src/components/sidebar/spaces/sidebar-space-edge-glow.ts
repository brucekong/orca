const EDGE_GLOW_MAX_OPACITY = 0.85
const EDGE_GLOW_MAX_IMPULSE_PX = 100
const EDGE_GLOW_IDLE_FADE_MS = 140

export type BoundaryGlowController = {
  update: (offset: number, rawOffset: number, mode: 'accumulate' | 'absolute') => void
  clear: () => void
}

function applyEdgeGlowElement(el: HTMLDivElement | null, overscrollPx: number): void {
  if (!el) {
    return
  }
  const intensity = Math.min(1, Math.max(0, overscrollPx / EDGE_GLOW_MAX_IMPULSE_PX))
  const opacity = intensity * EDGE_GLOW_MAX_OPACITY
  const scaleX = 0.4 + 0.6 * intensity
  el.style.opacity = opacity > 0 ? opacity.toFixed(3) : '0'
  el.style.transform = `scaleX(${scaleX.toFixed(3)})`
}

export function createBoundaryGlowController(params: {
  viewport: HTMLDivElement
  getPanelCount: () => number
  getLeftEdgeGlow?: () => HTMLDivElement | null
  getRightEdgeGlow?: () => HTMLDivElement | null
}): BoundaryGlowController {
  const { viewport, getPanelCount, getLeftEdgeGlow, getRightEdgeGlow } = params
  let leftOverscrollPx = 0
  let rightOverscrollPx = 0
  let idleTimer: number | null = null

  const clearIdleTimer = (): void => {
    if (idleTimer !== null) {
      window.clearTimeout(idleTimer)
      idleTimer = null
    }
  }

  const clear = (): void => {
    clearIdleTimer()
    if (leftOverscrollPx !== 0) {
      leftOverscrollPx = 0
      applyEdgeGlowElement(getLeftEdgeGlow?.() ?? null, 0)
    }
    if (rightOverscrollPx !== 0) {
      rightOverscrollPx = 0
      applyEdgeGlowElement(getRightEdgeGlow?.() ?? null, 0)
    }
  }

  const scheduleIdleFade = (): void => {
    clearIdleTimer()
    idleTimer = window.setTimeout(() => {
      idleTimer = null
      clear()
    }, EDGE_GLOW_IDLE_FADE_MS)
  }

  const update = (offset: number, rawOffset: number, mode: 'accumulate' | 'absolute'): void => {
    const width = viewport.clientWidth
    const panelCount = getPanelCount()
    if (width <= 0 || panelCount <= 1) {
      clear()
      return
    }
    const minTrackOffset = -(panelCount - 1) * width
    if (offset === 0 && rawOffset > 0) {
      leftOverscrollPx = Math.min(
        EDGE_GLOW_MAX_IMPULSE_PX,
        mode === 'accumulate' ? leftOverscrollPx + rawOffset : rawOffset
      )
      if (rightOverscrollPx !== 0) {
        rightOverscrollPx = 0
        applyEdgeGlowElement(getRightEdgeGlow?.() ?? null, 0)
      }
      applyEdgeGlowElement(getLeftEdgeGlow?.() ?? null, leftOverscrollPx)
      if (mode === 'accumulate') {
        scheduleIdleFade()
      }
      return
    }
    if (offset === minTrackOffset && rawOffset < minTrackOffset) {
      const blockedPx = minTrackOffset - rawOffset
      rightOverscrollPx = Math.min(
        EDGE_GLOW_MAX_IMPULSE_PX,
        mode === 'accumulate' ? rightOverscrollPx + blockedPx : blockedPx
      )
      if (leftOverscrollPx !== 0) {
        leftOverscrollPx = 0
        applyEdgeGlowElement(getLeftEdgeGlow?.() ?? null, 0)
      }
      applyEdgeGlowElement(getRightEdgeGlow?.() ?? null, rightOverscrollPx)
      if (mode === 'accumulate') {
        scheduleIdleFade()
      }
      return
    }
    clear()
  }

  return { update, clear }
}
