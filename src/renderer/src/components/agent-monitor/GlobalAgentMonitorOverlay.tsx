import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import { Activity, AlertCircle, Bell, Bot as BotIcon, Inbox, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { openBotHomePanelFromSidebar } from '@/components/bots/sidebar/rows/BotRow'
import { openBotItem } from '@/components/bots/items/opening/bot-item-open'
import { ActivityInboxBotItemsReader } from '@/components/activity/inbox/ActivityInboxBotRows'
import { createActivityThreadActions } from '@/components/activity/thread-list/activity-thread-actions'
import type { AgentPaneThread } from '@/components/activity/threads/activity-thread-types'
import { botRefKey } from '@/lib/bot-hosts'
import { useShortcutLabel } from '@/lib/keyboard/useShortcutLabel'
import { isWorkspaceOwnedByThisWindow } from '@/lib/workspace/ownership/window-ownership-client'
import { useAppStore } from '@/store'
import type { Bot } from '../../../../shared/bot-types'
import type { BotItem } from '../../../../shared/bots/items/bot-items'
import { folderWorkspaceKey } from '../../../../shared/workspace/identity/workspace-scope'
import { closeAgentMonitorOverlay, useAgentMonitorOverlayOpen } from './agent-monitor-overlay-state'
import { AccessRequestCard, BotNeedsYouCard, ThreadRow } from './GlobalAgentMonitorCards'
import { useGlobalAgentMonitorData } from './use-global-agent-monitor'

function AgentMonitorOverlayBody(): React.JSX.Element {
  const {
    bots,
    botSources,
    accessRequests,
    botItems,
    onItems,
    needsYouThreads,
    errorThreads,
    unreadDoneThreads,
    runningThreads,
    acknowledgeAgents
  } = useGlobalAgentMonitorData()
  const shortcut = useShortcutLabel('agentMonitor.toggle')
  const panelRef = useRef<HTMLDivElement | null>(null)

  const threadActions = useMemo(
    () =>
      createActivityThreadActions({
        getMarkAllReadThreads: () => [...errorThreads, ...unreadDoneThreads],
        acknowledgeAgents,
        unacknowledgeAgents: useAppStore.getState().unacknowledgeAgents
      }),
    [acknowledgeAgents, errorThreads, unreadDoneThreads]
  )

  const handleJumpThread = useCallback(
    (thread: AgentPaneThread) => {
      threadActions.markThreadRead(thread)
      closeAgentMonitorOverlay()
      threadActions.selectThread(thread)
    },
    [threadActions]
  )

  const handleJumpBotItem = useCallback((bot: Bot, item: BotItem) => {
    closeAgentMonitorOverlay()
    if (!isWorkspaceOwnedByThisWindow(folderWorkspaceKey(bot.folderWorkspaceId), bot.hostId)) {
      openBotItem(bot, item.uid)
      return
    }
    openBotHomePanelFromSidebar(bot, () => openBotItem(bot, item.uid))
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeAgentMonitorOverlay()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])

  const needsYouTotal = botItems.length + accessRequests.length + needsYouThreads.length
  const alertsTotal = errorThreads.length + unreadDoneThreads.length
  const runningTotal = runningThreads.length
  const isEmpty = needsYouTotal === 0 && alertsTotal === 0 && runningTotal === 0

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局 Agent 感知与快速审批"
      style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      className="titlebar-no-drag fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[8vh] backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
          closeAgentMonitorOverlay()
        }
      }}
    >
      {/* Keep BotItem readers mounted while open so Needs you items stay live */}
      <div className="hidden" aria-hidden>
        {botSources.map(({ bot }) => (
          <ActivityInboxBotItemsReader
            key={botRefKey(bot)}
            bot={bot}
            onItems={onItems}
            offerRetry={false}
          />
        ))}
      </div>

      <div
        ref={panelRef}
        className="flex max-h-[78vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-7 items-center justify-center rounded-md border border-border bg-muted/60 text-muted-foreground">
              <Inbox className="size-3.5" />
            </div>
            <div>
              <div className="text-sm font-medium text-foreground">全局 Agent 感知与快速审批</div>
              <div className="flex items-center gap-2 text-[11px] tabular-nums text-muted-foreground">
                <span>{needsYouTotal} 待审批</span>
                <span>·</span>
                <span>{alertsTotal} 异常/未读</span>
                <span>·</span>
                <span>{runningTotal} 运行中</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {shortcut ? (
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {shortcut}
              </kbd>
            ) : null}
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              Esc
            </kbd>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground hover:text-foreground"
              aria-label="关闭"
              onClick={closeAgentMonitorOverlay}
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <BotIcon className="mb-2 size-8 text-muted-foreground/50" />
              <div className="text-sm font-medium text-foreground">当前一切顺利</div>
              <div className="mt-1 text-xs text-muted-foreground">
                没有待审批的 Bot/Agent 任务，也没有异常或运行中的后台会话。
              </div>
            </div>
          ) : null}

          {needsYouTotal > 0 ? (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Bell className="size-3.5 text-amber-500" />
                <span>待我审批 / 决策 ({needsYouTotal})</span>
              </div>
              <div className="space-y-2">
                {botItems.map((entry) => (
                  <BotNeedsYouCard
                    key={entry.key}
                    bot={entry.bot}
                    item={entry.item}
                    onJumpToBot={handleJumpBotItem}
                  />
                ))}
                {accessRequests.map((req) => (
                  <AccessRequestCard
                    key={`${req.hostId}:${req.requestId}`}
                    request={req}
                    bot={bots.find((b) => b.id === req.botId && b.hostId === req.hostId) ?? null}
                  />
                ))}
                {needsYouThreads.map((thread) => (
                  <ThreadRow
                    key={thread.paneKey}
                    thread={thread}
                    variant="needs-you"
                    onJump={handleJumpThread}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {alertsTotal > 0 ? (
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <AlertCircle className="size-3.5 text-muted-foreground" />
                  <span>异常 / 报错与未读完成 ({alertsTotal})</span>
                </div>
                {unreadDoneThreads.length + errorThreads.length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                    onClick={threadActions.markAllThreadsRead}
                  >
                    全部标为已读
                  </Button>
                ) : null}
              </div>
              <div className="space-y-1.5">
                {errorThreads.map((thread) => (
                  <ThreadRow
                    key={thread.paneKey}
                    thread={thread}
                    variant="error"
                    onJump={handleJumpThread}
                    onMarkRead={threadActions.markThreadRead}
                  />
                ))}
                {unreadDoneThreads.map((thread) => (
                  <ThreadRow
                    key={thread.paneKey}
                    thread={thread}
                    variant="unread-done"
                    onJump={handleJumpThread}
                    onMarkRead={threadActions.markThreadRead}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {runningTotal > 0 ? (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Activity className="size-3.5 text-emerald-500" />
                <span>正在运行中 ({runningTotal})</span>
              </div>
              <div className="space-y-1.5">
                {runningThreads.map((thread) => (
                  <ThreadRow
                    key={thread.paneKey}
                    thread={thread}
                    variant="running"
                    onJump={handleJumpThread}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function GlobalAgentMonitorOverlay(): React.JSX.Element | null {
  const open = useAgentMonitorOverlayOpen()
  if (!open) {
    return null
  }
  return <AgentMonitorOverlayBody />
}
