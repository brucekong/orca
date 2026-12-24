import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  QuickAskBotItem,
  QuickAskClipboardHint,
  QuickAskDeliveryMode,
  QuickAskImageAttachment,
  QuickAskNeedsYouSummary,
  QuickAskRecentDispatch
} from '../../../../shared/quick-ask/quick-ask-types'
import { AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT } from '../../../../shared/agent-session/agent-session-attachments'
import {
  detectQuickAskTrigger,
  extractPastedImages,
  filterBotsByQuery,
  filterSlashTemplates,
  formatClipboardSnippet,
  getClipboardHintKey,
  type QuickAskInlineTrigger,
  type QuickAskSlashTemplate
} from './quick-ask-commands'
import { useQuickAskKeyboard } from './use-quick-ask-keyboard'

export function useQuickAskState(isMac: boolean) {
  const [visible, setVisible] = useState(true)
  const [bots, setBots] = useState<QuickAskBotItem[]>([])
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null)
  const [deliveryMode, setDeliveryMode] = useState<QuickAskDeliveryMode>('home')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [activePickerIndex, setActivePickerIndex] = useState(0)
  const [text, setText] = useState('')
  const [cursorPos, setCursorPos] = useState(0)
  const [activeMenuIndex, setActiveMenuIndex] = useState(0)
  const [images, setImages] = useState<QuickAskImageAttachment[]>([])
  const [clipboardHint, setClipboardHint] = useState<QuickAskClipboardHint | null>(null)
  const [dismissedClipKey, setDismissedClipKey] = useState<string | null>(null)
  const [recentDispatch, setRecentDispatch] = useState<QuickAskRecentDispatch | null>(null)
  const [needsYou, setNeedsYou] = useState<QuickAskNeedsYouSummary | null>(null)
  const [capturing, setCapturing] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentNotice, setSentNotice] = useState<string | null>(null)

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const hideTimerRef = useRef<number | null>(null)

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const focusInput = useCallback((pos?: number) => {
    const el = textareaRef.current
    if (el) {
      el.focus()
      const target = pos ?? el.value.length
      el.setSelectionRange(target, target)
    }
  }, [])

  const loadState = useCallback(async () => {
    try {
      const payload = await window.api.quickAsk?.getState()
      if (!payload) {
        return
      }
      setBots(payload.bots)
      setSelectedBotId((prev) =>
        prev && payload.bots.some((b) => b.id === prev) ? prev : payload.selectedBotId
      )
      setDeliveryMode(payload.deliveryMode)
      setClipboardHint(payload.clipboardHint)
      setRecentDispatch(payload.recentDispatch)
      setNeedsYou(payload.needsYou)
    } catch {
      // Ignore transient read errors while window is initializing.
    }
  }, [])

  useEffect(() => {
    void loadState().then(() => focusInput())
    const offVisibility = window.api.quickAsk?.onVisibilityChanged((event) => {
      setVisible(event.visible)
      clearHideTimer()
      setPickerOpen(false)
      setError(null)
      setSentNotice(null)
      if (event.visible) {
        void loadState().then(() => focusInput())
      }
    })
    return () => {
      clearHideTimer()
      offVisibility?.()
    }
  }, [clearHideTimer, focusInput, loadState])

  const inlineTrigger: QuickAskInlineTrigger | null = useMemo(
    () => (pickerOpen ? null : detectQuickAskTrigger(text, cursorPos)),
    [pickerOpen, text, cursorPos]
  )
  const slashItems = useMemo(
    () => (inlineTrigger?.kind === 'slash' ? filterSlashTemplates(inlineTrigger.query) : []),
    [inlineTrigger]
  )
  const mentionItems = useMemo(
    () => (inlineTrigger?.kind === 'mention' ? filterBotsByQuery(bots, inlineTrigger.query) : []),
    [bots, inlineTrigger]
  )
  const menuItemsCount =
    inlineTrigger?.kind === 'slash'
      ? slashItems.length
      : inlineTrigger?.kind === 'mention'
        ? mentionItems.length
        : 0

  useEffect(() => {
    if (pickerOpen) {
      const idx = bots.findIndex((b) => b.id === selectedBotId)
      setActivePickerIndex(Math.max(idx, 0))
    }
  }, [pickerOpen, bots, selectedBotId])

  useEffect(() => {
    setActiveMenuIndex(0)
  }, [inlineTrigger?.kind, inlineTrigger?.query])

  const clipKey = getClipboardHintKey(clipboardHint)
  const showClipboardHint = Boolean(clipboardHint && clipKey && clipKey !== dismissedClipKey)

  const selectBot = useCallback(
    (botId: string) => {
      setSelectedBotId(botId)
      setPickerOpen(false)
      setError(null)
      void window.api.quickAsk?.selectBot(botId)
      focusInput()
    },
    [focusInput]
  )

  const toggleDeliveryMode = useCallback(() => {
    setDeliveryMode((prev) => {
      const next: QuickAskDeliveryMode = prev === 'home' ? 'new-chat' : 'home'
      void window.api.quickAsk?.setDeliveryMode(next)
      return next
    })
  }, [])

  const applySlashTemplate = useCallback(
    (tpl: QuickAskSlashTemplate) => {
      if (!inlineTrigger || inlineTrigger.kind !== 'slash') {
        return
      }
      const nextText = tpl.template + text.slice(inlineTrigger.end).replace(/^\s*/, '')
      const nextCursor = tpl.template.length
      setText(nextText)
      setCursorPos(nextCursor)
      window.setTimeout(() => focusInput(nextCursor), 0)
    },
    [focusInput, inlineTrigger, text]
  )

  const applyMentionBot = useCallback(
    (bot: QuickAskBotItem) => {
      if (!inlineTrigger || inlineTrigger.kind !== 'mention') {
        return
      }
      const prefix = text.slice(0, inlineTrigger.start)
      const suffix = text.slice(inlineTrigger.end).replace(/^\s*/, '')
      const nextText = prefix && suffix ? `${prefix}${suffix}` : prefix || suffix
      const nextCursor = prefix.length
      setSelectedBotId(bot.id)
      void window.api.quickAsk?.selectBot(bot.id)
      setText(nextText)
      setCursorPos(nextCursor)
      window.setTimeout(() => focusInput(nextCursor), 0)
    },
    [focusInput, inlineTrigger, text]
  )

  const handleCaptureScreenshot = useCallback(async () => {
    if (capturing || sending) {
      return
    }
    setCapturing(true)
    setError(null)
    try {
      const res = await window.api.quickAsk?.captureScreenshot()
      if (res?.ok) {
        setImages((prev) => {
          if (prev.length >= AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT) {
            setError(`Maximum ${AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT} images per message.`)
            return prev
          }
          return [...prev, res.image]
        })
      } else if (res && !res.cancelled && res.error) {
        setError(res.error)
      }
    } finally {
      setCapturing(false)
      focusInput()
    }
  }, [capturing, focusInput, sending])

  const attachClipboardHint = useCallback(() => {
    if (!clipboardHint || !clipKey) {
      return
    }
    if (clipboardHint.kind === 'image') {
      setImages((prev) =>
        prev.length >= AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT ? prev : [...prev, clipboardHint.image]
      )
    } else {
      const snippet = formatClipboardSnippet(clipboardHint.text, clipboardHint.isCodeOrError)
      setText((prev) => (prev.trim() ? `${prev.trimEnd()}${snippet}` : clipboardHint.text))
    }
    setDismissedClipKey(clipKey)
    focusInput()
  }, [clipKey, clipboardHint, focusInput])

  const handleSend = useCallback(async () => {
    if (sending) {
      return
    }
    const trimmed = text.trim()
    if (!selectedBotId) {
      setError('No bot available.')
      return
    }
    if (!trimmed && images.length === 0) {
      return
    }
    setSending(true)
    setError(null)
    try {
      const result = await window.api.quickAsk?.send({
        botId: selectedBotId,
        text: trimmed,
        images,
        deliveryMode
      })
      if (!result || !result.ok) {
        setError(result?.error ?? 'Failed to send message.')
        return
      }
      setText('')
      setImages([])
      setSentNotice(
        result.deliveryMode === 'new-chat'
          ? `Started new chat with ${result.botName}`
          : `Sent to ${result.botName}`
      )
      clearHideTimer()
      hideTimerRef.current = window.setTimeout(() => {
        hideTimerRef.current = null
        void window.api.quickAsk?.hide()
      }, 240)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSending(false)
    }
  }, [clearHideTimer, deliveryMode, images, selectedBotId, sending, text])

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const hasImages = Array.from(e.clipboardData?.items ?? []).some((i) =>
        i.type.startsWith('image/')
      )
      if (!hasImages) {
        return
      }
      e.preventDefault()
      const res = await extractPastedImages(
        e.clipboardData?.items,
        images.length,
        AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT
      )
      setError(res.error)
      if (res.images.length > 0) {
        setImages((prev) => [...prev, ...res.images])
      }
    },
    [images.length]
  )

  const handleRootKeyDown = useQuickAskKeyboard({
    isMac,
    bots,
    selectedBotId,
    pickerOpen,
    setPickerOpen,
    activePickerIndex,
    setActivePickerIndex,
    focusInput,
    selectBot,
    toggleDeliveryMode,
    onCaptureScreenshot: () => void handleCaptureScreenshot()
  })

  return {
    visible, bots, selectedBotId, deliveryMode, pickerOpen, setPickerOpen,
    activePickerIndex, setActivePickerIndex,
    text, setText, setCursorPos, activeMenuIndex, setActiveMenuIndex,
    images, setImages, clipboardHint, showClipboardHint,
    dismissClipboardHint: () => setDismissedClipKey(clipKey),
    recentDispatch, needsYou, capturing, sending, error, setError, sentNotice,
    textareaRef, inlineTrigger, slashItems, mentionItems, menuItemsCount,
    selectBot, toggleDeliveryMode, applySlashTemplate, applyMentionBot,
    handleCaptureScreenshot, attachClipboardHint, handleSend, handlePaste, handleRootKeyDown
  }
}
