import React from 'react'
import { Inbox } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { withShortcutHint } from '@/lib/keyboard/with-shortcut-hint'
import { useShortcutLabel } from '@/lib/keyboard/useShortcutLabel'
import { cn } from '@/lib/class-names'
import {
  toggleAgentMonitorOverlay,
  useAgentMonitorOverlayOpen
} from './agent-monitor-overlay-state'
import { useGlobalAgentMonitorCounts } from './use-global-agent-monitor'

export function GlobalAgentStatusCapsule(): React.JSX.Element {
  const { needsYouCount, runningCount, errorCount, unreadDoneCount } = useGlobalAgentMonitorCounts()
  const open = useAgentMonitorOverlayOpen()
  const shortcut = useShortcutLabel('agentMonitor.toggle')
  const alertCount = errorCount + unreadDoneCount

  const summaryParts: string[] = []
  if (needsYouCount > 0) {
    summaryParts.push(`${needsYouCount} 待审批`)
  }
  if (runningCount > 0) {
    summaryParts.push(`${runningCount} 运行中`)
  }
  if (errorCount > 0) {
    summaryParts.push(`${errorCount} 异常`)
  }
  if (unreadDoneCount > 0) {
    summaryParts.push(`${unreadDoneCount} 未读完成`)
  }
  const tooltipTitle =
    summaryParts.length > 0
      ? `全局 Agent 状态（${summaryParts.join(' · ')}）`
      : '全局 Agent 状态总览'

  const dotClass =
    needsYouCount > 0
      ? 'bg-amber-500'
      : errorCount > 0
        ? 'bg-destructive'
        : runningCount > 0
          ? 'bg-emerald-500'
          : alertCount > 0
            ? 'bg-sky-500'
            : null

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            toggleAgentMonitorOverlay()
          }}
          aria-expanded={open}
          aria-label={tooltipTitle}
          data-testid="global-agent-status-capsule"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          className={cn(
            'titlebar-no-drag pointer-events-auto relative z-30 mr-1.5 inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-background/80 px-2 text-[11px] font-medium text-foreground shadow-2xs transition-colors select-none hover:bg-accent hover:text-accent-foreground',
            open && 'bg-accent text-accent-foreground'
          )}
        >
          {dotClass ? (
            <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', dotClass)} />
          ) : (
            <Inbox className="size-3 shrink-0 text-muted-foreground" />
          )}

          {needsYouCount > 0 ? <span className="tabular-nums">{needsYouCount} 待审批</span> : null}

          {needsYouCount > 0 && (runningCount > 0 || alertCount > 0) ? (
            <span aria-hidden className="text-muted-foreground/50">
              ·
            </span>
          ) : null}

          {runningCount > 0 ? (
            <span className="tabular-nums text-muted-foreground">{runningCount} 运行</span>
          ) : null}

          {runningCount > 0 && alertCount > 0 ? (
            <span aria-hidden className="text-muted-foreground/50">
              ·
            </span>
          ) : null}

          {alertCount > 0 ? (
            <span
              className={cn(
                'tabular-nums',
                errorCount > 0 ? 'text-destructive' : 'text-muted-foreground'
              )}
            >
              {alertCount}
            </span>
          ) : null}

          {needsYouCount === 0 && runningCount === 0 && alertCount === 0 ? (
            <span className="tabular-nums text-muted-foreground">0</span>
          ) : null}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6}>
        {withShortcutHint(tooltipTitle, shortcut)}
      </TooltipContent>
    </Tooltip>
  )
}
