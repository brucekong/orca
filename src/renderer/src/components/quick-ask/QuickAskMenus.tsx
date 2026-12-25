import { useEffect, useRef } from 'react'
import { Check } from 'lucide-react'
import type { QuickAskBotItem } from '../../../../shared/quick-ask/quick-ask-types'
import { BotAvatar } from '../bots/avatars/BotAvatar'
import { cn } from '@/lib/class-names'
import { motionSafeScrollBehavior } from '@/hooks/theme/usePrefersReducedMotion'
import type { QuickAskInlineTrigger, QuickAskSlashTemplate } from './quick-ask-commands'

function formatBotShortcutIndex(index: number, isMac: boolean): string {
  return isMac ? `⌘${index + 1}` : `Ctrl+${index + 1}`
}

function useScrollActiveItemIntoView(activeIndex: number, itemCount: number) {
  const containerRef = useRef<HTMLDivElement>(null)
  const lastScrollAtRef = useRef(0)
  useEffect(() => {
    const container = containerRef.current
    if (!container || itemCount === 0) {
      return
    }
    const activeEl = container.querySelector<HTMLElement>('[data-active="true"]')
    if (!activeEl) {
      return
    }
    const now = performance.now()
    const isRapidRepeat = now - lastScrollAtRef.current < 75
    lastScrollAtRef.current = now
    activeEl.scrollIntoView({
      block: 'nearest',
      behavior: isRapidRepeat ? 'instant' : motionSafeScrollBehavior('smooth')
    })
  }, [activeIndex, itemCount])
  return containerRef
}

function usePointerHoverIndex(onHoverIndex: (index: number) => void) {
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  return (index: number, e: React.MouseEvent<HTMLElement>) => {
    const prev = lastPosRef.current
    if (prev && prev.x === e.clientX && prev.y === e.clientY) {
      return
    }
    lastPosRef.current = { x: e.clientX, y: e.clientY }
    onHoverIndex(index)
  }
}

export function QuickAskBotPickerMenu({
  bots,
  selectedBotId,
  activeIndex,
  isMac,
  onHoverIndex,
  onSelectBot
}: {
  bots: readonly QuickAskBotItem[]
  selectedBotId: string | null
  activeIndex: number
  isMac: boolean
  onHoverIndex: (index: number) => void
  onSelectBot: (botId: string) => void
}): React.JSX.Element | null {
  const containerRef = useScrollActiveItemIntoView(activeIndex, bots.length)
  const handleMouseMove = usePointerHoverIndex(onHoverIndex)
  if (bots.length === 0) {
    return null
  }
  return (
    <div
      ref={containerRef}
      className="scrollbar-sleek max-h-44 overflow-y-auto scroll-py-1.5 border-b border-border/60 bg-background/50 px-1 py-1.5"
    >
      {bots.map((bot, index) => {
        const isSelected = bot.id === selectedBotId
        const isActive = index === activeIndex
        return (
          <button
            key={bot.id}
            type="button"
            onClick={() => onSelectBot(bot.id)}
            onMouseMove={(e) => handleMouseMove(index, e)}
            data-current={isSelected ? 'true' : undefined}
            data-active={isActive ? 'true' : undefined}
            className={cn(
              'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors',
              'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
              isActive && 'bg-accent',
              isSelected && 'font-medium'
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <BotAvatar
                bot={{ ...bot, hostId: 'local' }}
                interactive={false}
                className="size-4 shrink-0 rounded-[4px] text-[9px]"
              />
              <span className="truncate">{bot.name}</span>
              <span className="text-2xs text-muted-foreground">{bot.agent}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {isSelected ? <Check className="size-3 text-foreground" /> : null}
              {index < 9 ? (
                <span className="font-mono text-2xs text-muted-foreground">
                  {formatBotShortcutIndex(index, isMac)}
                </span>
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function QuickAskInlineMenu({
  trigger,
  slashItems,
  mentionItems,
  activeIndex,
  onHoverIndex,
  onSelectSlash,
  onSelectMention
}: {
  trigger: QuickAskInlineTrigger
  slashItems: readonly QuickAskSlashTemplate[]
  mentionItems: readonly QuickAskBotItem[]
  activeIndex: number
  onHoverIndex: (index: number) => void
  onSelectSlash: (tpl: QuickAskSlashTemplate) => void
  onSelectMention: (bot: QuickAskBotItem) => void
}): React.JSX.Element {
  const itemCount = trigger.kind === 'slash' ? slashItems.length : mentionItems.length
  const containerRef = useScrollActiveItemIntoView(activeIndex, itemCount)
  const handleMouseMove = usePointerHoverIndex(onHoverIndex)

  return (
    <div
      ref={containerRef}
      className="scrollbar-sleek max-h-40 overflow-y-auto scroll-py-1.5 border-b border-border/60 bg-background/50 px-1 py-1.5"
    >
      {trigger.kind === 'slash'
        ? slashItems.map((tpl, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={tpl.id}
                type="button"
                data-active={isActive ? 'true' : undefined}
                onClick={() => onSelectSlash(tpl)}
                onMouseMove={(e) => handleMouseMove(idx, e)}
                className={cn(
                  'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                  isActive && 'bg-accent'
                )}
              >
                <span className="font-mono font-medium text-foreground">{tpl.command}</span>
                <span className="text-2xs text-muted-foreground">{tpl.label}</span>
              </button>
            )
          })
        : mentionItems.map((bot, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={bot.id}
                type="button"
                data-active={isActive ? 'true' : undefined}
                onClick={() => onSelectMention(bot)}
                onMouseMove={(e) => handleMouseMove(idx, e)}
                className={cn(
                  'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                  isActive && 'bg-accent'
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <BotAvatar
                    bot={{ ...bot, hostId: 'local' }}
                    interactive={false}
                    className="size-4 shrink-0 rounded-[4px] text-[9px]"
                  />
                  <span className="truncate font-medium">{bot.name}</span>
                </span>
                <span className="text-2xs text-muted-foreground">{bot.agent}</span>
              </button>
            )
          })}
    </div>
  )
}
