import React from 'react'
import { ALL_SPACE_ID, type SidebarSpace } from './sidebar-spaces-store'
import { SidebarSpacePanelProvider } from './sidebar-space-panel-context'

type SidebarSpaceSlideTrackProps = {
  viewportRef: React.RefObject<HTMLDivElement | null>
  trackRef: React.RefObject<HTMLDivElement | null>
  leftEdgeGlowRef: React.RefObject<HTMLDivElement | null>
  rightEdgeGlowRef: React.RefObject<HTMLDivElement | null>
  hasNativeTrackpadPhase: boolean
  activeIndex: number
  spacePanels: (SidebarSpace | null)[]
  renderPanelContent: () => React.ReactNode
}

const EDGE_GLOW_TRANSITION = 'opacity 220ms ease-out, transform 220ms ease-out'

const LEFT_EDGE_GLOW_STYLE: React.CSSProperties = {
  opacity: 0,
  transform: 'scaleX(0.4)',
  transformOrigin: 'left center',
  transition: EDGE_GLOW_TRANSITION,
  background:
    'radial-gradient(ellipse 100% 60% at 0% 50%, color-mix(in srgb, var(--primary) 28%, transparent) 0%, color-mix(in srgb, var(--primary) 10%, transparent) 48%, transparent 100%), linear-gradient(to right, color-mix(in srgb, var(--primary) 22%, transparent) 0%, transparent 100%)'
}

const RIGHT_EDGE_GLOW_STYLE: React.CSSProperties = {
  opacity: 0,
  transform: 'scaleX(0.4)',
  transformOrigin: 'right center',
  transition: EDGE_GLOW_TRANSITION,
  background:
    'radial-gradient(ellipse 100% 60% at 100% 50%, color-mix(in srgb, var(--primary) 28%, transparent) 0%, color-mix(in srgb, var(--primary) 10%, transparent) 48%, transparent 100%), linear-gradient(to left, color-mix(in srgb, var(--primary) 22%, transparent) 0%, transparent 100%)'
}

export function SidebarSpaceSlideTrack({
  viewportRef,
  trackRef,
  leftEdgeGlowRef,
  rightEdgeGlowRef,
  hasNativeTrackpadPhase,
  activeIndex,
  spacePanels,
  renderPanelContent
}: SidebarSpaceSlideTrackProps): React.JSX.Element {
  return (
    <div
      ref={viewportRef}
      data-sidebar-space-viewport=""
      data-native-trackpad-phase={hasNativeTrackpadPhase ? 'true' : 'false'}
      data-orca-history-swipe-ignore={spacePanels.length > 1 ? '' : undefined}
      className="relative flex min-h-0 w-full flex-1 overflow-hidden overscroll-x-none"
    >
      <div
        ref={trackRef}
        data-sidebar-space-track=""
        style={{ transform: 'translate3d(0px, 0, 0)' }}
        className="flex h-full min-h-0 w-full"
      >
        {spacePanels.map((panelSpace, panelIndex) => {
          const panelId = panelSpace ? panelSpace.id : ALL_SPACE_ID
          const isActivePanel = panelIndex === activeIndex
          const shouldMount = Math.abs(panelIndex - activeIndex) <= 1
          return (
            <div
              key={panelId}
              data-sidebar-space-panel={panelId}
              data-space-panel-active={isActivePanel ? 'true' : undefined}
              style={{ contain: 'layout style paint', transform: 'translateZ(0)' }}
              className="flex h-full min-h-0 w-full shrink-0 flex-col overflow-hidden border-r border-worktree-sidebar-border/60 last:border-r-0"
              inert={!isActivePanel || undefined}
              aria-hidden={!isActivePanel || undefined}
            >
              {shouldMount ? (
                <SidebarSpacePanelProvider space={panelSpace} active={isActivePanel}>
                  {renderPanelContent()}
                </SidebarSpacePanelProvider>
              ) : null}
            </div>
          )
        })}
      </div>
      <div
        ref={leftEdgeGlowRef}
        aria-hidden="true"
        data-sidebar-space-edge-glow="left"
        style={LEFT_EDGE_GLOW_STYLE}
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4"
      />
      <div
        ref={rightEdgeGlowRef}
        aria-hidden="true"
        data-sidebar-space-edge-glow="right"
        style={RIGHT_EDGE_GLOW_STYLE}
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4"
      />
    </div>
  )
}
