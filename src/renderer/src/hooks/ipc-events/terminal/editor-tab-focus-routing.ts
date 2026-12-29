import { useAppStore } from '../../../store/index'
import type { Tab } from '../../../../../shared/workspace-layout/tab-groups/tab-types'
import { resolveBrowserSessionTabTarget } from '@/app-shell/ipc-events/browser/browser-session-tab-target'
import { resolveWindowTabIdForHostTab } from '@/app-shell/ipc-events/session-tabs/host-session-tab-target'
import { revealWorkspaceSurface } from '@/lib/workspace/activation/workspace-surface-reveal'
import { isBotPage } from '@/lib/bots/workspaces/bot-workspace'
import { isBotGroupMemberSession } from '../../../../../shared/bots/groups/bot-group'
import { LOCAL_EXECUTION_HOST_ID } from '../../../../../shared/execution-host/execution-host'
import { writeNativeChatViewMemory } from '@/components/native-chat/pane/ownership/native-chat-view-memory'
import { roomTab, roomTabIsElsewhere } from '@/lib/bot-group-catalog'
import { readBotGroupsOnHost } from '@/lib/bot-group-catalog-snapshot'
import { botGroupRoomOfRow } from '@/lib/bot-group-room-history'
import { selectFrontTab } from '@/store/slices/tabs/active-tab-selection'
import { selectStartPageShown } from '@/store/slices/ui/start-page-state'
import { chatPaneKeySessionId } from '../../../../../shared/agent-session/view/chat-pane-address'
import {
  findTabByChatPaneKey,
  findTabByIdOrChatAlias,
  structuredAgentSessionIdOfTab
} from '../../../../../shared/agent-session/view/structured-agent-session-tab'
import { isStructuredAgentSessionHostTabId } from '../../../../../shared/agent-session/view/structured-agent-session-host-tab-id'
import { LOCAL_STRUCTURED_SESSION_OWNER } from '@/runtime/native-chat/local-sessions/local-structured-session-owner'
import { syncSidebarSpaceToActiveTarget } from '@/components/sidebar/spaces/sidebar-spaces-store'
import {
  recordWebSessionFocusIntent,
  resolveWebSessionVisibleTabId
} from '@/runtime/web-session-tabs-sync/navigation/web-session-focus-intent'
import {
  consumeNotificationLatestReplyStart,
  requestNotificationLatestReplyStart
} from '@/lib/agent-session/open/notification-reply-scroll-target'

/** A launched chat's listing can trail its focus request; follow it then, unless the user picked a tab meanwhile. */
function focusChatWhenListed(worktreeId: string, hostTabId: string): void {
  // A just-created worktree is not known yet; its own activation reveals it.
  if (useAppStore.getState().getKnownWorktreeById(worktreeId)) {
    revealWorkspaceSurface(useAppStore.getState(), worktreeId)
    syncSidebarSpaceToActiveTarget()
  }
  // Read after the reveal, which can change the workspace's visible tab.
  const store = useAppStore.getState()
  const populated = (store.unifiedTabsByWorktree[worktreeId] ?? []).length > 0
  recordWebSessionFocusIntent(
    { environmentId: LOCAL_STRUCTURED_SESSION_OWNER },
    worktreeId,
    hostTabId,
    undefined,
    // An empty workspace is still provisioning; its Setup and first terminal tabs must not cancel this.
    populated ? resolveWebSessionVisibleTabId(store, worktreeId) : undefined
  )
}

/** The host's chat becomes its workspace's tab, now or once listed, while the window stays where it is. */
function selectChatInPlace(worktreeId: string, hostTabId: string, tab: Tab | undefined): void {
  const store = useAppStore.getState()
  if (!tab) {
    const populated = (store.unifiedTabsByWorktree[worktreeId] ?? []).length > 0
    recordWebSessionFocusIntent(
      { environmentId: LOCAL_STRUCTURED_SESSION_OWNER },
      worktreeId,
      hostTabId,
      undefined,
      // A new workspace's Setup tab may be drawn before its chat; only a pick in a drawn one cancels this.
      populated ? resolveWebSessionVisibleTabId(store, worktreeId) : undefined
    )
    return
  }
  store.focusGroup(worktreeId, tab.groupId)
  // The host's pick, not a user visit: recent-tab order stays the user's.
  store.activateTab(tab.id, { worktreeId, recordFocus: false })
  store.setActiveTabType('agent-session', worktreeId)
}

/** Asks the member's room for its newest posts, if that room is now in front in this window. */
function showLatestInFrontRoom(session: Parameters<typeof botGroupRoomOfRow>[1]): void {
  const room = botGroupRoomOfRow(readBotGroupsOnHost(LOCAL_EXECUTION_HOST_ID) ?? [], session)
  const state = useAppStore.getState()
  const tab = room && roomTab(state, room.group, room.roomId)
  if (tab && tab === selectFrontTab(state) && !roomTabIsElsewhere(room.group, tab.id)) {
    const viewTab = { tabId: tab.id, worktreeId: tab.worktreeId }
    writeNativeChatViewMemory(viewTab, 'bot-group-show-latest', {})
  }
}

