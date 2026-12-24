import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createBoundaryGlowController } from './sidebar-space-edge-glow'
import {
  createSpaceSwipeController,
  type SpaceSwipeController
} from './sidebar-space-swipe-controller'
import {
  ALL_SPACE_ID,
  flushPendingSpaceTargetRestore,
  setActiveSidebarSpace,
  useSidebarSpaces,
  type SidebarSpace
} from './sidebar-spaces-store'

export function useSidebarSpaceSwipe(): {
  viewportRef: React.RefObject<HTMLDivElement | null>
  trackRef: React.RefObject<HTMLDivElement | null>
  leftEdgeGlowRef: React.RefObject<HTMLDivElement | null>
  rightEdgeGlowRef: React.RefObject<HTMLDivElement | null>
  hasNativeTrackpadPhase: boolean
  activeIndex: number
  spacePanels: (SidebarSpace | null)[]
} {
  const { spaces, activeSpaceId } = useSidebarSpaces()
  const spacePanels = useMemo<(SidebarSpace | null)[]>(() => [null, ...spaces], [spaces])
  const activeIndex = useMemo(() => {
    if (activeSpaceId === ALL_SPACE_ID) {
      return 0
    }
    const idx = spaces.findIndex((s) => s.id === activeSpaceId)
    return idx !== -1 ? idx + 1 : 0
  }, [spaces, activeSpaceId])

  const [hasNativeTrackpadPhase, setHasNativeTrackpadPhase] = useState(false)
  const hasNativeTrackpadPhaseRef = useRef(false)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const leftEdgeGlowRef = useRef<HTMLDivElement | null>(null)
  const rightEdgeGlowRef = useRef<HTMLDivElement | null>(null)
  const spacePanelsRef = useRef(spacePanels)
  spacePanelsRef.current = spacePanels
  const activeIndexRef = useRef(activeIndex)
  activeIndexRef.current = activeIndex

  const mountedRef = useRef(false)
  const prevActiveSpaceIdRef = useRef(activeSpaceId)
  const pendingSyncIdsRef = useRef<Set<string>>(new Set())
  const controllerRef = useRef<SpaceSwipeController | null>(null)

  useEffect(() => {
    let cancelled = false
    const queryAvailability = window.api?.ui?.isNativeTrackpadPhaseAvailable
    if (queryAvailability) {
      void queryAvailability()
        .then((available) => {
          if (!cancelled) {
            hasNativeTrackpadPhaseRef.current = available
            setHasNativeTrackpadPhase(available)
          }
        })
        .catch(() => {
          if (!cancelled) {
            hasNativeTrackpadPhaseRef.current = false
            setHasNativeTrackpadPhase(false)
          }
        })
    }
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) {
      return
    }
    const boundaryGlow = createBoundaryGlowController({
      viewport,
      getPanelCount: () => spacePanelsRef.current.length,
      getLeftEdgeGlow: () => leftEdgeGlowRef.current,
      getRightEdgeGlow: () => rightEdgeGlowRef.current
    })
    const controller = createSpaceSwipeController({
      viewport,
      getTrack: () => trackRef.current,
      boundaryGlow,
      getPanelCount: () => spacePanelsRef.current.length,
      getActiveIndex: () => activeIndexRef.current,
      hasNativeTrackpadPhase: () => hasNativeTrackpadPhaseRef.current,
      onCommitIndex: (targetIndex) => {
        const targetSpace = spacePanelsRef.current[targetIndex]
        const nextId = targetSpace ? targetSpace.id : ALL_SPACE_ID
        const changed = targetIndex !== activeIndexRef.current
        if (changed) {
          activeIndexRef.current = targetIndex
          pendingSyncIdsRef.current.add(nextId)
          setActiveSidebarSpace(nextId, { restoreTarget: 'on-settle' })
        }
        controller.animateToIndex(
          targetIndex,
          changed ? () => flushPendingSpaceTargetRestore(nextId) : undefined
        )
      }
    })
    controllerRef.current = controller
    controller.snapToIndex(activeIndexRef.current)
    return () => {
      controller.destroy()
      controllerRef.current = null
    }
  }, [])

  useLayoutEffect(() => {
    const isInitial = !mountedRef.current
    mountedRef.current = true
    const prevSpaceId = prevActiveSpaceIdRef.current
    prevActiveSpaceIdRef.current = activeSpaceId

    if (pendingSyncIdsRef.current.delete(activeSpaceId)) {
      return
    }

    const controller = controllerRef.current
    if (!controller) {
      return
    }

    if (isInitial || prevSpaceId === activeSpaceId) {
      if (!controller.isBusy()) {
        controller.snapToIndex(activeIndex)
      }
      return
    }

    controller.animateToIndex(activeIndex, () => flushPendingSpaceTargetRestore(activeSpaceId))
  }, [activeIndex, activeSpaceId, spacePanels.length])

  return {
    viewportRef,
    trackRef,
    leftEdgeGlowRef,
    rightEdgeGlowRef,
    hasNativeTrackpadPhase,
    activeIndex,
    spacePanels
  }
}
