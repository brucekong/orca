import React from 'react'
import type { VirtualizedScrollAnchor } from '@/lib/list-interaction/virtualized-scrolling/useVirtualizedScrollAnchor'
import { SidebarContentViewport } from '../SidebarContentViewport'
import { SecondarySidebarContent } from './SecondarySidebarContent'
import { ScopedWindowSidebarHost } from './TabWindowSidebarHost'

export function SidebarScopedContent({
  secondarySidebar,
  tabWindow,
  projectRepoId,
  visible,
  onOpenBot,
  worktreeScrollOffsetRef,
  worktreeScrollAnchorRef,
  workspaceBoardOpen,
  onWorktreeCardClick,
  onWorkspaceBoardMenuOpenChange,
  onWorkspaceBoardDragPreviewStart,
  onWorkspaceBoardDragPreviewCommit,
  onWorkspaceBoardDragPreviewCancel,
  projectsCollapseTarget,
  onProjectsCollapseTargetChange
}: {
  secondarySidebar: boolean
  tabWindow: boolean
  projectRepoId?: string
  visible: boolean
  onOpenBot: () => void
  worktreeScrollOffsetRef: React.MutableRefObject<number>
  worktreeScrollAnchorRef: React.MutableRefObject<VirtualizedScrollAnchor>
  workspaceBoardOpen: boolean
  onWorktreeCardClick: () => void
  onWorkspaceBoardMenuOpenChange: (open: boolean) => void
  onWorkspaceBoardDragPreviewStart: () => void
  onWorkspaceBoardDragPreviewCommit: () => void
  onWorkspaceBoardDragPreviewCancel: () => void
  projectsCollapseTarget: HTMLDivElement | null
  onProjectsCollapseTargetChange: (node: HTMLDivElement | null) => void
}): React.JSX.Element {
  const sharedProps = {
    visible,
    onOpenBot,
    worktreeScrollOffsetRef,
    worktreeScrollAnchorRef,
    workspaceBoardOpen,
    onWorktreeCardClick,
    onWorkspaceBoardMenuOpenChange,
    onWorkspaceBoardDragPreviewStart,
    onWorkspaceBoardDragPreviewCommit,
    onWorkspaceBoardDragPreviewCancel,
    projectsCollapseTarget,
    onProjectsCollapseTargetChange
  }
  return (
    <SidebarContentViewport>
      {secondarySidebar ? (
        <SecondarySidebarContent {...sharedProps} />
      ) : (
        <ScopedWindowSidebarHost {...sharedProps} isTab={tabWindow} projectRepoId={projectRepoId} />
      )}
    </SidebarContentViewport>
  )
}
