export type QuickAskDeliveryMode = 'home' | 'new-chat'

export type QuickAskBotItem = {
  id: string
  name: string
  agent: string
  avatar: string | null
  avatarColor?: string | null
  avatarRevisedAt?: number
  running?: boolean
}

export type QuickAskImageAttachment = {
  id: string
  name: string
  mimeType: string
  dataUrl: string
  byteLength: number
}

export type QuickAskClipboardHint =
  | {
      kind: 'text'
      text: string
      lineCount: number
      preview: string
      isCodeOrError: boolean
    }
  | {
      kind: 'image'
      image: QuickAskImageAttachment
    }

export type QuickAskRecentDispatch = {
  botId: string
  botName: string
  sessionId: string
  deliveryMode: QuickAskDeliveryMode
  sentAt: number
  promptPreview: string
  status: 'running' | 'settled' | 'error'
  replyPreview?: string
}

export type QuickAskNeedsYouSummary = {
  totalCount: number
  bots: { botId: string; botName: string; count: number }[]
}

export type QuickAskSendRequest = {
  botId: string
  text: string
  images: QuickAskImageAttachment[]
  deliveryMode?: QuickAskDeliveryMode
}

export type QuickAskSendResult =
  | { ok: true; sessionId: string; botName: string; deliveryMode: QuickAskDeliveryMode }
  | { ok: false; error: string }

export type QuickAskCaptureResult =
  | { ok: true; image: QuickAskImageAttachment }
  | { ok: false; cancelled?: boolean; error?: string }

export type QuickAskStatePayload = {
  bots: QuickAskBotItem[]
  selectedBotId: string | null
  deliveryMode: QuickAskDeliveryMode
  shortcut: string
  clipboardHint: QuickAskClipboardHint | null
  recentDispatch: QuickAskRecentDispatch | null
  needsYou: QuickAskNeedsYouSummary | null
}

export type QuickAskVisibilityEvent = {
  visible: boolean
}

export type QuickAskSettings = {
  enabled?: boolean
  shortcut?: string
  lastBotId?: string | null
  deliveryMode?: QuickAskDeliveryMode
}

export const DEFAULT_QUICK_ASK_SHORTCUT = 'CommandOrControl+Shift+Space'
