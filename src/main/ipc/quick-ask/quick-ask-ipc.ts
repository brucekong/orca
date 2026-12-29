import { app, globalShortcut, ipcMain, Notification } from 'electron'
import type { Store } from '../../persistence/loading-store/store'
import type { OrcaRuntimeService } from '../../runtime/orca-runtime'
import { senderIs } from '../../window/app-window-registry'
import { isFullTrustUIRenderer } from '../ui'
import {
  destroyQuickAskWindow,
  hideQuickAskWindow,
  resizeQuickAskWindow,
  showQuickAskWindow,
  toggleQuickAskWindow
} from '../../window/quick-ask-window'
import {
  isBackgroundLaunch,
  isWindowlessLaunch
} from '../../window/activation/foreground-activation-policy'
import {
  DEFAULT_QUICK_ASK_SHORTCUT,
  type QuickAskBotItem,
  type QuickAskCaptureResult,
  type QuickAskDeliveryMode,
  type QuickAskSendRequest,
  type QuickAskSendResult,
  type QuickAskStatePayload
} from '../../../shared/quick-ask/quick-ask-types'
import { folderWorkspaceKey } from '../../../shared/workspace/identity/workspace-scope'
import { showMainWindowFromTray } from '../../startup/main-window/main-window-actions'
import { showDesktopNotification } from '../../notifications/desktop-notification'
import {
  captureQuickAskRegionScreenshot,
  executeQuickAskDispatch,
  prepareQuickAskDispatch,
  readQuickAskClipboardHint,
  readQuickAskNeedsYouSummary,
  resolveRecentDispatchStatus,
  type RecordedDispatch
} from './quick-ask-context'

const FALLBACK_DEFAULT_SHORTCUTS = ['Alt+Space', 'CommandOrControl+Alt+Space'] as const

let activeShortcut: string | null = null
let shortcutRegistered = false
let lastDispatch: RecordedDispatch | null = null

function resolveShortcutConfig(store: Store): {
  enabled: boolean
  shortcut: string
  isDefault: boolean
} {
  const quickAsk = store.getSettings().quickAsk
  const enabled = quickAsk?.enabled !== false
  const rawShortcut = quickAsk?.shortcut?.trim()
  const isDefault = !rawShortcut
  const shortcut = rawShortcut && rawShortcut.length > 0 ? rawShortcut : DEFAULT_QUICK_ASK_SHORTCUT
  return { enabled, shortcut, isDefault }
}

function unregisterActiveShortcut(): void {
  if (activeShortcut) {
    try {
      globalShortcut.unregister(activeShortcut)
    } catch {
      // Ignore if already unregistered during teardown.
    }
    activeShortcut = null
  }
  shortcutRegistered = false
}

function tryRegisterShortcut(accelerator: string): boolean {
  try {
    const ok = globalShortcut.register(accelerator, () => {
      toggleQuickAskWindow()
    })
    if (ok) {
      activeShortcut = accelerator
      shortcutRegistered = true
      console.info(`[quick-ask] Registered global shortcut: ${accelerator}`)
      return true
    }
    console.warn(`[quick-ask] Global shortcut already claimed: ${accelerator}`)
    return false
  } catch (error) {
    console.warn(`[quick-ask] Invalid global shortcut "${accelerator}":`, error)
    return false
  }
}

function syncQuickAskShortcut(store: Store): void {
  if (isBackgroundLaunch() || isWindowlessLaunch() || !app.isReady()) {
    return
  }
  unregisterActiveShortcut()
  const { enabled, shortcut, isDefault } = resolveShortcutConfig(store)
  if (!enabled) {
    return
  }
  if (tryRegisterShortcut(shortcut)) {
    return
  }
  if (isDefault) {
    for (const fallback of FALLBACK_DEFAULT_SHORTCUTS) {
      if (tryRegisterShortcut(fallback)) {
        return
      }
    }
  }
}

function notifyQuickAskDispatchFailure(botName: string, error: string): void {
  if (isBackgroundLaunch() || isWindowlessLaunch() || !Notification.isSupported()) {
    return
  }
  const notification = new Notification({
    title: `Quick Ask failed to send to ${botName}`,
    body: error
  })
  void showDesktopNotification(notification)
}

