import { useEffect, useRef, type RefObject } from 'react'
import { prefersReducedMotion } from '@/components/sidebar/spaces/sidebar-space-panel-context'
import { HISTORY_NAVIGATION_TRANSITION_EVENT } from '@/store/slices/ui/workspace-navigation-history-suppression'

const TRANSITION_OFFSET_PX = 24
const TRANSITION_START_SCALE = 0.988
const TRANSITION_START_OPACITY = 0.72
const TRANSITION_DURATION_MS = 210
const TRANSITION_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

export function playDirectionalSettleAnimation(
  element: HTMLElement | null,
  previousAnimation: Animation | null,
  opts: {
    fromX: number
    startScale?: number
    startOpacity?: number
    durationMs?: number
  }
): Animation | null {
  previousAnimation?.cancel()
  if (!element || typeof element.animate !== 'function' || prefersReducedMotion()) {
    if (element) {
      element.style.willChange = 'auto'
    }
    return null
  }
  element.style.willChange = 'transform, opacity'
  const animation = element.animate(
    [
      {
        transform: `translate3d(${opts.fromX}px, 0, 0) scale(${opts.startScale ?? TRANSITION_START_SCALE})`,
        opacity: opts.startOpacity ?? TRANSITION_START_OPACITY
      },
      { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }
    ],
    {
      duration: opts.durationMs ?? TRANSITION_DURATION_MS,
      easing: TRANSITION_EASING
    }
  )
  void animation.finished
    .then(() => {
      if (element.style.willChange === 'transform, opacity') {
        element.style.willChange = 'auto'
      }
    })
    .catch(() => {
      // Cancelled animations reject `finished`; caller or replacement handles cleanup.
    })
  return animation
}

/** Plays a lightweight GPU-composited directional settle on the active page column for Back/Forward navigation. */
export function useHistoryNavigationPageTransition(
  pageColumnRef: RefObject<HTMLDivElement | null>
): void {
  const animationRef = useRef<Animation | null>(null)

  useEffect(() => {
    const element = pageColumnRef.current
    const onTransition = (event: Event): void => {
      const direction = (event as CustomEvent<{ direction?: 'back' | 'forward' }>).detail?.direction
      if (!direction) {
        return
      }
      animationRef.current = playDirectionalSettleAnimation(
        pageColumnRef.current,
        animationRef.current,
        { fromX: direction === 'back' ? -TRANSITION_OFFSET_PX : TRANSITION_OFFSET_PX }
      )
    }

    window.addEventListener(HISTORY_NAVIGATION_TRANSITION_EVENT, onTransition)
    return () => {
      window.removeEventListener(HISTORY_NAVIGATION_TRANSITION_EVENT, onTransition)
      animationRef.current?.cancel()
      animationRef.current = null
      if (element) {
        element.style.willChange = 'auto'
      }
    }
  }, [pageColumnRef])
}
