import { describe, expect, it } from 'vitest'
import type { NativeChatTranscriptSlot } from '../../conversation/slots/native-chat-transcript-slots'
import {
  consumeNotificationLatestReplyStart,
  requestNotificationLatestReplyStart,
  useNotificationReplyScrollTarget
} from '@/lib/agent-session/open/notification-reply-scroll-target'
import {
  isReplyFullyVisible,
  isReplyStartClippedAbove,
  latestReplySlotIndex
} from './notification-reply-scroll'

function messageSlot(
  id: string,
  role: 'user' | 'assistant' | 'tool' | 'reasoning' | 'system',
  drawsMessage = true
): NativeChatTranscriptSlot {
  return {
    kind: 'message',
    message: { id, role, blocks: [], timestamp: null, source: 'transcript' },
    turnKey: undefined,
    activeTurnIsWorking: false,
    trailingRun: false,
    receipt: undefined,
    status: undefined,
    folded: false,
    drawsMessage,
    hasFoldedContent: false,
    estimatedHeight: 100
  } as unknown as NativeChatTranscriptSlot
}

describe('notification-reply-scroll', () => {
  it('picks the last drawn non-user message slot', () => {
    const slots: NativeChatTranscriptSlot[] = [
      messageSlot('u1', 'user'),
      messageSlot('a1', 'assistant'),
      messageSlot('u2', 'user'),
      messageSlot('a2', 'assistant'),
      messageSlot('hidden', 'assistant', false)
    ]
    expect(latestReplySlotIndex(slots)).toBe(3)
  })

  it('falls back to the last drawn message when only user messages exist', () => {
    const slots: NativeChatTranscriptSlot[] = [
      messageSlot('u1', 'user'),
      messageSlot('u2', 'user'),
      messageSlot('u3', 'user', false)
    ]
    expect(latestReplySlotIndex(slots)).toBe(1)
  })

  it('detects when reply start is clipped above viewport or fully visible', () => {
    const scroller = { top: 100, bottom: 600 }
    expect(isReplyStartClippedAbove(scroller, { top: 40 }, 0)).toBe(true)
    expect(isReplyStartClippedAbove(scroller, { top: 110 }, 20)).toBe(true)
    expect(isReplyStartClippedAbove(scroller, { top: 120 }, 20)).toBe(false)

    expect(isReplyFullyVisible(scroller, { top: 300, bottom: 580 }, 0)).toBe(true)
    expect(isReplyFullyVisible(scroller, { top: 90, bottom: 580 }, 0)).toBe(false)
    expect(isReplyFullyVisible(scroller, { top: 300, bottom: 620 }, 0)).toBe(false)
  })

  it('consumes one-shot notification scroll target once and respects newer targets', () => {
    const first = requestNotificationLatestReplyStart('s1')
    expect(useNotificationReplyScrollTarget.getState().target).toBe(first)

    const second = requestNotificationLatestReplyStart('s1')
    consumeNotificationLatestReplyStart(first)
    expect(useNotificationReplyScrollTarget.getState().target).toBe(second)

    consumeNotificationLatestReplyStart(second)
    expect(useNotificationReplyScrollTarget.getState().target).toBeNull()
  })
})
