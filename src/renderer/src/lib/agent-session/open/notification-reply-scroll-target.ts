import { create } from 'zustand'

export type NotificationReplyScrollTarget = { sessionId: string }

/** One-shot scroll intent set when a notification click opens a chat session. */
export const useNotificationReplyScrollTarget = create<{
  target: NotificationReplyScrollTarget | null
}>()(() => ({ target: null }))

export function requestNotificationLatestReplyStart(
  sessionId: string
): NotificationReplyScrollTarget {
  const target = { sessionId }
  useNotificationReplyScrollTarget.setState({ target })
  return target
}

export function consumeNotificationLatestReplyStart(target: NotificationReplyScrollTarget): void {
  if (useNotificationReplyScrollTarget.getState().target === target) {
    useNotificationReplyScrollTarget.setState({ target: null })
  }
}
