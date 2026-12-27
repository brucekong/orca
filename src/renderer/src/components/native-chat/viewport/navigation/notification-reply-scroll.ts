import type { NativeChatTranscriptSlot } from '../../conversation/slots/native-chat-transcript-slots'

/** Breathing room above the latest reply's top edge when scrolled into view. */
export const NOTIFICATION_REPLY_TOP_INSET_PX = 14

/** Finds the latest drawn non-user message slot, falling back to the last drawn message slot. */
export function latestReplySlotIndex(slots: readonly NativeChatTranscriptSlot[]): number {
  for (let i = slots.length - 1; i >= 0; i -= 1) {
    const slot = slots[i]
    if (slot?.kind === 'message' && slot.drawsMessage && slot.message.role !== 'user') {
      return i
    }
  }
  for (let i = slots.length - 1; i >= 0; i -= 1) {
    const slot = slots[i]
    if (slot?.kind === 'message' && slot.drawsMessage) {
      return i
    }
  }
  return -1
}

export function isReplyStartClippedAbove(
  scrollerRect: { top: number },
  replyRect: { top: number },
  stickyTop = 0
): boolean {
  return replyRect.top < scrollerRect.top + stickyTop
}

export function isReplyFullyVisible(
  scrollerRect: { top: number; bottom: number },
  replyRect: { top: number; bottom: number },
  stickyTop = 0
): boolean {
  return replyRect.top >= scrollerRect.top + stickyTop && replyRect.bottom <= scrollerRect.bottom
}
