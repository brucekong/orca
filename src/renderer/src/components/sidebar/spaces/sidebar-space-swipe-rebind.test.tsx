// @vitest-environment happy-dom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SidebarSpaceSlideTrack } from './SidebarSpaceSlideTrack'
import { writeSidebarSpacesSnapshot } from './sidebar-spaces-snapshot'
import { ALL_SPACE_ID, readSidebarSpacesSnapshot } from './sidebar-spaces-store'
import { useSidebarSpaceSwipe } from './use-sidebar-space-helpers'

function SwipeHost({
  mounted,
  sidebarOpen
}: {
  mounted: boolean
  sidebarOpen: boolean
}): React.JSX.Element | null {
  const spaceTrackProps = useSidebarSpaceSwipe(sidebarOpen)
  if (!mounted) {
    return null
  }
  return <SidebarSpaceSlideTrack {...spaceTrackProps} renderPanelContent={() => <div />} />
}

function stubViewportWidth(container: HTMLElement, width: number): HTMLDivElement {
  const viewport = container.querySelector('[data-sidebar-space-viewport]') as HTMLDivElement
  Object.defineProperty(viewport, 'clientWidth', { configurable: true, value: width })
  return viewport
}

describe('useSidebarSpaceSwipe collapse/expand rebind', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value)
      },
      removeItem: (key: string) => {
        storage.delete(key)
      },
      clear: () => {
        storage.clear()
      }
    })
    writeSidebarSpacesSnapshot({
      spaces: [
        { id: 'spaceA', name: 'Space A', icon: 'A', botKeys: [], repoIds: [] },
        { id: 'spaceB', name: 'Space B', icon: 'B', botKeys: [], repoIds: [] }
      ],
      activeSpaceId: ALL_SPACE_ID,
      lastActiveBySpaceId: {}
    })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('rebinds wheel swipe after slide track unmounts and remounts on collapse/expand', () => {
    const { container, rerender } = render(<SwipeHost mounted={true} sidebarOpen={true} />)
    stubViewportWidth(container, 260)

    // Collapse completes -> track unmounts
    rerender(<SwipeHost mounted={false} sidebarOpen={false} />)
    expect(container.querySelector('[data-sidebar-space-viewport]')).toBeNull()

    // Expand -> track remounts with a fresh DOM node
    rerender(<SwipeHost mounted={true} sidebarOpen={true} />)
    const remountedViewport = stubViewportWidth(container, 260)

    act(() => {
      remountedViewport.dispatchEvent(
        new WheelEvent('wheel', { deltaX: 200, deltaY: 0, bubbles: true, cancelable: true })
      )
      vi.advanceTimersByTime(160)
    })

    expect(readSidebarSpacesSnapshot().activeSpaceId).toBe('spaceA')
  })

  it('recovers from an interrupted pointer drag across rapid sidebarOpen toggles', () => {
    const { container, rerender } = render(<SwipeHost mounted={true} sidebarOpen={true} />)
    const viewport = stubViewportWidth(container, 260)

    // Start a pointer drag, then collapse before pointerup (e.g. inert applied mid-drag)
    act(() => {
      viewport.dispatchEvent(
        new PointerEvent('pointerdown', {
          button: 0,
          pointerId: 1,
          clientX: 200,
          clientY: 20,
          bubbles: true
        })
      )
      viewport.dispatchEvent(
        new PointerEvent('pointermove', { pointerId: 1, clientX: 170, clientY: 20, bubbles: true })
      )
    })

    rerender(<SwipeHost mounted={true} sidebarOpen={false} />)
    rerender(<SwipeHost mounted={true} sidebarOpen={true} />)

    act(() => {
      viewport.dispatchEvent(
        new WheelEvent('wheel', { deltaX: 200, deltaY: 0, bubbles: true, cancelable: true })
      )
      vi.advanceTimersByTime(160)
    })

    expect(readSidebarSpacesSnapshot().activeSpaceId).toBe('spaceA')
  })
})
