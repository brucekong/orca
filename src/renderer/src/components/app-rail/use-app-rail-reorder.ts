import { useCallback, useEffect, useRef, useState } from 'react'
import {
  resolveOrderedRailDestinations,
  setRailDestinationOrder,
  type AppRailDestinationId
} from './app-rail-destinations'

const DRAG_THRESHOLD_PX = 5

export type AppRailDragState = {
  draggedId: AppRailDestinationId
  dragIndex: number
  insertIndex: number
  indicatorTop: number | null
}

/** Manages pointer-based vertical drag-to-reorder for AppRail destination icons. */
export function useAppRailReorder(
  railDestinations: readonly AppRailDestinationId[],
  savedOrder?: readonly string[] | null
): {
  dragState: AppRailDragState | null
  listContainerRef: React.RefObject<HTMLDivElement | null>
  setDestinationButtonRef: (id: AppRailDestinationId, node: HTMLButtonElement | null) => void
  handleDestinationPointerDown: (
    event: React.PointerEvent<HTMLButtonElement>,
    id: AppRailDestinationId,
    dragIndex: number
  ) => void
  consumeSuppressedClick: (id: AppRailDestinationId) => boolean
} {
  const [dragState, setDragState] = useState<AppRailDragState | null>(null)
  const listContainerRef = useRef<HTMLDivElement | null>(null)
  const buttonRefs = useRef(new Map<AppRailDestinationId, HTMLButtonElement>())
  const suppressClickIdRef = useRef<AppRailDestinationId | null>(null)
  const dragCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => () => dragCleanupRef.current?.(), [])

  const setDestinationButtonRef = useCallback(
    (id: AppRailDestinationId, node: HTMLButtonElement | null) => {
      if (node) {
        buttonRefs.current.set(id, node)
      } else {
        buttonRefs.current.delete(id)
      }
    },
    []
  )

  const computeDropSlot = useCallback(
    (clientY: number, dragIndex: number): { insertIndex: number; indicatorTop: number | null } => {
      const container = listContainerRef.current
      const rects = railDestinations
        .map((id) => buttonRefs.current.get(id)?.getBoundingClientRect() ?? null)
        .filter((rect): rect is DOMRect => rect !== null)
      if (!container || rects.length !== railDestinations.length || rects.length === 0) {
        return { insertIndex: dragIndex, indicatorTop: null }
      }

      let insertIndex = rects.length
      for (let i = 0; i < rects.length; i += 1) {
        const rect = rects[i]!
        if (clientY < rect.top + rect.height / 2) {
          insertIndex = i
          break
        }
      }

      if (insertIndex === dragIndex || insertIndex === dragIndex + 1) {
        return { insertIndex, indicatorTop: null }
      }

      const containerRect = container.getBoundingClientRect()
      let anchorY: number
      if (insertIndex === 0) {
        anchorY = rects[0]!.top - 5
      } else if (insertIndex === rects.length) {
        anchorY = rects.at(-1)!.bottom + 5
      } else {
        anchorY = (rects[insertIndex - 1]!.bottom + rects[insertIndex]!.top) / 2
      }
      return {
        insertIndex,
        indicatorTop: anchorY - containerRect.top
      }
    },
    [railDestinations]
  )

  const handleDestinationPointerDown = useCallback(
    (
      event: React.PointerEvent<HTMLButtonElement>,
      id: AppRailDestinationId,
      dragIndex: number
    ): void => {
      if (event.button !== 0 || railDestinations.length <= 1) {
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
        const { insertIndex, indicatorTop } = computeDropSlot(moveEvent.clientY, dragIndex)
        latestInsertIndex = insertIndex
        setDragState((prev) =>
          prev &&
          prev.draggedId === id &&
          prev.insertIndex === insertIndex &&
          prev.indicatorTop === indicatorTop
            ? prev
            : { draggedId: id, dragIndex, insertIndex, indicatorTop }
        )
      }

      const onPointerUp = (): void => {
        cleanup()
        if (!active) {
          return
        }
        suppressClickIdRef.current = id
        requestAnimationFrame(() => {
          if (suppressClickIdRef.current === id) {
            suppressClickIdRef.current = null
          }
        })
        setDragState(null)

        if (latestInsertIndex !== dragIndex && latestInsertIndex !== dragIndex + 1) {
          const fullOrder = resolveOrderedRailDestinations(savedOrder).filter(
            (entry) => entry !== id
          )
          const targetVisibleId =
            latestInsertIndex < railDestinations.length
              ? railDestinations[latestInsertIndex]
              : undefined
          if (targetVisibleId) {
            const targetFullIndex = fullOrder.indexOf(targetVisibleId)
            fullOrder.splice(targetFullIndex === -1 ? fullOrder.length : targetFullIndex, 0, id)
          } else {
            const lastVisibleId = railDestinations.findLast((entry) => entry !== id)
            const afterLastIndex = lastVisibleId ? fullOrder.indexOf(lastVisibleId) : -1
            fullOrder.splice(afterLastIndex === -1 ? fullOrder.length : afterLastIndex + 1, 0, id)
          }
          setRailDestinationOrder(fullOrder)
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
    [computeDropSlot, railDestinations, savedOrder]
  )

  const consumeSuppressedClick = useCallback((id: AppRailDestinationId): boolean => {
    if (suppressClickIdRef.current === id) {
      suppressClickIdRef.current = null
      return true
    }
    return false
  }, [])

  return {
    dragState,
    listContainerRef,
    setDestinationButtonRef,
    handleDestinationPointerDown,
    consumeSuppressedClick
  }
}
