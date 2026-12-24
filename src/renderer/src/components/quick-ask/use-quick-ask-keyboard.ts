import { useCallback } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { QuickAskBotItem } from '../../../../shared/quick-ask/quick-ask-types'

export function isEmacsPrevKey(e: {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}): boolean {
  return (
    e.key === 'ArrowUp' ||
    (e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'p')
  )
}

export function isEmacsNextKey(e: {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}): boolean {
  return (
    e.key === 'ArrowDown' ||
    (e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'n')
  )
}

export function useQuickAskKeyboard({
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
  onCaptureScreenshot
}: {
  isMac: boolean
  bots: readonly QuickAskBotItem[]
  selectedBotId: string | null
  pickerOpen: boolean
  setPickerOpen: (open: boolean) => void
  activePickerIndex: number
  setActivePickerIndex: Dispatch<SetStateAction<number>>
  focusInput: () => void
  selectBot: (botId: string) => void
  toggleDeliveryMode: () => void
  onCaptureScreenshot: () => void
}) {
  return useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const mod = isMac ? e.metaKey : e.ctrlKey
      if (e.key === 'Escape') {
        e.preventDefault()
        if (pickerOpen) {
          setPickerOpen(false)
          focusInput()
        } else {
          void window.api.quickAsk?.hide()
        }
        return
      }
      if (pickerOpen && bots.length > 0) {
        if (isEmacsNextKey(e)) {
          e.preventDefault()
          setActivePickerIndex((prev) => (prev + 1) % bots.length)
          return
        }
        if (isEmacsPrevKey(e)) {
          e.preventDefault()
          setActivePickerIndex((prev) => (prev - 1 + bots.length) % bots.length)
          return
        }
        if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault()
          const target = bots[activePickerIndex]
          if (target) {
            selectBot(target.id)
          }
          return
        }
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault()
        onCaptureScreenshot()
        return
      }
      if (mod && !e.shiftKey && !e.altKey) {
        if (e.key.toLowerCase() === 'n') {
          e.preventDefault()
          toggleDeliveryMode()
          return
        }
        const digit = Number(e.key)
        if (digit >= 1 && digit <= 9 && digit <= bots.length) {
          e.preventDefault()
          selectBot(bots[digit - 1].id)
          return
        }
        if ((e.key === ']' || e.key === '[') && bots.length > 1 && selectedBotId) {
          e.preventDefault()
          const idx = bots.findIndex((b) => b.id === selectedBotId)
          const next = bots[(idx + (e.key === ']' ? 1 : -1) + bots.length) % bots.length]
          if (next) {
            selectBot(next.id)
          }
        }
      }
    },
    [
      activePickerIndex,
      bots,
      focusInput,
      isMac,
      onCaptureScreenshot,
      pickerOpen,
      selectBot,
      selectedBotId,
      setActivePickerIndex,
      setPickerOpen,
      toggleDeliveryMode
    ]
  )
}
