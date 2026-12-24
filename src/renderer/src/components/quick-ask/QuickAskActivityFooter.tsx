import { ArrowUpRight, Bell, CheckCircle2, ChevronDown, ChevronRight, Clock, AlertCircle } from 'lucide-react'
import { useState } from 'react'
import type {
  QuickAskNeedsYouSummary,
  QuickAskRecentDispatch
} from '../../../../shared/quick-ask/quick-ask-types'
import { cn } from '@/lib/class-names'

export function QuickAskActivityFooter({
  recentDispatch,
  needsYou,
  onOpenInOrca
}: {
  recentDispatch: QuickAskRecentDispatch | null
  needsYou: QuickAskNeedsYouSummary | null
  onOpenInOrca: (target?: { botId?: string; sessionId?: string }) => void
}): React.JSX.Element | null {
  const [expanded, setExpanded] = useState(false)
  const hasNeedsYou = Boolean(needsYou && needsYou.totalCount > 0)
  if (!recentDispatch && !hasNeedsYou) {
    return null
  }

  return (
    <div className="border-t border-border/60 bg-background/40 px-3 py-1.5 text-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {recentDispatch ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex min-w-0 items-center gap-1 text-left text-muted-foreground hover:text-foreground"
            >
              {expanded ? (
                <ChevronDown className="size-3 shrink-0" />
              ) : (
                <ChevronRight className="size-3 shrink-0" />
              )}
              {recentDispatch.status === 'running' ? (
                <Clock className="size-3 shrink-0 text-foreground" />
              ) : recentDispatch.status === 'error' ? (
                <AlertCircle className="size-3 shrink-0 text-destructive" />
              ) : (
                <CheckCircle2 className="size-3 shrink-0 text-foreground" />
              )}
              <span className="truncate font-medium text-foreground">
                {recentDispatch.botName}
              </span>
              <span className="truncate">
                {recentDispatch.status === 'running'
                  ? 'working…'
                  : (recentDispatch.replyPreview ?? recentDispatch.promptPreview)}
              </span>
            </button>
          ) : null}

          {hasNeedsYou && needsYou ? (
            <button
              type="button"
              onClick={() =>
                onOpenInOrca(
                  needsYou.bots[0] ? { botId: needsYou.bots[0].botId } : undefined
                )
              }
              className={cn(
                'inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-foreground transition-colors hover:bg-accent'
              )}
            >
              <Bell className="size-2.5" />
              <span>Needs you ({needsYou.totalCount})</span>
            </button>
          ) : null}
        </div>

        {recentDispatch ? (
          <button
            type="button"
            onClick={() =>
              onOpenInOrca({
                botId: recentDispatch.botId,
                sessionId: recentDispatch.sessionId
              })
            }
            className="inline-flex shrink-0 items-center gap-0.5 text-muted-foreground hover:text-foreground"
          >
            <span>Open</span>
            <ArrowUpRight className="size-3" />
          </button>
        ) : null}
      </div>

      {expanded && recentDispatch ? (
        <div className="mt-1.5 space-y-0.5 rounded-md border border-border/60 bg-card/60 px-2 py-1.5 text-2xs text-muted-foreground">
          <div className="truncate">
            <span className="font-medium text-foreground">Prompt: </span>
            {recentDispatch.promptPreview}
          </div>
          {recentDispatch.replyPreview ? (
            <div className="line-clamp-2">
              <span className="font-medium text-foreground">Reply: </span>
              {recentDispatch.replyPreview}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
