let historySuppressionDepth = 0

export const HISTORY_NAVIGATION_TRANSITION_EVENT = 'orca:history-navigation-transition'

export function emitHistoryNavigationTransition(direction: 'back' | 'forward'): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(HISTORY_NAVIGATION_TRANSITION_EVENT, { detail: { direction } })
    )
  }
}

export function isHistoryRecordingSuppressed(): boolean {
  return historySuppressionDepth > 0
}

export function withoutHistoryRecording<T>(fn: () => T): T {
  historySuppressionDepth += 1
  try {
    return fn()
  } finally {
    historySuppressionDepth -= 1
  }
}
