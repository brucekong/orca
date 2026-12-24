import { app, BrowserWindow, nativeTheme, screen } from 'electron'
import { desktopPreloadPath, desktopRendererHtmlPath } from './desktop-bundle-paths'
import {
  isBackgroundLaunch,
  isWindowlessLaunch,
  showWindowWithoutStealingFocus
} from './activation/foreground-activation-policy'
import { installPrivilegedWindowNavigationPolicy } from './security/privileged-window-navigation'
import { sharedPreloadWindowArguments } from './shared-preload-window-arguments'
import {
  formatWindowKeyArgument,
  formatWindowKindArgument
} from '../../shared/window-ownership/window-identity-arguments'
import { appWindowOfKind, registerAppWindow } from './app-window-registry'
import { mainProcessState as state } from '../startup/main-process-state'

export const QUICK_ASK_WINDOW_WIDTH = 640
export const QUICK_ASK_WINDOW_MIN_HEIGHT = 112
export const QUICK_ASK_WINDOW_MAX_HEIGHT = 460
const QUICK_ASK_DEFAULT_HEIGHT = 148

let currentHeight = QUICK_ASK_DEFAULT_HEIGHT
let isHiding = false

function computeQuickAskPosition(width: number, height: number): { x: number; y: number } {
  const cursor = screen.getCursorScreenPoint()
  const display = screen.getDisplayNearestPoint(cursor)
  const { workArea } = display
  const x = Math.round(workArea.x + (workArea.width - width) / 2)
  const y = Math.round(workArea.y + Math.max(48, Math.min(workArea.height * 0.2, workArea.height - height - 24)))
  return { x, y }
}

function createQuickAskWindow(): BrowserWindow {
  const { x, y } = computeQuickAskPosition(QUICK_ASK_WINDOW_WIDTH, currentHeight)
  const window = new BrowserWindow({
    width: QUICK_ASK_WINDOW_WIDTH,
    height: currentHeight,
    x,
    y,
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    autoHideMenuBar: true,
    alwaysOnTop: true,
    ...(process.platform === 'darwin' ? { type: 'panel' } : {}),
    backgroundColor: '#00000000',
    webPreferences: {
      preload: desktopPreloadPath(),
      sandbox: true,
      partition: 'orca-quick-ask',
      zoomMode: 'isolated',
      webviewTag: false,
      backgroundThrottling: true,
      additionalArguments: [
        formatWindowKeyArgument('quick-ask'),
        formatWindowKindArgument('quick-ask'),
        ...sharedPreloadWindowArguments()
      ]
    }
  })

  registerAppWindow(window, {
    kind: 'quick-ask',
    restore: 'none',
    windowKey: 'quick-ask'
  })
  installPrivilegedWindowNavigationPolicy(window.webContents)
  window.webContents.session.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false)
  )
  window.webContents.session.setPermissionCheckHandler(() => false)

  if (process.platform === 'darwin') {
    window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    window.setAlwaysOnTop(true, 'pop-up-menu', 1)
  } else {
    window.setAlwaysOnTop(true, 'floating')
  }

  window.on('blur', () => {
    hideQuickAskWindow()
  })

  window.on('close', (event) => {
    if (!state.isQuitting) {
      event.preventDefault()
      hideQuickAskWindow()
    }
  })

  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    void window.loadURL(`${process.env.ELECTRON_RENDERER_URL}/quick-ask.html`)
  } else {
    void window.loadFile(desktopRendererHtmlPath('quick-ask.html'))
  }

  return window
}

function getOrCreateQuickAskWindow(): BrowserWindow {
  const existing = appWindowOfKind('quick-ask')
  if (existing && !existing.isDestroyed()) {
    if (existing.webContents.isCrashed()) {
      existing.webContents.reload()
    }
    return existing
  }
  return createQuickAskWindow()
}

export function showQuickAskWindow(): void {
  if (isWindowlessLaunch()) {
    return
  }
  const win = getOrCreateQuickAskWindow()
  const { x, y } = computeQuickAskPosition(QUICK_ASK_WINDOW_WIDTH, currentHeight)
  win.setPosition(x, y, false)
  if (process.platform === 'darwin') {
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    win.setAlwaysOnTop(true, 'pop-up-menu', 1)
  }
  const notifyVisible = (): void => {
    if (!win.isDestroyed()) {
      win.webContents.send('quickAsk:visibilityChanged', { visible: true })
      win.webContents.send('quickAsk:themeUpdated', {
        shouldUseDarkColors: nativeTheme.shouldUseDarkColors
      })
    }
  }
  const reveal = (): void => {
    if (win.isDestroyed()) {
      return
    }
    if (isBackgroundLaunch()) {
      showWindowWithoutStealingFocus(win)
    } else {
      win.show()
      win.focus()
    }
    notifyVisible()
  }
  if (win.webContents.isLoadingMainFrame()) {
    win.once('ready-to-show', reveal)
  } else {
    reveal()
  }
}

export function hideQuickAskWindow(): void {
  if (isHiding) {
    return
  }
  const win = appWindowOfKind('quick-ask')
  if (!win || win.isDestroyed() || !win.isVisible()) {
    return
  }
  isHiding = true
  try {
    win.hide()
    win.webContents.send('quickAsk:visibilityChanged', { visible: false })
  } finally {
    isHiding = false
  }
}

export function toggleQuickAskWindow(): void {
  const win = appWindowOfKind('quick-ask')
  if (win && !win.isDestroyed() && win.isVisible()) {
    hideQuickAskWindow()
    return
  }
  showQuickAskWindow()
}

export function resizeQuickAskWindow(height: number): void {
  const win = appWindowOfKind('quick-ask')
  if (!win || win.isDestroyed()) {
    return
  }
  const clamped = Math.max(
    QUICK_ASK_WINDOW_MIN_HEIGHT,
    Math.min(QUICK_ASK_WINDOW_MAX_HEIGHT, Math.round(height))
  )
  if (clamped === currentHeight) {
    return
  }
  currentHeight = clamped
  const [x, y] = win.getPosition()
  win.setBounds({ x, y, width: QUICK_ASK_WINDOW_WIDTH, height: clamped }, false)
}

export function destroyQuickAskWindow(): void {
  const win = appWindowOfKind('quick-ask')
  if (win && !win.isDestroyed()) {
    win.destroy()
  }
}
