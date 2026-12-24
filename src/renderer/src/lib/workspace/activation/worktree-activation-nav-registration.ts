import { syncSidebarSpaceToActiveTarget } from '@/components/sidebar/spaces/sidebar-spaces-store'
import {
  setWorktreeNavActivator,
  setWorktreeNavViewActivator
} from '@/store/slices/ui/workspace-navigation-history'
import type { WorktreeNavHistoryViewEntry } from '@/store/slices/ui/workspace-navigation-history'

type ActivateFn = (worktreeId: string, opts: { navigationIntent: 'user-open' }) => unknown
type ViewActivateFn = (entry: WorktreeNavHistoryViewEntry) => void

export function registerWorktreeActivation(
  activate: ActivateFn,
  activateView: ViewActivateFn
): void {
  // Why: back/forward is the user reopening a workspace they chose, like a sidebar click.
  setWorktreeNavActivator((worktreeId) => {
    const result = activate(worktreeId, { navigationIntent: 'user-open' })
    if (result !== false) {
      syncSidebarSpaceToActiveTarget()
    }
    return result
  })
  setWorktreeNavViewActivator(activateView)
}
