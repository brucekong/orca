import { parseWorkspaceKey } from '../../../../../shared/workspace/identity/workspace-scope'
import { showBrowserOpenFailure } from '@/lib/browser/workspace/workspace-browser-open-failure-toast'
import { activateAndRevealWorkspace } from '@/lib/workspace/activation/worktree-activation'
import { syncSidebarSpaceToActiveTarget } from '@/components/sidebar/spaces/sidebar-spaces-store'
import { useAppStore } from '@/store'
import type { WorktreeEventRuntime } from './worktree-event-runtime'

type TabRevealController = {
  prepareFolderReveal: (request: { worktreeId: string; revealFolderPath?: string }) => {
    isCurrent: () => boolean
    reveal?: () => void
  }
  selectRevealedTabInWorktree: (worktreeId: string, tabId: string) => boolean
}

export function registerActivateWorktreeIpcBridge(
  unsubs: (() => void)[],
  worktreeRuntime: WorktreeEventRuntime,
  tabReveal: TabRevealController
): void {
  unsubs.push(
    window.api.ui.onActivateWorktree((request) => {
      const folder = tabReveal.prepareFolderReveal(request)
      if (request.portUrl) {
        void import('@/lib/workspace-ports/workspace-port-actions')
          .then(({ openRoutedWorkspacePort }) => openRoutedWorkspacePort(request))
          .catch(() => false)
          .then((opened) => opened || showBrowserOpenFailure(null))
        return
      }
      const { repoId, worktreeId, executionHostId, tabId, providesInitialSurface } = request
      if (tabId && useAppStore.getState().activeWorktreeId === worktreeId) {
        useAppStore.getState().setActiveView('terminal')
        if (tabReveal.selectRevealedTabInWorktree(worktreeId, tabId)) {
          syncSidebarSpaceToActiveTarget()
          return
        }
      }
      const reveal = (activated = true) => {
        if (activated) {
          folder.reveal?.()
        }
        if (tabId) {
          tabReveal.selectRevealedTabInWorktree(worktreeId, tabId)
        }
      }
      if (parseWorkspaceKey(worktreeId)?.type === 'folder' || !repoId) {
        const activated = activateAndRevealWorkspace(worktreeId, {
          ...(executionHostId ? { executionHostId } : {}),
          ...(providesInitialSurface ? { providesInitialSurface } : {}),
          fromOwnerRouting: true
        })
        reveal(Boolean(activated))
        if (activated) {
          syncSidebarSpaceToActiveTarget()
        }
        return
      }
      void worktreeRuntime
        .activateNotifiedWorktree(
          { ...request, type: 'activateWorktree', repoId },
          {
            isCurrent: folder.isCurrent,
            allowRuntimeEnvironment: Boolean(executionHostId?.startsWith('runtime:')),
            ...(executionHostId ? { executionHostId } : {}),
            fromOwnerRouting: true
          }
        )
        .then(() => {
          reveal()
          syncSidebarSpaceToActiveTarget()
        })
        .catch((error) => console.error('Failed to activate CLI-created worktree:', error))
    })
  )
}
