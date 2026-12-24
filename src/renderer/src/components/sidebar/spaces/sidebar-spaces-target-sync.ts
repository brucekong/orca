import { useAppStore } from '@/store'
import { selectActiveBotGroupRoomId } from '@/lib/bot-group-catalog'
import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import {
  captureCurrentActiveTarget,
  consumeRestoredSpaceTargetSyncSuppression,
  syncSidebarSpaceToActiveTarget
} from './sidebar-spaces-store'

function activeTargetSignatureOf(state: ReturnType<typeof useAppStore.getState>): string {
  return `${state.activeWorktreeId ?? ''}|${state.activeWorkspaceKey ?? ''}|${state.activeWorkspaceExecutionHostId ?? ''}`
}

/** Syncs the active Space whenever the active Bot, Group, or Worktree changes, even while the sidebar is collapsed. */
export function installSidebarSpacesTargetSync(unsubs: (() => void)[]): void {
  if (!isMainWindow()) {
    return
  }
  const initial = useAppStore.getState()
  let prevTargetSignature = activeTargetSignatureOf(initial)
  let prevRoomId = selectActiveBotGroupRoomId(initial)

  unsubs.push(
    useAppStore.subscribe((state) => {
      const nextTargetSignature = activeTargetSignatureOf(state)
      const nextRoomId = selectActiveBotGroupRoomId(state)
      if (nextTargetSignature === prevTargetSignature && nextRoomId === prevRoomId) {
        return
      }
      prevTargetSignature = nextTargetSignature
      prevRoomId = nextRoomId
      if (!consumeRestoredSpaceTargetSyncSuppression(captureCurrentActiveTarget())) {
        syncSidebarSpaceToActiveTarget()
      }
    })
  )
}
