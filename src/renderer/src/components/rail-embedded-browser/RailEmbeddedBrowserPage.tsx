import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, RotateCw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { selectAppRailVisible } from '@/components/app-rail/app-rail-layout'
import { RailPage } from '@/components/rail-page/RailPage'
import { RAIL_PAGE_HIDE_NARROW, RailPageBand } from '@/components/rail-page/RailPageHeader'
import { useBrowserPageWebviewPartition } from '@/components/browser-pane/host-guest/lifecycle/use-browser-page-webview-partition'
import { isEditableKeyboardTarget } from '@/components/browser-pane/host-guest/input/browser-keyboard'
import { useTranslate } from '@/i18n/use-translate'
import { issueBrowserGuestNavigation } from '@/lib/browser/guest/browser-guest-metadata-cache'
import {
  registerPersistentWebview,
  unregisterPersistentWebview
} from '@/lib/browser/guest/webview-registry'
import { addAppKeyListener, removeAppKeyListener } from '@/lib/keyboard/app-keyboard-router'
import { getShortcutPlatform } from '@/lib/keyboard/shortcut-platform'
import { openSystemHttpLink } from '@/lib/browser/navigation/http-link-routing'
import { appStoreActions } from '@/store/actions'
import { useAppStore } from '@/store/index'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { ORCA_BROWSER_PAGE_GUEST_WEB_PREFERENCES_ATTRIBUTE } from '../../../../shared/browser/guest-lifecycle/browser-guest-web-preferences'
import { keybindingMatchesAction } from '../../../../shared/keybindings/matching'
import {
  RAIL_EMBEDDED_BROWSER_SITES,
  type RailEmbeddedBrowserSite,
  type RailEmbeddedBrowserSiteId
} from './rail-embedded-browser-sites'

type WebviewLoadError = {
  errorCode: number
  errorDescription: string
}

const CLOSE_SITE_PAGE: Record<RailEmbeddedBrowserSiteId, () => void> = {
  speakout: () => appStoreActions.closeSpeakoutPage(),
  forge: () => appStoreActions.closeForgePage(),
  fx: () => appStoreActions.closeFxPage()
}

