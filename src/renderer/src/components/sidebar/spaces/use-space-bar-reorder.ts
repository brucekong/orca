import { useCallback, useEffect, useRef, useState } from 'react'
import { reorderSpaces, type SidebarSpace } from './sidebar-spaces-store'

const DRAG_THRESHOLD_PX = 5

export type SpaceDragState = {
  draggedId: string
  dragIndex: number
  insertIndex: number
  indicatorLeft: number | null
}

/** Manages pointer-based horizontal drag-to-reorder for custom Space icons. */
export function useSpaceBarReorder(spaces: readonly SidebarSpace[]): {
  dragState: SpaceDragState | null
  scrollContainerRef: React.RefObject<HTMLDivElement | null>
  setSpaceButtonRef: (spaceId: string, node: HTMLButtonElement | null) => void
  handleSpacePointerDown: (
    event: React.PointerEvent<HTMLButtonElement>,
    spaceId: string,
    dragIndex: number
  ) => void
  consumeSuppressedClick: (spaceId: string) => boolean
} {
  const [dragState, setDragState] = useState<SpaceDragState | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const spaceButtonRefs = useRef(new Map<string, HTMLButtonElement>())
  const suppressClickIdRef = useRef<string | null>(null)
  const dragCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => () => dragCleanupRef.current?.(), [])

  const setSpaceButtonRef = useCallback((spaceId: string, node: HTMLButtonElement | null) => {
    if (node) {
      spaceButtonRefs.current.set(spaceId, node)
    } else {
      spaceButtonRefs.current.delete(spaceId)
    }
  }, [])

  const computeDropSlot = useCallback(
    (clientX: number, dragIndex: number): { insertIndex: number; indicatorLeft: number | null } => {
      const container = scrollContainerRef.current
      const rects = spaces
        .map((space) => spaceButtonRefs.current.get(space.id)?.getBoundingClientRect() ?? null)
        .filter((rect): rect is DOMRect => rect !== null)
      if (!container || rects.length !== spaces.length || rects.length === 0) {
        return { insertIndex: dragIndex, indicatorLeft: null }
      }

      let insertIndex = rects.length
      for (let i = 0; i < rects.length; i += 1) {
        const rect = rects[i]!
        if (clientX < rect.left + rect.width / 2) {
          insertIndex = i
          break
        }
      }

      if (insertIndex === dragIndex || insertIndex === dragIndex + 1) {
        return { insertIndex, indicatorLeft: null }
      }

      const containerRect = container.getBoundingClientRect()
      const scrollLeft = container.scrollLeft
      let anchorX: number
      if (insertIndex === 0) {
        anchorX = rects[0]!.left - 3
      } else if (insertIndex === rects.length) {
        anchorX = rects.at(-1)!.right + 3
      } else {
        anchorX = (rects[insertIndex - 1]!.right + rects[insertIndex]!.left) / 2
      }
      return {
        insertIndex,
        indicatorLeft: anchorX - containerRect.left + scrollLeft
      }
    },
    [spaces]
  )

  const handleSpacePointerDown = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>, spaceId: string, dragIndex: number): void => {
      if (event.button !== 0 || spaces.length <= 1) {
        return
      }
      dragCleanupRef.current?.()

      const startX = event.clientX
      const startY = event.clientY
      let active = false
      let latestInsertIndex = dragIndex
      const prevUserSelect = document.body.style.userSelect

      const cleanup = (): void => {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerup', onPointerUp)
        window.removeEventListener('pointercancel', onPointerCancel)
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('blur', onPointerCancel)
        document.body.style.userSelect = prevUserSelect
        dragCleanupRef.current = null
      }

      const onPointerMove = (moveEvent: PointerEvent): void => {
        if (!active) {
          if (
            Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < DRAG_THRESHOLD_PX
          ) {
            return
          }
          active = true
          document.body.style.userSelect = 'none'
        }
        const { insertIndex, indicatorLeft } = computeDropSlot(moveEvent.clientX, dragIndex)
        latestInsertIndex = insertIndex
        setDragState((prev) =>
          prev &&
          prev.draggedId === spaceId &&
          prev.insertIndex === insertIndex &&
          prev.indicatorLeft === indicatorLeft
            ? prev
            : { draggedId: spaceId, dragIndex, insertIndex, indicatorLeft }
        )
      }

      const onPointerUp = (): void => {
        cleanup()
        if (!active) {
          return
        }
        suppressClickIdRef.current = spaceId
        requestAnimationFrame(() => {
          if (suppressClickIdRef.current === spaceId) {
            suppressClickIdRef.current = null
          }
        })
        setDragState(null)

        if (latestInsertIndex !== dragIndex && latestInsertIndex !== dragIndex + 1) {
          const remaining = spaces.map((s) => s.id).filter((id) => id !== spaceId)
          const targetIndex =
            latestInsertIndex > dragIndex ? latestInsertIndex - 1 : latestInsertIndex
          remaining.splice(targetIndex, 0, spaceId)
          reorderSpaces(remaining)
        }
      }

      const onPointerCancel = (): void => {
        cleanup()
        if (active) {
          setDragState(null)
        }
      }

      const onKeyDown = (keyEvent: KeyboardEvent): void => {
        if (keyEvent.key === 'Escape') {
          onPointerCancel()
        }
      }

      dragCleanupRef.current = cleanup
      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerup', onPointerUp)
      window.addEventListener('pointercancel', onPointerCancel)
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('blur', onPointerCancel)
    },
    [computeDropSlot, spaces]
  )

  const consumeSuppressedClick = useCallback((spaceId: string): boolean => {
    if (suppressClickIdRef.current === spaceId) {
      suppressClickIdRef.current = null
      return true
    }
    return false
  }, [])

  return {
    dragState,
    scrollContainerRef,
    setSpaceButtonRef,
    handleSpacePointerDown,
    consumeSuppressedClick
  }
}
