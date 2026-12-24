export type NomiGazeTracker = {
  width: number
  height: number
  target: { x: number; y: number }
  current: { x: number; y: number }
}

export function createNomiGazeTracker(width: number, height: number): NomiGazeTracker {
  const center = { x: width / 2, y: height / 2 }
  return { width, height, target: center, current: { ...center } }
}

export function setNomiGazeTargetFromPointer(
  tracker: NomiGazeTracker,
  clientX: number,
  clientY: number,
  bounds: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
): void {
  if (bounds.width <= 0 || bounds.height <= 0) return
  tracker.target = {
    x: Math.max(
      0,
      Math.min(tracker.width, ((clientX - bounds.left) / bounds.width) * tracker.width)
    ),
    y: Math.max(
      0,
      Math.min(tracker.height, ((clientY - bounds.top) / bounds.height) * tracker.height)
    )
  }
}

export function centerNomiGazeTarget(tracker: NomiGazeTracker): void {
  tracker.target = { x: tracker.width / 2, y: tracker.height / 2 }
}

/** Advance an exponential ease toward the pointer and report if more frames are needed. */
export function advanceNomiGaze(tracker: NomiGazeTracker): boolean {
  const dx = tracker.target.x - tracker.current.x
  const dy = tracker.target.y - tracker.current.y
  tracker.current.x += dx * 0.18
  tracker.current.y += dy * 0.18
  if (Math.hypot(dx, dy) < 0.2) {
    tracker.current = { ...tracker.target }
    return false
  }
  return true
}