export function handleFocusEditorTab({
  tabId,
  worktreeId,
  paneKey,
  userInitiated,
  inPlace,
  scrollToLatestReplyStart,
  roomMemberSessionId
}: {
  tabId: string
  worktreeId: string
  paneKey?: string
  userInitiated?: boolean
  inPlace?: boolean
  scrollToLatestReplyStart?: boolean
  roomMemberSessionId?: string
}): void {
  const localTabId = resolveWindowTabIdForHostTab(worktreeId, tabId)
  const store = useAppStore.getState()
  const tab = paneKey
    ? findTabByChatPaneKey(store.unifiedTabsByWorktree[worktreeId], paneKey)
    : findTabByIdOrChatAlias(store.unifiedTabsByWorktree[worktreeId], localTabId)
  if (inPlace && isStructuredAgentSessionHostTabId(tabId)) {
    selectChatInPlace(worktreeId, tabId, tab)
    return
  }
  const wantsLatestReplyStart = Boolean(userInitiated && (scrollToLatestReplyStart || paneKey))
  const targetSessionId =
    (paneKey ? chatPaneKeySessionId(paneKey) : null) ?? structuredAgentSessionIdOfTab(tabId)
  const browserTarget = resolveBrowserSessionTabTarget(store, worktreeId, localTabId)
  // Courtesy completion reveals must not undo user navigation; explicit notification clicks may reveal before async activation updates the active ID.
  if (
    !userInitiated &&
    tab?.contentType === 'agent-session' &&
    (store.activeWorktreeId !== worktreeId || selectStartPageShown(store))
  ) {
    return
  }
  const chatSessionId =
    roomMemberSessionId ?? (userInitiated && !tab ? structuredAgentSessionIdOfTab(tabId) : null)
  if (chatSessionId && (isBotGroupMemberSession(chatSessionId) || isBotPage(worktreeId))) {
    // A bot's thread or run chat, or a bot group member (whose group's folder is no bot's home),
    // has no tab here; it opens the way Session History opens one.
    const replyTarget =
      wantsLatestReplyStart && !isBotGroupMemberSession(chatSessionId)
        ? requestNotificationLatestReplyStart(chatSessionId)
        : null
    void import('@/lib/agent-session/open/activate-ai-vault-structured-session')
      .then(async ({ activateAiVaultStructuredSession }) => {
        const session = {
          structuredSession: { sessionId: chatSessionId, workspaceId: worktreeId }
        }
        const opened = await activateAiVaultStructuredSession(session)
        if (opened) {
          syncSidebarSpaceToActiveTarget()
          // Only a notification click names the pane.
          if (paneKey) {
            showLatestInFrontRoom(session)
          }
        } else if (replyTarget) {
          consumeNotificationLatestReplyStart(replyTarget)
        }
      })
      .catch(() => {
        if (replyTarget) {
          consumeNotificationLatestReplyStart(replyTarget)
        }
      })
    return
  }
  if (!tab) {
    if (userInitiated && isStructuredAgentSessionHostTabId(tabId)) {
      if (wantsLatestReplyStart && targetSessionId) {
        requestNotificationLatestReplyStart(targetSessionId)
      }
      focusChatWhenListed(worktreeId, tabId)
      return
    }
    if (browserTarget) {
      // Why: older/mobile fallback snapshots identify browser tabs by workspace id when no unified tab wrapper exists.
      revealWorkspaceSurface(store, worktreeId)
      if (userInitiated) {
        syncSidebarSpaceToActiveTarget()
      }
      store.setActiveBrowserTab(browserTarget.workspaceId)
      store.setActiveTabType('browser', worktreeId)
    }
    return
  }
  revealWorkspaceSurface(store, worktreeId)
  if (userInitiated) {
    syncSidebarSpaceToActiveTarget()
  }
  store.focusGroup(worktreeId, tab.groupId)
  store.activateTab(tab.id)
  if (tab.contentType === 'agent-session') {
    if (wantsLatestReplyStart && targetSessionId) {
      requestNotificationLatestReplyStart(targetSessionId)
    }
    store.setActiveTabType('agent-session', worktreeId)
  } else if (browserTarget) {
    // Why: browser tabs need their own active-page state, not the editor file activation path.
    store.setActiveBrowserTab(browserTarget.workspaceId)
    store.setActiveTabType('browser', worktreeId)
  } else {
    if (wantsLatestReplyStart && tab.contentType === 'room') {
      writeNativeChatViewMemory(
        { tabId: tab.id, worktreeId: tab.worktreeId },
        'bot-group-show-latest',
        {}
      )
    }
    store.setActiveFile(tab.entityId)
    store.setActiveTabType('editor', worktreeId)
  }
}
