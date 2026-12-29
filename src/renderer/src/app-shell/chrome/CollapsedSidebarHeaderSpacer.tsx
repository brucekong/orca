import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/class-names'
import { prefersReducedMotion } from '@/components/sidebar/spaces/sidebar-space-panel-context'
import { SIDEBAR_WIDTH_TRANSITION } from '@/components/sidebar/chrome/use-sidebar-collapse-transition'

const SPACER_TRANSITION_FALLBACK_MS = 260

// An inherited width on the app root restyles every open pane when the sidebar toggles.
export const CollapsedSidebarHeaderWidthContext = createContext(0)

export function CollapsedSidebarHeaderSpacer({
  className,
  reserved = true
}: {
  className?: string
  reserved?: boolean
}): React.JSX.Element {
  const collapsedWidth = useContext(CollapsedSidebarHeaderWidthContext)
  const [prevReserved, setPrevReserved] = useState(reserved)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const spacerRef = useRef<HTMLDivElement | null>(null)

  if (prevReserved !== reserved) {
    setPrevReserved(reserved)
    if (!prefersReducedMotion()) {
      setIsTransitioning(true)
    }
  }

  useEffect(() => {
    if (!isTransitioning) {
      return
    }
    const node = spacerRef.current
    const finish = (): void => setIsTransitioning(false)
    const onTransitionEnd = (event: TransitionEvent): void => {
      if (event.target === node && event.propertyName === 'width') {
        finish()
      }
    }
    node?.addEventListener('transitionend', onTransitionEnd)
    const fallbackTimer = window.setTimeout(finish, SPACER_TRANSITION_FALLBACK_MS)
    return () => {
      node?.removeEventListener('transitionend', onTransitionEnd)
      window.clearTimeout(fallbackTimer)
    }
  }, [isTransitioning])

  const width = reserved ? collapsedWidth : 0
  return (
    <div
      ref={spacerRef}
      className={cn('shrink-0 motion-reduce:transition-none!', className)}
      style={{
        width,
        transition: isTransitioning ? SIDEBAR_WIDTH_TRANSITION : undefined,
        willChange: isTransitioning ? 'width' : undefined
      }}
    />
  )
}
