import { useEffect, useLayoutEffect } from 'react'
import {
  consumeNotificationLatestReplyStart,
  useNotificationReplyScrollTarget
} from '@/lib/agent-session/open/notification-reply-scroll-target'
import type { NativeChatTranscriptSlot } from '../../conversation/slots/native-chat-transcript-slots'
import {
  isReplyFullyVisible,
  isReplyStartClippedAbove,
  latestReplySlotIndex,
  NOTIFICATION_REPLY_TOP_INSET_PX
} from './notification-reply-scroll'
import type { NativeChatNavigationRequest } from './use-native-chat-navigation-request'
import { nativeChatTranscriptSlotRow } from './use-native-chat-rail-jump-landing'

const MAX_SETTLE_FRAMES = 10

/** Scrolls a notification-opened chat so the start of its latest reply is visible when it overflows the viewport. */
export function useNativeChatNotificationReplyJump({
  isVisible,
  session,
  slots,
  scrollRef,
  readerAtEnd,
  scrollToBottom,
  beginNavigation,
  request
}: {
  isVisible: boolean
  session: { sessionId: string | null; readPhase: string }
  slots: readonly NativeChatTranscriptSlot[]
  scrollRef: React.RefObject<HTMLDivElement | null>
  readerAtEnd: () => boolean
  scrollToBottom: () => void
  beginNavigation: () => void
  request: Pick<NativeChatNavigationRequest, 'cancelRailJump' | 'issue' | 'nextRequestId'>
}): void {
  const { sessionId, readPhase } = session
  const ready = readPhase === 'ready'
  const { cancelRailJump, issue, nextRequestId } = request
  const replyTarget = useNotificationReplyScrollTarget((state) =>
    isVisible && ready && state.target?.sessionId === sessionId ? state.target : null
  )

  useLayoutEffect(() => {
    if (replyTarget) {
      cancelRailJump()
    }
  }, [cancelRailJump, replyTarget])

  useEffect(() => {
    if (!replyTarget || slots.length === 0) {
      return
    }
    const targetIndex = latestReplySlotIndex(slots)
    const targetSlot = targetIndex === -1 ? undefined : slots[targetIndex]
    if (targetSlot?.kind !== 'message') {
      consumeNotificationLatestReplyStart(replyTarget)
      return
    }
    const messageId = targetSlot.message.id
    beginNavigation()

    const jumpToReplyStart = (): void => {
      consumeNotificationLatestReplyStart(replyTarget)
      issue({
        kind: 'rail',
        messageId,
        requestId: nextRequestId(),
        fromLink: true,
        offset: -NOTIFICATION_REPLY_TOP_INSET_PX
      })
    }

    const tryLand = (): boolean => {
      const scroller = scrollRef.current
      if (!scroller) {
        return false
      }
      const row = nativeChatTranscriptSlotRow(scroller, targetIndex)
      if (!row) {
        return false
      }
      const scrollerRect = scroller.getBoundingClientRect()
      const stickyTop = Number.parseFloat(scroller.style.scrollPaddingTop) || 0
      const rowRect = row.getBoundingClientRect()
      if (isReplyStartClippedAbove(scrollerRect, rowRect, stickyTop)) {
        jumpToReplyStart()
        return true
      }
      if (isReplyFullyVisible(scrollerRect, rowRect, stickyTop)) {
        consumeNotificationLatestReplyStart(replyTarget)
        return true
      }
      return false
    }

    if (!readerAtEnd()) {
      scrollToBottom()
    }
    if (tryLand()) {
      return
    }

    let frameId = 0
    let attempts = 0
    const tick = (): void => {
      if (useNotificationReplyScrollTarget.getState().target !== replyTarget) {
        return
      }
      if (tryLand()) {
        return
      }
      attempts += 1
      if (attempts < MAX_SETTLE_FRAMES) {
        frameId = requestAnimationFrame(tick)
        return
      }
      jumpToReplyStart()
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [
    beginNavigation,
    issue,
    nextRequestId,
    readerAtEnd,
    replyTarget,
    scrollRef,
    scrollToBottom,
    slots
  ])
}
