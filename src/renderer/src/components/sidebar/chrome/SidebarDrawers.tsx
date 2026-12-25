import React from 'react'
import type { LeftSidebarStyleVariables } from '@/app-shell/appearance/left-sidebar-appearance'
import { SidebarModalHost } from '../SidebarModalHost'
import { AgentDashboardSidebarHost } from '../sidebar-lazy-sections'
import WorkspaceKanbanDrawer from '../workspace-board/surface/WorkspaceKanbanDrawer'

export function SidebarDrawers({
  setScoped,
  sidebarOpen,
  leftSidebarStyle,
  workspaceBoardRenderedOpen,
  workspaceBoardOpen,
  statusBarVisible,
  workspaceBoardDragPreviewOpen,
  workspaceBoardMenuOpen,
  handleWorkspaceBoardOpenChange,
  setWorkspaceBoardMenuOpen,
  showAgentDashboard,
  closeWorkspaceBoard
}: {
  setScoped: boolean
  sidebarOpen: boolean
  leftSidebarStyle: LeftSidebarStyleVariables | undefined
  workspaceBoardRenderedOpen: boolean
  workspaceBoardOpen: boolean
  statusBarVisible: boolean
  workspaceBoardDragPreviewOpen: boolean
  workspaceBoardMenuOpen: boolean
  handleWorkspaceBoardOpenChange: (open: boolean) => void
  setWorkspaceBoardMenuOpen: (open: boolean) => void
  showAgentDashboard: boolean
  closeWorkspaceBoard: () => void
}): React.JSX.Element {
  return (
    <>
      <SidebarModalHost />
      {!setScoped && sidebarOpen ? (
        <WorkspaceKanbanDrawer
          leftSidebarStyle={leftSidebarStyle}
          open={workspaceBoardRenderedOpen}
          statusBarVisible={statusBarVisible}
          dragPreview={workspaceBoardDragPreviewOpen}
          preserveOpenForMenu={workspaceBoardMenuOpen}
          onOpenChange={handleWorkspaceBoardOpenChange}
          onMenuOpenChange={setWorkspaceBoardMenuOpen}
        />
      ) : null}
      {showAgentDashboard ? (
        <AgentDashboardSidebarHost.WithFallback
          fallback={null}
          sidebarOpen={sidebarOpen}
          workspaceBoardOpen={workspaceBoardOpen}
          closeWorkspaceBoard={closeWorkspaceBoard}
          leftSidebarStyle={leftSidebarStyle}
          statusBarVisible={statusBarVisible}
        />
      ) : null}
    </>
  )
}
