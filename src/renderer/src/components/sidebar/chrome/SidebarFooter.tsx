import React from 'react'
import { LazySetupScriptPromptCard } from '../setup-script-prompts/LazySetupScriptPromptCard'
import { SidebarUpdatePillGate } from '../updates/SidebarUpdatePillGate'
import { SidebarSpacesBar } from '../spaces/SidebarSpacesBar'
import SidebarToolbar from './SidebarToolbar'

export function SidebarFooter({
  workspaceBoardAvailable,
  workspaceBoardOpen,
  workspaceBoardDragPreviewOpen,
  onWorkspaceBoardToggle
}: {
  workspaceBoardAvailable: boolean
  workspaceBoardOpen: boolean
  workspaceBoardDragPreviewOpen: boolean
  onWorkspaceBoardToggle: () => void
}): React.JSX.Element {
  return (
    <div className="relative mt-auto shrink-0">
      <LazySetupScriptPromptCard />
      <SidebarUpdatePillGate />
      <SidebarSpacesBar />
      <SidebarToolbar
        workspaceBoardAvailable={workspaceBoardAvailable}
        workspaceBoardOpen={workspaceBoardOpen}
        workspaceBoardDragPreviewOpen={workspaceBoardDragPreviewOpen}
        onWorkspaceBoardToggle={onWorkspaceBoardToggle}
        projectScoped={false}
      />
    </div>
  )
}
