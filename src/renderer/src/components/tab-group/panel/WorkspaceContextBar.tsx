import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Copy, Folder, GitBranch, LocateFixed } from 'lucide-react'
import { BotAvatar } from '@/components/bots/avatars/BotAvatar'
import { useBotForWorkspace } from '@/components/bots/workspaces/bot-workspace'
import { RepoMark } from '@/components/repo/RepoMark'
import { branchDisplayName } from '@/components/sidebar/workspace-card/identity/worktree-branch-display'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import { appStoreActions } from '@/store/actions'
import { findRepoForHost } from '@/store/repos/repo-host-identity'
import { useAppStoreEntry, useAppStoreFieldsWhen } from '@/store/use-app-store-keys'
import { useWorktreeById } from '@/store/workspaces/selection/use-selected-worktree'
import { stripLeadingAgentTitleDecoration } from '../../../../../shared/agent-status/title/agent-title-decoration'

export function WorkspaceContextBar({
  worktreeId,
  groupId
}: {
  worktreeId: string
  groupId: string
}): React.JSX.Element | null {
  const t = useTranslate()
  const bot = useBotForWorkspace(worktreeId)
  const worktree = useWorktreeById(bot ? null : worktreeId)
  const repo = useAppStoreFieldsWhen(
    Boolean(!bot && worktree?.repoId),
    ['repos', 'settings'],
    (state) =>
      worktree?.repoId
        ? findRepoForHost(state.repos, worktree.repoId, {
            hostId: worktree.hostId,
            settings: state.settings
          })
        : null,
    null
  )

  const groups = useAppStoreEntry('groupsByWorktree', bot ? worktreeId : null)
  const unifiedTabs = useAppStoreEntry('unifiedTabsByWorktree', bot ? worktreeId : null)
  const activeTabId = groups?.find((candidate) => candidate.id === groupId)?.activeTabId ?? null
  const activeTab = activeTabId
    ? unifiedTabs?.find(
        (candidate) => candidate.groupId === groupId && candidate.id === activeTabId
      )
    : undefined
  const rawActiveTitle = activeTab?.customLabel ?? activeTab?.label ?? null
  const activeChatTitle = rawActiveTitle
    ? stripLeadingAgentTitleDecoration(rawActiveTitle).trim()
    : null

  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleLocateInSidebar = useCallback(() => {
    if (!useAppStore.getState().sidebarOpen) {
      appStoreActions.setSidebarOpen(true)
    }
    appStoreActions.revealWorktreeInSidebar(worktreeId, {
      behavior: 'smooth',
      highlight: true
    })
  }, [worktreeId])

  const branchName = !bot && worktree?.branch ? branchDisplayName(worktree.branch) : null

  const handleCopyBranch = useCallback(() => {
    if (!branchName) {
      return
    }
    void navigator.clipboard.writeText(branchName).then(() => {
      setCopied(true)
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 1500)
    })
  }, [branchName])

  if (!bot && !worktree) {
    return null
  }

  const projectLabel = repo?.displayName ?? worktree?.displayName ?? ''
  const showBotSecondary = Boolean(bot && activeChatTitle && activeChatTitle !== bot.name)

  return (
    <div
      data-testid="workspace-context-bar"
      className="flex h-8 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background/95 px-3 select-none"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {bot ? (
          <>
            <BotAvatar
              bot={bot}
              interactive={false}
              className="size-5 shrink-0 rounded-[5px] text-[10px]"
            />
            <span className="min-w-0 truncate text-xs font-medium text-foreground">{bot.name}</span>
            {showBotSecondary ? (
              <>
                <span aria-hidden="true" className="shrink-0 text-xs text-muted-foreground/50">
                  ·
                </span>
                <span className="min-w-0 truncate text-xs text-muted-foreground">
                  {activeChatTitle}
                </span>
              </>
            ) : null}
          </>
        ) : repo ? (
          <>
            <RepoMark repo={repo} size="sm" />
            <span className="min-w-0 truncate text-xs font-medium text-foreground">
              {repo.displayName}
            </span>
            {branchName ? (
              <span
                title={branchName}
                className="inline-flex max-w-[260px] shrink-0 items-center gap-1 rounded-md border border-border/70 bg-muted/50 px-1.5 py-0.5 text-[11px] font-normal text-muted-foreground"
              >
                <GitBranch className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{branchName}</span>
              </span>
            ) : null}
          </>
        ) : (
          <>
            <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-muted/60 text-muted-foreground">
              <Folder className="size-3" aria-hidden="true" />
            </span>
            <span className="min-w-0 truncate text-xs font-medium text-foreground">
              {projectLabel}
            </span>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {branchName ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={handleCopyBranch}
                aria-label={
                  copied
                    ? t('tabGroup.contextBar.branchCopied', 'Copied branch name')
                    : t('tabGroup.contextBar.copyBranch', 'Copy branch name')
                }
                data-testid="workspace-context-bar-copy-branch"
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {copied ? (
                  <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6} className="pointer-events-none">
              {copied
                ? t('tabGroup.contextBar.branchCopied', 'Copied branch name')
                : t('tabGroup.contextBar.copyBranch', 'Copy branch name')}
            </TooltipContent>
          </Tooltip>
        ) : null}

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={handleLocateInSidebar}
              aria-label={t('tabGroup.contextBar.locateInSidebar', 'Locate in sidebar')}
              data-testid="workspace-context-bar-locate"
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <LocateFixed className="size-3.5" aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6} className="pointer-events-none">
            {t('tabGroup.contextBar.locateInSidebar', 'Locate in sidebar')}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}
