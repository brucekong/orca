import { useEffect, useLayoutEffect, useState } from 'react'
import { prefersReducedMotion } from '../spaces/sidebar-space-panel-context'
import { setSidebarTransitioning, type SidebarTransitionSource } from './sidebar-transition-gate'

export const SIDEBAR_WIDTH_TRANSITION = 'width 220ms cubic-bezier(0.22, 1, 0.36, 1)'
const SIDEBAR_CONTENT_TRANSITION =
  'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out'
const SIDEBAR_TRANSITION_FALLBACK_MS = 260

/** Drives smooth collapse/expand transitions while keeping inner sidebar content fixed-width. */
export function useSidebarCollapseTransition({
  sidebarOpen,
  sidebarWidth,
  isResizing,
  containerRef,
  source = 'left',
  slideOffsetPx = source === 'right' ? 12 : -12
}: {
  sidebarOpen: boolean
  sidebarWidth: number
  isResizing: boolean
  containerRef: React.RefObject<HTMLDivElement | null>
  source?: SidebarTransitionSource
  slideOffsetPx?: number
}): {
  isTransitioning: boolean
  shellStyle: React.CSSProperties
  contentStyle: React.CSSProperties
} {
  const [prevSidebarOpen, setPrevSidebarOpen] = useState(sidebarOpen)
  const [isTransitioning, setIsTransitioning] = useState(false)

  if (prevSidebarOpen !== sidebarOpen) {
    setPrevSidebarOpen(sidebarOpen)
    if (!isResizing && !prefersReducedMotion()) {
      setIsTransitioning(true)
    }
  }

  useLayoutEffect(() => {
    setSidebarTransitioning(isTransitioning, source)
    if (!isTransitioning) {
      return
    }
    const node = containerRef.current
    const finish = (): void => {
      setIsTransitioning(false)
      setSidebarTransitioning(false, source)
    }
    const onTransitionEnd = (event: TransitionEvent): void => {
      if (event.target === node && event.propertyName === 'width') {
        finish()
      }
    }
    node?.addEventListener('transitionend', onTransitionEnd)
    const fallbackTimer = window.setTimeout(finish, SIDEBAR_TRANSITION_FALLBACK_MS)
    return () => {
      node?.removeEventListener('transitionend', onTransitionEnd)
      window.clearTimeout(fallbackTimer)
    }
  }, [containerRef, isTransitioning, source])

  useEffect(() => () => setSidebarTransitioning(false, source), [source])

  return {
    isTransitioning,
    shellStyle: {
      transition: isTransitioning ? SIDEBAR_WIDTH_TRANSITION : undefined,
      willChange: isTransitioning ? 'width' : undefined
    },
    contentStyle: {
      width: isTransitioning ? `${sidebarWidth}px` : '100%',
      minWidth: isTransitioning ? `${sidebarWidth}px` : undefined,
      contain: isTransitioning ? 'layout style' : undefined,
      transform: sidebarOpen ? 'translateX(0)' : `translateX(${slideOffsetPx}px)`,
      opacity: sidebarOpen ? 1 : 0,
      transition: isTransitioning ? SIDEBAR_CONTENT_TRANSITION : undefined,
      willChange: isTransitioning ? 'transform, opacity' : undefined
    }
  }
}
