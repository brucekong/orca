import { ipcRenderer } from 'electron'
import { subscribeToIpc } from '../subscribe-to-ipc'
import type {
  QuickAskCaptureResult,
  QuickAskDeliveryMode,
  QuickAskSendRequest,
  QuickAskSendResult,
  QuickAskStatePayload,
  QuickAskVisibilityEvent
} from '../../../shared/quick-ask/quick-ask-types'
import type { QuickAskApi, QuickAskShortcutStatus } from './quick-ask-api'

export const quickAskApi: QuickAskApi = {
  getState: (): Promise<QuickAskStatePayload> => ipcRenderer.invoke('quickAsk:getState'),
  selectBot: (botId: string | null): Promise<void> =>
    ipcRenderer.invoke('quickAsk:selectBot', botId),
  setDeliveryMode: (mode: QuickAskDeliveryMode): Promise<void> =>
    ipcRenderer.invoke('quickAsk:setDeliveryMode', mode),
  send: (request: QuickAskSendRequest): Promise<QuickAskSendResult> =>
    ipcRenderer.invoke('quickAsk:send', request),
  hide: (): Promise<void> => ipcRenderer.invoke('quickAsk:hide'),
  resize: (height: number): Promise<void> => ipcRenderer.invoke('quickAsk:resize', height),
  captureScreenshot: (): Promise<QuickAskCaptureResult> =>
    ipcRenderer.invoke('quickAsk:captureScreenshot'),
  openInOrca: (target?: { botId?: string; sessionId?: string }): Promise<void> =>
    ipcRenderer.invoke('quickAsk:openInOrca', target),
  getShortcutStatus: (): Promise<QuickAskShortcutStatus> =>
    ipcRenderer.invoke('quickAsk:getShortcutStatus'),
  onVisibilityChanged: (callback: (event: QuickAskVisibilityEvent) => void): (() => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: QuickAskVisibilityEvent): void =>
      callback(payload)
    return subscribeToIpc('quickAsk:visibilityChanged', listener)
  },
  onThemeUpdated: (callback: (event: { shouldUseDarkColors: boolean }) => void): (() => void) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      payload: { shouldUseDarkColors: boolean }
    ): void => callback(payload)
    return subscribeToIpc('quickAsk:themeUpdated', listener)
  }
}