export function registerQuickAskHandlers(store: Store, runtime: OrcaRuntimeService): void {
  const channels = [
    'quickAsk:getState',
    'quickAsk:selectBot',
    'quickAsk:setDeliveryMode',
    'quickAsk:send',
    'quickAsk:hide',
    'quickAsk:resize',
    'quickAsk:captureScreenshot',
    'quickAsk:openInOrca',
    'quickAsk:getShortcutStatus'
  ]
  for (const channel of channels) {
    ipcMain.removeHandler(channel)
  }

  void app.whenReady().then(() => {
    syncQuickAskShortcut(store)
  })

  store.onSettingsChanged((updates, settings) => {
    if ('quickAsk' in updates) {
      syncQuickAskShortcut(store)
      if (settings.quickAsk?.enabled === false) {
        hideQuickAskWindow()
      }
    }
  })

  app.once('will-quit', () => {
    unregisterActiveShortcut()
    destroyQuickAskWindow()
  })

  ipcMain.handle('quickAsk:getState', async (event): Promise<QuickAskStatePayload> => {
    if (!senderIs(event.sender, 'quick-ask')) {
      throw new Error('Unauthorized quickAsk:getState sender')
    }
    const listing = runtime.parts.bots.records.listing()
    const bots: QuickAskBotItem[] = listing.bots.map((bot) => ({
      id: bot.id,
      name: bot.name,
      agent: bot.agent,
      avatar: bot.avatar ?? null,
      ...(bot.avatarColor !== undefined ? { avatarColor: bot.avatarColor } : {}),
      ...(bot.avatarRevision !== undefined ? { avatarRevisedAt: bot.avatarRevision } : {})
    }))
    const quickAsk = store.getSettings().quickAsk
    const savedBotId = quickAsk?.lastBotId ?? null
    const selectedBotId =
      savedBotId && bots.some((bot) => bot.id === savedBotId)
        ? savedBotId
        : (bots[0]?.id ?? null)
    const deliveryMode: QuickAskDeliveryMode =
      quickAsk?.deliveryMode === 'new-chat' ? 'new-chat' : 'home'
    const { shortcut } = resolveShortcutConfig(store)
    return {
      bots,
      selectedBotId,
      deliveryMode,
      shortcut: activeShortcut ?? shortcut,
      clipboardHint: await readQuickAskClipboardHint(),
      recentDispatch: resolveRecentDispatchStatus(lastDispatch),
      needsYou: await readQuickAskNeedsYouSummary(runtime)
    }
  })

  ipcMain.handle('quickAsk:selectBot', (event, botId: string | null): void => {
    if (!senderIs(event.sender, 'quick-ask')) {
      return
    }
    const current = store.getSettings().quickAsk ?? {}
    store.updateSettings({ quickAsk: { ...current, lastBotId: botId } })
  })

  ipcMain.handle('quickAsk:setDeliveryMode', (event, deliveryMode: QuickAskDeliveryMode): void => {
    if (!senderIs(event.sender, 'quick-ask')) {
      return
    }
    const current = store.getSettings().quickAsk ?? {}
    store.updateSettings({
      quickAsk: { ...current, deliveryMode: deliveryMode === 'new-chat' ? 'new-chat' : 'home' }
    })
  })

  ipcMain.handle('quickAsk:hide', (event): void => {
    if (senderIs(event.sender, 'quick-ask')) {
      hideQuickAskWindow()
    }
  })

  ipcMain.handle('quickAsk:resize', (event, height: number): void => {
    if (senderIs(event.sender, 'quick-ask') && typeof height === 'number' && Number.isFinite(height)) {
      resizeQuickAskWindow(height)
    }
  })

  ipcMain.handle('quickAsk:captureScreenshot', async (event): Promise<QuickAskCaptureResult> => {
    if (!senderIs(event.sender, 'quick-ask')) {
      return { ok: false, error: 'Unauthorized sender' }
    }
    hideQuickAskWindow()
    await new Promise((resolve) => setTimeout(resolve, 160))
    const result = await captureQuickAskRegionScreenshot()
    showQuickAskWindow()
    return result
  })

  ipcMain.handle(
    'quickAsk:openInOrca',
    (event, target?: { botId?: string; sessionId?: string }): void => {
      if (!senderIs(event.sender, 'quick-ask')) {
        return
      }
      hideQuickAskWindow()
      showMainWindowFromTray()
      if (target?.botId && target?.sessionId) {
        const bot = runtime.parts.bots.records.list().find((entry) => entry.id === target.botId)
        if (bot) {
          runtime.parts.chats.focusLaunchedChatInHostWindow(
            folderWorkspaceKey(bot.folderWorkspaceId),
            target.sessionId,
            { inPlace: true }
          )
        }
      }
    }
  )

  ipcMain.handle('quickAsk:getShortcutStatus', (event) => {
    if (!isFullTrustUIRenderer(event.sender) && !senderIs(event.sender, 'quick-ask')) {
      throw new Error('Unauthorized quickAsk:getShortcutStatus sender')
    }
    const { enabled, shortcut } = resolveShortcutConfig(store)
    return {
      enabled,
      shortcut: activeShortcut ?? shortcut,
      registered: shortcutRegistered
    }
  })

  ipcMain.handle(
    'quickAsk:send',
    (event, request: QuickAskSendRequest): QuickAskSendResult => {
      if (!senderIs(event.sender, 'quick-ask')) {
        return { ok: false, error: 'Unauthorized sender' }
      }
      const validation = prepareQuickAskDispatch(runtime, request)
      if (!validation.ok) {
        return validation
      }
      const { prepared } = validation
      const current = store.getSettings().quickAsk ?? {}
      store.updateSettings({
        quickAsk: {
          ...current,
          lastBotId: prepared.bot.id,
          deliveryMode: prepared.deliveryMode
        }
      })
      const dispatchRecord: RecordedDispatch = {
        botId: prepared.bot.id,
        botName: prepared.bot.name,
        sessionId: prepared.sessionId,
        deliveryMode: prepared.deliveryMode,
        sentAt: Date.now(),
        promptPreview: (prepared.text || '[Image]').slice(0, 120),
        deliveryState: 'pending'
      }
      lastDispatch = dispatchRecord

      // Admit and wake the bot asynchronously so Quick Ask closes immediately without waiting for cold-start readiness.
      void executeQuickAskDispatch(runtime, prepared)
        .then((result) => {
          if (result.ok) {
            dispatchRecord.sessionId = result.sessionId
            dispatchRecord.deliveryState = 'accepted'
            return
          }
          dispatchRecord.deliveryState = 'failed'
          dispatchRecord.deliveryError = result.error
          notifyQuickAskDispatchFailure(prepared.bot.name, result.error)
        })
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : String(error)
          dispatchRecord.deliveryState = 'failed'
          dispatchRecord.deliveryError = message
          notifyQuickAskDispatchFailure(prepared.bot.name, message)
        })

      return {
        ok: true,
        sessionId: prepared.sessionId,
        botName: prepared.bot.name,
        deliveryMode: prepared.deliveryMode
      }
    }
  )
}