function RailEmbeddedBrowserWebview({
  site,
  partition,
  isVisible
}: {
  site: RailEmbeddedBrowserSite
  partition: string
  isVisible: boolean
}): React.JSX.Element {
  const t = useTranslate()
  const keybindings = useAppStoreKey('keybindings')
  const railVisible = useAppStore(selectAppRailVisible)
  const label = t(site.labelKey, site.defaultLabel)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const webviewRef = useRef<Electron.WebviewTag | null>(null)
  const [attachedSrc, setAttachedSrc] = useState<string | null>(null)
  const [attachError, setAttachError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<WebviewLoadError | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [overlayMounted, setOverlayMounted] = useState(true)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)
  const [currentUrl, setCurrentUrl] = useState(site.url)
  const [attachAttempt, setAttachAttempt] = useState(0)

  const syncNavigationState = useCallback(() => {
    const webview = webviewRef.current
    if (!webview) {
      return
    }
    try {
      setCanGoBack(webview.canGoBack())
      setCanGoForward(webview.canGoForward())
      const url = webview.getURL()
      if (url) {
        setCurrentUrl(url)
      }
    } catch {
      // Guest may not be ready yet.
    }
  }, [])

  // Blur any focused element inside the hidden slot before it becomes inert.
  useLayoutEffect(() => {
    if (isVisible) {
      return
    }
    const container = containerRef.current
    const active = document.activeElement
    if (container && active instanceof HTMLElement && container.contains(active)) {
      active.blur()
    }
  }, [isVisible])

  // Admit the guest via Orca's browser attach pipeline so main loads BrowserHub and initializes the persistent session.
  useEffect(() => {
    let cancelled = false
    setAttachedSrc(null)
    setAttachError(null)
    setLoadError(null)
    setIsLoading(true)

    const attach = async (): Promise<void> => {
      try {
        const result = await window.api.browser.preparePageAttach({
          browserPageId: site.pageId,
          partition,
          url: site.url,
          requested: true
        })
        if (cancelled) {
          return
        }
        if (typeof result !== 'string') {
          const ready = await window.api.browser.waitForPageRestore(result.pendingRestore)
          if (cancelled) {
            return
          }
          if (!ready) {
            setAttachError(t('railBrowser.attachFailed', 'Failed to initialize browser session.'))
            setIsLoading(false)
            return
          }
          setAttachedSrc(result.pendingRestore)
          return
        }
        setAttachedSrc(result)
      } catch (error) {
        if (!cancelled) {
          setAttachError(
            error instanceof Error
              ? error.message
              : t('railBrowser.attachFailed', 'Failed to initialize browser session.')
          )
          setIsLoading(false)
        }
      }
    }

    void attach()
    return () => {
      cancelled = true
    }
  }, [attachAttempt, partition, site.pageId, site.url, t])

  useEffect(() => {
    const webview = webviewRef.current
    if (!webview || !attachedSrc) {
      return
    }

    registerPersistentWebview(site.pageId, webview)

    const onStartLoading = (): void => {
      setIsLoading(true)
      setLoadError(null)
    }
    const onFinishLoad = (): void => {
      setIsLoading(false)
      syncNavigationState()
    }
    const onStopLoading = (): void => {
      setIsLoading(false)
      syncNavigationState()
    }
    const onDidNavigate = (event: Electron.DidNavigateEvent): void => {
      if (event.url) {
        setCurrentUrl(event.url)
      }
      setLoadError(null)
      syncNavigationState()
    }
    const onDidNavigateInPage = (event: Electron.DidNavigateInPageEvent): void => {
      if (event.isMainFrame && event.url) {
        setCurrentUrl(event.url)
      }
      syncNavigationState()
    }
    const onFailLoad = (event: Electron.DidFailLoadEvent): void => {
      if (!event.isMainFrame || event.errorCode === -3) {
        return
      }
      setIsLoading(false)
      setLoadError({
        errorCode: event.errorCode,
        errorDescription: event.errorDescription || 'Failed to load page'
      })
    }

    webview.addEventListener('did-start-loading', onStartLoading)
    webview.addEventListener('did-finish-load', onFinishLoad)
    webview.addEventListener('did-stop-loading', onStopLoading)
    webview.addEventListener('did-navigate', onDidNavigate)
    webview.addEventListener('did-navigate-in-page', onDidNavigateInPage)
    webview.addEventListener('did-fail-load', onFailLoad)

    return () => {
      unregisterPersistentWebview(site.pageId)
      webview.removeEventListener('did-start-loading', onStartLoading)
      webview.removeEventListener('did-finish-load', onFinishLoad)
      webview.removeEventListener('did-stop-loading', onStopLoading)
      webview.removeEventListener('did-navigate', onDidNavigate)
      webview.removeEventListener('did-navigate-in-page', onDidNavigateInPage)
      webview.removeEventListener('did-fail-load', onFailLoad)
    }
  }, [attachedSrc, site.pageId, syncNavigationState])

  useEffect(() => {
    if (!isVisible) {
      return
    }
    return window.api.ui.onBrowserHistoryNavigate(({ browserPageId, direction }) => {
      if (browserPageId !== site.pageId) {
        return
      }
      issueBrowserGuestNavigation(webviewRef.current, (webview) =>
        direction === 'back' ? webview.goBack() : webview.goForward()
      )
    })
  }, [isVisible, site.pageId])

  const handleClose = CLOSE_SITE_PAGE[site.id]

  const handleReload = useCallback(
    (ignoreCache = false) => {
      const webview = webviewRef.current
      if (!attachedSrc || !webview) {
        setAttachAttempt((attempt) => attempt + 1)
        return
      }
      setLoadError(null)
      setIsLoading(true)
      if (loadError) {
        void webview.loadURL(currentUrl || site.url)
      } else if (ignoreCache) {
        webview.reloadIgnoringCache()
      } else {
        webview.reload()
      }
    },
    [attachedSrc, currentUrl, loadError, site.url]
  )

  useEffect(() => {
    if (!isVisible) {
      return
    }
    const unsubReload = window.api.ui.onReloadBrowserPage(({ browserPageId }) => {
      if (browserPageId === site.pageId) {
        handleReload(false)
      }
    })
    const unsubHardReload = window.api.ui.onHardReloadBrowserPage(({ browserPageId }) => {
      if (browserPageId === site.pageId) {
        handleReload(true)
      }
    })
    const shortcutPlatform = getShortcutPlatform()
    const handleKeyDown = (event: KeyboardEvent): void => {
      const isHardReload = keybindingMatchesAction(
        'browser.hardReload',
        event,
        shortcutPlatform,
        keybindings
      )
      const isReload = keybindingMatchesAction(
        'browser.reload',
        event,
        shortcutPlatform,
        keybindings
      )
      if ((!isHardReload && !isReload) || isEditableKeyboardTarget(event.target)) {
        return
      }
      event.preventDefault()
      event.stopImmediatePropagation()
      handleReload(isHardReload)
    }
    addAppKeyListener('keydown', handleKeyDown, { first: true })
    return () => {
      unsubReload()
      unsubHardReload()
      removeAppKeyListener('keydown', handleKeyDown)
    }
  }, [handleReload, isVisible, keybindings, site.pageId])

  const handleBack = useCallback(() => {
    const webview = webviewRef.current
    if (webview?.canGoBack()) {
      webview.goBack()
    }
  }, [])

  const handleForward = useCallback(() => {
    const webview = webviewRef.current
    if (webview?.canGoForward()) {
      webview.goForward()
    }
  }, [])

  const handleOpenExternal = useCallback(() => {
    void openSystemHttpLink(currentUrl || site.url)
  }, [currentUrl, site.url])

  const failureMessage = attachError ?? loadError?.errorDescription ?? null
  const showLoadingOverlay = isLoading && !failureMessage
  const SiteIcon = site.icon

  if (showLoadingOverlay && !overlayMounted) {
    setOverlayMounted(true)
  }

  useEffect(() => {
    if (
      !showLoadingOverlay &&
      overlayMounted &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setOverlayMounted(false)
    }
  }, [overlayMounted, showLoadingOverlay])

  return (
    <RailPage>
      <RailPageBand>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {!railVisible ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-toolbar"
                  onClick={handleClose}
                  aria-label={t('railBrowser.close', 'Close {{name}}', { name: label })}
                  data-rail-page-close=""
                >
                  <X className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {t('railBrowser.close', 'Close {{name}}', { name: label })}
              </TooltipContent>
            </Tooltip>
          ) : null}
          <div className="flex shrink-0 items-center gap-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-toolbar"
                  disabled={!canGoBack}
                  onClick={handleBack}
                  aria-label={t('railBrowser.back', 'Back')}
                >
                  <ArrowLeft className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {t('railBrowser.back', 'Back')}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-toolbar"
                  disabled={!canGoForward}
                  onClick={handleForward}
                  aria-label={t('railBrowser.forward', 'Forward')}
                >
                  <ArrowRight className="size-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {t('railBrowser.forward', 'Forward')}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-toolbar"
                  onClick={() => handleReload(false)}
                  aria-label={t('railBrowser.reload', 'Reload')}
                >
                  <RotateCw className={isLoading ? 'size-3.5 animate-spin' : 'size-3.5'} />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {t('railBrowser.reload', 'Reload')}
              </TooltipContent>
            </Tooltip>
          </div>
          <h1 className="min-w-0 truncate text-[15px] font-semibold tracking-tight outline-none">
            {label}
          </h1>
          <span
            className={`min-w-0 truncate text-xs text-muted-foreground ${RAIL_PAGE_HIDE_NARROW}`}
          >
            {site.host}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-toolbar"
                onClick={handleOpenExternal}
                aria-label={t('railBrowser.openExternal', 'Open in browser')}
              >
                <ExternalLink className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t('railBrowser.openExternal', 'Open in browser')}
            </TooltipContent>
          </Tooltip>
        </div>
      </RailPageBand>
      <div ref={containerRef} className="relative flex min-h-0 flex-1 flex-col bg-background">
        {attachedSrc ? (
          <webview
            ref={webviewRef}
            partition={partition}
            allowpopups
            webpreferences={ORCA_BROWSER_PAGE_GUEST_WEB_PREFERENCES_ATTRIBUTE}
            src={attachedSrc}
            title={label}
            className="flex min-h-0 w-full flex-1 border-0 bg-background"
          />
        ) : null}
        {overlayMounted ? (
          <div
            aria-hidden={!showLoadingOverlay}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && !showLoadingOverlay) {
                setOverlayMounted(false)
              }
            }}
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden bg-background transition-opacity duration-200 ease-out ${
              showLoadingOverlay ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 44%, color-mix(in srgb, var(--primary) 12%, transparent) 0%, transparent 58%)'
              }}
            />
            <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-border/40">
              <div className="rail-browser-progress-bar h-full w-1/3 rounded-full bg-primary/80" />
            </div>
            <div className="relative flex flex-col items-center gap-4 px-6 text-center">
              <div className="relative flex size-14 items-center justify-center rounded-2xl border border-border/70 bg-muted/40 shadow-sm">
                <span className="rail-browser-badge-ring pointer-events-none absolute inset-0 rounded-2xl border border-primary/40" />
                <SiteIcon className="size-6 text-foreground/85" strokeWidth={1.75} aria-hidden />
              </div>
              <div className="flex flex-col items-center gap-1">
                <p className="text-sm font-medium tracking-tight text-foreground">
                  {t('railBrowser.loadingTitle', '正在加载 {{name}}', { name: label })}
                </p>
                <p className="text-xs text-muted-foreground">{site.host}</p>
              </div>
            </div>
          </div>
        ) : null}
        {failureMessage ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/95 p-6 text-center">
            <p className="text-sm font-medium text-foreground">
              {t('railBrowser.loadErrorTitle', 'Unable to load {{name}}', { name: label })}
            </p>
            <p className="max-w-md text-xs text-muted-foreground">{failureMessage}</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => handleReload(false)}>
                {t('railBrowser.retry', 'Retry')}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleOpenExternal}>
                {t('railBrowser.openExternal', 'Open in browser')}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </RailPage>
  )
}

export default function RailEmbeddedBrowserPage({
  siteId,
  isVisible
}: {
  siteId: RailEmbeddedBrowserSiteId
  isVisible: boolean
}): React.JSX.Element {
  const partition = useBrowserPageWebviewPartition({
    sessionProfileId: null,
    sessionPartition: null
  })
  const site = RAIL_EMBEDDED_BROWSER_SITES[siteId]
  return (
    <RailEmbeddedBrowserWebview
      key={partition}
      site={site}
      partition={partition}
      isVisible={isVisible}
    />
  )
}
