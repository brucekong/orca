import type {
  QuickAskCaptureResult,
  QuickAskDeliveryMode,
  QuickAskSendRequest,
  QuickAskSendResult,
  QuickAskStatePayload,
  QuickAskVisibilityEvent
} from '../../../shared/quick-ask/quick-ask-types'

export type QuickAskShortcutStatus = {
  enabled: boolean
  shortcut: string
  registered: boolean
}

export type QuickAskApi = {
  getState: () => Promise<QuickAskStatePayload>
  selectBot: (botId: string | null) => Promise<void>
  setDeliveryMode: (mode: QuickAskDeliveryMode) => Promise<void>
  send: (request: QuickAskSendRequest) => Promise<QuickAskSendResult>
  hide: () => Promise<void>
  resize: (height: number) => Promise<void>
  captureScreenshot: () => Promise<QuickAskCaptureResult>
  openInOrca: (target?: { botId?: string; sessionId?: string }) => Promise<void>
  getShortcutStatus: () => Promise<QuickAskShortcutStatus>
  onVisibilityChanged: (callback: (event: QuickAskVisibilityEvent) => void) => () => void
  onThemeUpdated: (callback: (event: { shouldUseDarkColors: boolean }) => void) => () => void
}
