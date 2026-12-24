import './diagnostics/react-commits/react-devtools-commit-hook-shim'
import './diagnostics/react-commits/react-commit-cascade-observer'
import './assets/renderer.css'

import { StrictMode, useEffect } from 'react'
import { QuickAskRoot } from './components/quick-ask/QuickAskRoot'
import { applyStartupAppTheme, useAppThemePaint } from './app-shell/appearance/use-app-theme-paint'
import { buildAppFontFamily } from './app-shell/appearance/app-font-family'
import { applyCodeFontSmoothing } from './lib/editor/appearance/code-font-smoothing'
import { I18nProvider } from './i18n/I18nProvider'
import { useAppStore } from './store/index'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import type { GlobalSettings } from '../../shared/settings/global-settings-types'
import { getOrCreateRendererRoot } from './app-shell/startup/react-renderer-root'
import { useReduceVisualEffects } from './hooks/theme/use-reduce-visual-effects'

function applyQuickAskFonts(settings: GlobalSettings | null): void {
  document.documentElement.style.setProperty(
    '--app-font-family',
    buildAppFontFamily(settings?.appFontFamily)
  )
  applyCodeFontSmoothing(settings?.codeFontSmoothing)
}

document.documentElement.style.background = 'transparent'
document.body.style.background = 'transparent'

let startupSettings: GlobalSettings | null = null
try {
  startupSettings = window.api.settings.getSync()
} catch {
  // Async hydration below remains available if the startup read fails.
}
if (startupSettings) {
  useAppStore.setState({ settings: startupSettings })
}
applyStartupAppTheme(startupSettings)
applyQuickAskFonts(startupSettings)

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Quick Ask root element not found.')
}

function QuickAskSettingsSync(): null {
  const settings = useAppStoreKey('settings')
  useReduceVisualEffects(settings?.reduceVisualEffects)
  useAppThemePaint()

  useEffect(() => {
    let disposed = false
    const setSettings = (next: GlobalSettings): void => {
      if (!disposed) {
        useAppStore.setState({ settings: next })
      }
    }
    const offChanged = window.api.settings.onChanged((updates) => {
      const current = useAppStore.getState().settings
      if (current) {
        setSettings({ ...current, ...updates })
      }
    })
    void window.api.settings
      .get()
      .then(setSettings)
      .catch(() => undefined)
    return () => {
      disposed = true
      offChanged()
    }
  }, [])

  useEffect(() => {
    applyQuickAskFonts(settings)
  }, [settings])

  return null
}

getOrCreateRendererRoot(rootElement, import.meta.hot?.data).render(
  <StrictMode>
    <I18nProvider>
      <QuickAskSettingsSync />
      <QuickAskRoot />
    </I18nProvider>
  </StrictMode>
)
