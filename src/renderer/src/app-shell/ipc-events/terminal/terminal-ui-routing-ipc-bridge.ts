import type { SplitTerminalPaneDetail } from '@/constants/terminal'
import type { RendererTerminalSplitRequest } from '../../../../../shared/workspace-layout/terminal-topology/renderer-terminal-split-request'
import { requestBackgroundTerminalWorktreeMount } from '@/store/terminals/mounting/background-terminal-worktree-mount'
import { notifyEqualizedTerminalSplit } from '@/components/terminal-pane/layout/split/TerminalSplitNotice'
import {
  dispatchTerminalPaneSplitRequest,
  queueTerminalPaneSplitRequest
} from '@/components/terminal-pane/layout/split/terminal-pane-split-request-routing'
import { hasRegisteredRuntimeTerminalTab } from '@/runtime/hosted-terminals/mounted-surfaces/mounted-terminal-tab-registry'
import { activateTabAndFocusPane } from '@/lib/workspace/tabs/activate-tab-and-focus-pane'
import { useAppStore } from '../../../store/index'
import type { AppState } from '../../../store/types'
import { CLOSE_WORKSPACE_BOARD_EVENT } from '@/components/sidebar/workspace-board/surface/useWorkspaceBoardPanel'
import { focusTerminalInitiatedTab } from '@/hooks/ipc-events/terminal/terminal-command-state'
import { applyRuntimePaneTitle } from './terminal-pane-title-ipc-bridge'
import { endSidebarListKeyboardNavigation } from '@/lib/text-input/focus/editable-focus-preservation'
import { revealWorkspaceSurface } from '@/lib/workspace/activation/workspace-surface-reveal'
import { syncSidebarSpaceToActiveTarget } from '@/components/sidebar/spaces/sidebar-spaces-store'
import { handleFocusEditorTab } from '@/hooks/ipc-events/terminal/editor-tab-focus-routing'

type TerminalOwnershipEvidence = {
  owners: Set<string>
  ambiguous: boolean
}

function collectTerminalOwnershipEvidence(
  tabsByWorktree: AppState['tabsByWorktree'],
  unifiedTabsByWorktree: AppState['unifiedTabsByWorktree'],
  tabId: string
): TerminalOwnershipEvidence {
  const owners = new Set<string>()
  let ambiguous = false

  for (const [worktreeId, tabs] of Object.entries(tabsByWorktree ?? {})) {
    let matches = 0
    for (const tab of tabs) {
      if (tab.id === tabId) {
        matches += 1
      }
    }
    if (matches > 0) {
      owners.add(worktreeId)
      ambiguous ||= matches > 1
    }
  }

  for (const [worktreeId, tabs] of Object.entries(unifiedTabsByWorktree ?? {})) {
    let matches = 0
    for (const tab of tabs) {
      if (tab.contentType === 'terminal' && (tab.entityId === tabId || tab.id === tabId)) {
        matches += 1
      }
    }
    if (matches > 0) {
      owners.add(worktreeId)
      ambiguous ||= matches > 1
    }
  }

  return { owners, ambiguous }
}

function resolveSplitTargetWorktreeId(request: RendererTerminalSplitRequest): string | null {
  const state = useAppStore.getState()
  const evidence = collectTerminalOwnershipEvidence(
    state.tabsByWorktree,
    state.unifiedTabsByWorktree,
    request.tabId
  )
  if (evidence.ambiguous) {
    return null
  }
  if (request.worktreeId) {
    if (evidence.owners.has(request.worktreeId)) {
      return request.worktreeId
    }
    // A tab seen under another owner makes the hint stale; do not cross-route it.
    if (evidence.owners.size > 0) {
      return null
    }
    // Keep explicit host hints through startup hydration so bounded replay can wake the right workspace.
    return request.worktreeId
  }
  return evidence.owners.size === 1 ? [...evidence.owners][0]! : null
}

export function routeRuntimeTerminalSplitRequest(request: RendererTerminalSplitRequest): void {
  const worktreeId = resolveSplitTargetWorktreeId(request)
  if (!worktreeId) {
    return
  }
  const detail: SplitTerminalPaneDetail = {
    tabId: request.tabId,
    worktreeId,
    paneRuntimeId: request.paneRuntimeId,
    direction: request.direction,
    command: request.command,
    ...(request.env ? { env: request.env } : {}),
    sourceLeafId: request.sourceLeafId,
    equalize: request.equalize,
    telemetrySource: request.telemetrySource,
    newLeafId: request.newLeafId,
    ...(request.activate === false ? { activate: false } : {})
  }
  if (hasRegisteredRuntimeTerminalTab(request.tabId, worktreeId)) {
    dispatchTerminalPaneSplitRequest(detail)
    return
  }
  queueTerminalPaneSplitRequest(detail)
  requestBackgroundTerminalWorktreeMount({ worktreeId, tabIds: [request.tabId] })
}

function dismissWorkspaceOverlays(): void {
  const { agentDashboardDrawerOpen, setAgentDashboardDrawerOpen } = useAppStore.getState()
  if (agentDashboardDrawerOpen) {
    setAgentDashboardDrawerOpen(false)
  }
  window.dispatchEvent(new CustomEvent(CLOSE_WORKSPACE_BOARD_EVENT))
}

export function registerTerminalUiRoutingIpcBridge(unsubs: (() => void)[]): void {
  unsubs.push(window.api.ui.onSplitTerminal(routeRuntimeTerminalSplitRequest))

  unsubs.push(
    window.api.ui.onRenameTerminal(({ tabId, title, recordInteraction }) => {
      useAppStore
        .getState()
        .setTabCustomTitle(tabId, title, recordInteraction === false ? { recordInteraction } : {})
    })
  )

  // Why: during an in-place renderer reload an older preload can linger; keep these listeners additive at that seam.
  if (window.api.ui.onTerminalSplitEqualized) {
    unsubs.push(window.api.ui.onTerminalSplitEqualized(notifyEqualizedTerminalSplit))
  }
  if (window.api.ui.onSetPaneTitle) {
    unsubs.push(window.api.ui.onSetPaneTitle(applyRuntimePaneTitle))
  }
  if (window.api.ui.onDismissWorkspaceOverlays) {
    unsubs.push(window.api.ui.onDismissWorkspaceOverlays(dismissWorkspaceOverlays))
  }

  unsubs.push(
    window.api.ui.onFocusTerminal(
      ({
        tabId,
        worktreeId,
        leafId,
        ackPaneKeyOnSuccess,
        flashFocusedPane,
        scrollToBottomIfOutputSinceLastView
      }) => {
        const store = useAppStore.getState()
        endSidebarListKeyboardNavigation()
        revealWorkspaceSurface(store, worktreeId)
        syncSidebarSpaceToActiveTarget()
        store.setActiveTab(tabId)
        if (ackPaneKeyOnSuccess || flashFocusedPane || scrollToBottomIfOutputSinceLastView) {
          activateTabAndFocusPane(tabId, leafId ?? null, {
            ...(ackPaneKeyOnSuccess ? { ackPaneKeyOnSuccess } : {}),
            ...(flashFocusedPane ? { flashFocusedPane: true } : {}),
            ...(scrollToBottomIfOutputSinceLastView
              ? { scrollToBottomIfOutputSinceLastView: true }
              : {})
          })
          return
        }
        focusTerminalInitiatedTab(tabId, leafId, worktreeId)
      }
    )
  )

  unsubs.push(window.api.ui.onFocusEditorTab(handleFocusEditorTab))
}
