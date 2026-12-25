import { useLayoutEffect, useRef } from 'react'
import {
  ArrowUp,
  Camera,
  Check,
  ChevronDown,
  Loader2,
  MessageSquarePlus,
  MessagesSquare
} from 'lucide-react'
import { BotAvatar } from '../bots/avatars/BotAvatar'
import { Button } from '../ui/button'
import { cn } from '@/lib/class-names'
import { QuickAskActivityFooter } from './QuickAskActivityFooter'
import { QuickAskBotPickerMenu, QuickAskInlineMenu } from './QuickAskMenus'
import { QuickAskAttachments } from './QuickAskAttachments'
import { isEmacsNextKey, isEmacsPrevKey } from './use-quick-ask-keyboard'
import { useQuickAskState } from './use-quick-ask-state'

const TEXTAREA_MAX_HEIGHT = 180
const WINDOW_OUTER_PADDING = 16

export function QuickAskRoot(): React.JSX.Element {
  const isMac = navigator.userAgent.includes('Mac')
  const cardRef = useRef<HTMLDivElement>(null)
  const state = useQuickAskState(isMac)

  useLayoutEffect(() => {
    if (!state.visible) {
      return
    }
    const el = state.textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, TEXTAREA_MAX_HEIGHT)}px`
    }
    const cardHeight = cardRef.current?.offsetHeight ?? 0
    if (cardHeight > 0) {
      void window.api.quickAsk?.resize(cardHeight + WINDOW_OUTER_PADDING)
    }
  }, [
    state.visible,
    state.text,
    state.images.length,
    state.pickerOpen,
    state.menuItemsCount,
    state.showClipboardHint,
    state.recentDispatch,
    state.needsYou,
    state.error,
    state.sentNotice,
    state.bots.length,
    state.textareaRef
  ])

  const selectedBot = state.bots.find((b) => b.id === state.selectedBotId) ?? state.bots[0] ?? null
  const canSend = Boolean(
    selectedBot && (state.text.trim().length > 0 || state.images.length > 0) && !state.sending
  )

  return (
    <div
      className="flex w-full items-start justify-center p-2 select-none"
      onKeyDown={state.handleRootKeyDown}
    >
      <div
        ref={cardRef}
        className="w-full overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-floating"
      >
        <div className="flex h-10 items-center justify-between border-b border-border/60 px-3">
          <div className="flex min-w-0 items-center gap-2">
            {selectedBot ? (
              <button
                type="button"
                onClick={() => state.setPickerOpen((open) => !open)}
                className={cn(
                  'inline-flex h-7 max-w-[230px] items-center gap-1.5 rounded-md px-1.5 text-xs font-medium transition-colors',
                  'hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                  state.pickerOpen && 'bg-accent'
                )}
              >
                <BotAvatar
                  bot={{ ...selectedBot, hostId: 'local' }}
                  interactive={false}
                  className="size-4 shrink-0 rounded-[4px] text-[9px]"
                />
                <span className="truncate">{selectedBot.name}</span>
                <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
              </button>
            ) : (
              <span className="text-xs text-muted-foreground">No bots configured</span>
            )}

            <button
              type="button"
              onClick={state.toggleDeliveryMode}
              title={`Toggle Home Chat vs New Chat (${isMac ? '⌘N' : 'Ctrl+N'})`}
              className={cn(
                'inline-flex h-6 items-center gap-1 rounded-md border border-border/70 px-2 text-2xs transition-colors',
                state.deliveryMode === 'new-chat'
                  ? 'bg-accent text-foreground'
                  : 'bg-transparent text-muted-foreground hover:bg-accent/60 hover:text-foreground'
              )}
            >
              {state.deliveryMode === 'new-chat' ? (
                <MessageSquarePlus className="size-3" />
              ) : (
                <MessagesSquare className="size-3" />
              )}
              <span>{state.deliveryMode === 'new-chat' ? 'New Chat' : 'Home Chat'}</span>
            </button>
          </div>
          <span className="text-2xs text-muted-foreground">@ bot · / cmd · Esc</span>
        </div>

        {state.pickerOpen ? (
          <QuickAskBotPickerMenu
            bots={state.bots}
            selectedBotId={selectedBot?.id ?? null}
            activeIndex={state.activePickerIndex}
            isMac={isMac}
            onHoverIndex={state.setActivePickerIndex}
            onSelectBot={state.selectBot}
          />
        ) : null}

        {state.inlineTrigger && state.menuItemsCount > 0 ? (
          <QuickAskInlineMenu
            trigger={state.inlineTrigger}
            slashItems={state.slashItems}
            mentionItems={state.mentionItems}
            activeIndex={state.activeMenuIndex}
            onHoverIndex={state.setActiveMenuIndex}
            onSelectSlash={state.applySlashTemplate}
            onSelectMention={state.applyMentionBot}
          />
        ) : null}

        <div className="px-3 py-2.5">
          <textarea
            ref={state.textareaRef}
            rows={1}
            value={state.text}
            onChange={(e) => {
              state.setText(e.target.value)
              state.setCursorPos(e.target.selectionStart ?? e.target.value.length)
              if (state.error) {
                state.setError(null)
              }
            }}
            onSelect={(e) => state.setCursorPos(e.currentTarget.selectionStart ?? 0)}
            onPaste={(e) => void state.handlePaste(e)}
            onKeyDown={(e) => {
              if (state.menuItemsCount > 0 && state.inlineTrigger) {
                if (isEmacsNextKey(e)) {
                  e.preventDefault()
                  e.stopPropagation()
                  state.setActiveMenuIndex((prev) => (prev + 1) % state.menuItemsCount)
                  return
                }
                if (isEmacsPrevKey(e)) {
                  e.preventDefault()
                  e.stopPropagation()
                  state.setActiveMenuIndex(
                    (prev) => (prev - 1 + state.menuItemsCount) % state.menuItemsCount
                  )
                  return
                }
                if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey) {
                  e.preventDefault()
                  e.stopPropagation()
                  if (
                    state.inlineTrigger.kind === 'slash' &&
                    state.slashItems[state.activeMenuIndex]
                  ) {
                    state.applySlashTemplate(state.slashItems[state.activeMenuIndex])
                  } else if (
                    state.inlineTrigger.kind === 'mention' &&
                    state.mentionItems[state.activeMenuIndex]
                  ) {
                    state.applyMentionBot(state.mentionItems[state.activeMenuIndex])
                  }
                  return
                }
              }
              if (
                !state.pickerOpen &&
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault()
                void state.handleSend()
              }
            }}
            placeholder={
              selectedBot
                ? `Ask ${selectedBot.name}… (/ for commands, @ to switch bot)`
                : 'Create a bot in Orca to use Quick Ask'
            }
            disabled={!selectedBot || state.sending}
            className="scrollbar-sleek w-full resize-none bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
          />
          <QuickAskAttachments
            clipboardHint={state.clipboardHint}
            showClipboardHint={state.showClipboardHint}
            images={state.images}
            onAttachClipboard={state.attachClipboardHint}
            onDismissClipboard={state.dismissClipboardHint}
            onRemoveImage={(id) =>
              state.setImages((prev) => prev.filter((item) => item.id !== id))
            }
          />
        </div>

        <div className="flex h-9 items-center justify-between border-t border-border/60 px-3">
          <div className="flex min-w-0 items-center gap-2 text-2xs">
            <button
              type="button"
              onClick={() => void state.handleCaptureScreenshot()}
              disabled={state.capturing || state.sending}
              title={`Region screenshot (${isMac ? '⌘⇧S' : 'Ctrl+Shift+S'})`}
              className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
            >
              {state.capturing ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Camera className="size-3" />
              )}
              <span>Screenshot</span>
            </button>
            {state.error ? (
              <span className="truncate text-destructive">{state.error}</span>
            ) : state.sentNotice ? (
              <span className="inline-flex items-center gap-1 text-foreground">
                <Check className="size-3" />
                {state.sentNotice}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xs text-muted-foreground">Shift+Enter newline</span>
            <Button
              type="button"
              size="xs"
              disabled={!canSend}
              onClick={() => void state.handleSend()}
              className="gap-1"
            >
              {state.sending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <ArrowUp className="size-3" />
              )}
              <span>Send</span>
            </Button>
          </div>
        </div>

        <QuickAskActivityFooter
          recentDispatch={state.recentDispatch}
          needsYou={state.needsYou}
          onOpenInOrca={(target) => void window.api.quickAsk?.openInOrca(target)}
        />
      </div>
    </div>
  )
}
