import React, { useState } from 'react'
import { ArrowUpRight, Check, CheckCheck, Send, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AgentTypeIcon } from '@/components/agent/icons/agent-type-icon'
import { AgentStateDot } from '@/components/agent/status/AgentStateDot'
import { BotAvatar } from '@/components/bots/avatars/BotAvatar'
import { commentOnBotItem } from '@/components/bots/items/list/use-bot-items'
import {
  activityThreadRowCopy,
  activityThreadStatusId,
  threadAgentStateLabel
} from '@/components/activity/threads/activity-thread-presentation'
import type { AgentPaneThread } from '@/components/activity/threads/activity-thread-types'
import { useTranslate } from '@/i18n/use-translate'
import { reviewAccessRequest, type HostAccessRequest } from '@/lib/bot-access-requests'
import { cn } from '@/lib/class-names'
import type { Bot } from '../../../../shared/bot-types'
import { formatBotItemNumber, type BotItem } from '../../../../shared/bots/items/bot-items'
import { createNonSecureContextUuid } from '../../../../shared/identifiers/non-secure-context-uuid'
import { markdownPlainText } from '../../../../shared/markdown/markdown-plain-text'
import { closeAgentMonitorOverlay } from './agent-monitor-overlay-state'

function formatRelativeAge(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (diffSec < 60) {
    return `${diffSec}s`
  }
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) {
    return `${diffMin}m`
  }
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) {
    return `${diffHour}h`
  }
  return `${Math.floor(diffHour / 24)}d`
}

export function BotNeedsYouCard({
  bot,
  item,
  onJumpToBot
}: {
  bot: Bot
  item: BotItem
  onJumpToBot: (bot: Bot, item: BotItem) => void
}): React.JSX.Element {
  const [replyText, setReplyText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedNote, setSubmittedNote] = useState<string | null>(null)

  const questionText =
    item.question?.text?.trim() ||
    item.question?.gist ||
    item.waitingAsk ||
    item.description?.trim()
  const decisions = item.question?.decisions ?? []

  const submitAnswer = async (text: string): Promise<void> => {
    const trimmed = text.trim()
    if (!trimmed || submitting) {
      return
    }
    setSubmitting(true)
    try {
      await commentOnBotItem(
        bot,
        item.uid,
        trimmed,
        [],
        createNonSecureContextUuid(),
        item.question?.eventId
      )
      setSubmittedNote(trimmed)
      setReplyText('')
      toast.success(`已回复 ${bot.name} ${formatBotItemNumber(item.number)}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : '提交回复失败'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <BotAvatar
            bot={bot}
            expressionOverride={submittedNote ? undefined : 'raise_hand'}
            className="size-5 shrink-0 rounded-full"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{bot.name}</span>
              <span>·</span>
              <span className="font-mono">{formatBotItemNumber(item.number)}</span>
              <span>·</span>
              <span>{formatRelativeAge(item.updatedAt)}</span>
            </div>
            <div className="truncate text-sm font-medium text-foreground">{item.title}</div>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 shrink-0 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={() => onJumpToBot(bot, item)}
        >
          <span>详情</span>
          <ArrowUpRight className="size-3.5" />
        </Button>
      </div>

      {questionText ? (
        <div className="mt-2 rounded-md border border-border/60 bg-muted/40 px-2.5 py-2 text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground/90">
          {markdownPlainText(questionText)}
        </div>
      ) : null}

      {submittedNote ? (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>已提交回复：{submittedNote}</span>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2">
          {decisions.map((decision, idx) => (
            <div key={`${decision.question}-${idx}`} className="space-y-1.5">
              {decisions.length > 1 || decision.question ? (
                <div className="text-xs font-medium text-foreground/85">{decision.question}</div>
              ) : null}
              {decision.replies.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {decision.replies.map((reply) => (
                    <Button
                      key={reply.label}
                      type="button"
                      size="sm"
                      variant={reply.recommended ? 'default' : 'outline'}
                      disabled={submitting}
                      className="h-7 px-2.5 text-xs"
                      title={reply.detail || reply.label}
                      onClick={() => void submitAnswer(reply.label)}
                    >
                      {reply.label}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>
          ))}

          <form
            className="flex items-center gap-1.5"
            onSubmit={(event) => {
              event.preventDefault()
              void submitAnswer(replyText)
            }}
          >
            <Input
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
              placeholder="输入自定义回复，按 Enter 提交…"
              disabled={submitting}
              className="h-7 flex-1 bg-background text-xs"
            />
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              disabled={submitting || replyText.trim().length === 0}
              className="h-7 gap-1 px-2.5 text-xs"
            >
              <Send className="size-3" />
              <span>发送</span>
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}

export function AccessRequestCard({
  request,
  bot
}: {
  request: HostAccessRequest
  bot: Bot | null
}): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        {bot ? (
          <BotAvatar
            bot={bot}
            expressionOverride="raise_hand"
            className="size-5 shrink-0 rounded-full"
          />
        ) : (
          <UserPlus className="size-4 shrink-0 text-muted-foreground" />
        )}
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-foreground">
            {request.requester.name || request.requester.handle} 请求访问{' '}
            {bot?.name ?? request.botId}
          </div>
          <div className="truncate text-[11px] text-muted-foreground">
            {request.source} · {request.workspaceName} · {formatRelativeAge(request.createdAt)}
          </div>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-7 shrink-0 text-xs"
        onClick={() => {
          closeAgentMonitorOverlay()
          reviewAccessRequest(request)
        }}
      >
        去审批
      </Button>
    </div>
  )
}

export function ThreadRow({
  thread,
  variant,
  onJump,
  onMarkRead
}: {
  thread: AgentPaneThread
  variant: 'needs-you' | 'error' | 'unread-done' | 'running'
  onJump: (thread: AgentPaneThread) => void
  onMarkRead?: (thread: AgentPaneThread) => void
}): React.JSX.Element {
  const t = useTranslate()
  const { taskTitle, statusLine, statusKind, workspaceLabel } = activityThreadRowCopy(thread, t)
  const preview = statusKind === 'message' ? markdownPlainText(statusLine) : statusLine
  const statusId = activityThreadStatusId(thread)
  const statusLabel = threadAgentStateLabel(thread, t)

  return (
    <div className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 transition-colors hover:bg-accent/50">
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <div className="mt-0.5 shrink-0">
          <AgentTypeIcon agentType={thread.agentType} size={15} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <AgentStateDot state={statusId} size="sm" unread={thread.unread} />
            <span className="truncate text-xs font-medium text-foreground">{taskTitle}</span>
            <span
              className={cn(
                'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium',
                variant === 'error'
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {statusLabel}
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
              {formatRelativeAge(thread.latestTimestamp)}
            </span>
          </div>
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {workspaceLabel}
            {preview ? ` · ${preview}` : ''}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {onMarkRead && thread.unread ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => onMarkRead(thread)}
            title="标为已读"
          >
            <CheckCheck className="size-3.5" />
          </Button>
        ) : null}
        <Button
          type="button"
          variant={variant === 'needs-you' ? 'default' : 'outline'}
          size="sm"
          className="h-7 gap-1 px-2.5 text-xs"
          onClick={() => onJump(thread)}
        >
          <span>{variant === 'needs-you' ? '去处理' : '跳转'}</span>
          <ArrowUpRight className="size-3" />
        </Button>
      </div>
    </div>
  )
}
