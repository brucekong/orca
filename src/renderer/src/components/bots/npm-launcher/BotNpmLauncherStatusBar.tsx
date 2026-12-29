import { useEffect } from 'react'
import { ExternalLink, Play, Square, Terminal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import type { Bot } from '../../../../../shared/bot-types'
import { useBotLauncherWorktrees } from './bot-npm-launcher-worktrees'
import { useBotNpmLauncherStore } from './bot-npm-launcher-store'
import {
  openNpmLauncherPortInBrowser,
  openNpmLauncherUrlInBrowser,
  revealNpmLauncherTerminal,
  type DetectedLauncherLink
} from './bot-npm-launcher-actions'
import { BotNpmLauncherLinksPopover } from './BotNpmLauncherLinksPopover'

const PORT_POLL_INTERVAL_MS = 2500
const AUTH_LINK_TAG = '含登录态'
const MAX_QUICK_LINKS = 4

function pickQuickPreviewLinks(links: readonly DetectedLauncherLink[]): DetectedLauncherLink[] {
  if (links.length <= 1) {
    return []
  }
  const authLinks = links.filter(
    (link) => link.label.includes(AUTH_LINK_TAG) || link.url.includes(AUTH_LINK_TAG)
  )
  if (authLinks.length > 0) {
    return authLinks.slice(0, MAX_QUICK_LINKS)
  }
  const nonGenericLinks = links.filter((link) => link.label !== 'Local' && link.label !== 'Network')
  return (nonGenericLinks.length > 0 ? nonGenericLinks : links).slice(0, MAX_QUICK_LINKS)
}

export function BotNpmLauncherStatusBar({ bot }: { bot: Bot | null }): React.JSX.Element | null {
  const t = useTranslate()
  const worktreeOptions = useBotLauncherWorktrees(bot)
  const byWorktreeId = useBotNpmLauncherStore((s) => s.byWorktreeId)
  const stopScript = useBotNpmLauncherStore((s) => s.stopScript)
  const startScript = useBotNpmLauncherStore((s) => s.startScript)
  const dismissStatusBarEntry = useBotNpmLauncherStore((s) => s.dismissStatusBarEntry)
  const refreshDetectedPorts = useBotNpmLauncherStore((s) => s.refreshDetectedPorts)

  const worktreeById = new Map(worktreeOptions.map((opt) => [opt.worktree.id, opt.worktree]))
  const visibleEntries = Object.values(byWorktreeId).filter(
    (entry) => entry.visibleInStatusBar && worktreeById.has(entry.worktreeId)
  )
  const hasRunning = visibleEntries.some((entry) => entry.status === 'running')

  useEffect(() => {
    if (!hasRunning) {
      return
    }
    void refreshDetectedPorts()
    const timer = window.setInterval(() => {
      void refreshDetectedPorts()
    }, PORT_POLL_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [hasRunning, refreshDetectedPorts])

  if (!bot || visibleEntries.length === 0) {
    return null
  }

  return (
    <div
      data-bot-npm-launcher-status-bar=""
      className="@container/composer-status-bar mb-1.5 shrink-0"
    >
      <div className="native-chat-composer-gutter">
        <div className="mx-auto flex w-full max-w-(--chat-content-max-width) flex-col gap-1">
          {visibleEntries.map((entry) => {
            const isRunning = entry.status === 'running' || entry.status === 'starting'
            const rawPorts =
              entry.detectedPorts.length > 0
                ? entry.detectedPorts
                : entry.allocatedPort
                  ? [entry.allocatedPort]
                  : []
            const sortedPorts =
              entry.allocatedPort && rawPorts.includes(entry.allocatedPort)
                ? [entry.allocatedPort, ...rawPorts.filter((p) => p !== entry.allocatedPort)]
                : rawPorts
            const ports = sortedPorts.slice(0, 2)
            const primaryPort = ports[0] ?? null
            const detectedLinks = entry.detectedLinks
            const quickPreviewLinks = isRunning ? pickQuickPreviewLinks(detectedLinks) : []
            const primaryUrl =
              detectedLinks[0]?.url ??
              (primaryPort !== null ? `http://localhost:${primaryPort}` : null)
            const worktree = worktreeById.get(entry.worktreeId)
            const statusLabel =
              entry.status === 'running'
                ? t('bots.npmLauncher.statusRunning', 'Running')
                : entry.status === 'starting'
                  ? t('bots.npmLauncher.statusStarting', 'Starting')
                  : entry.status === 'error'
                    ? t('bots.npmLauncher.statusError', 'Error')
                    : t('bots.npmLauncher.statusStopped', 'Stopped')

            return (
              <div
                key={entry.worktreeId}
                data-bot-npm-launcher-row={entry.worktreeId}
                data-status={entry.status}
                className="flex min-w-0 flex-col gap-1 rounded-lg border border-border/70 bg-card/80 px-2.5 py-1 text-xs shadow-2xs"
              >
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'size-2 shrink-0 rounded-full',
                        entry.status === 'running' && 'bg-emerald-500',
                        entry.status === 'starting' && 'animate-pulse bg-amber-500',
                        entry.status === 'stopped' && 'bg-muted-foreground/50',
                        entry.status === 'error' && 'bg-destructive'
                      )}
                    />
                    <span className="truncate font-medium text-foreground">
                      {entry.worktreeName}
                    </span>
                    <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {entry.packageManager} {entry.selectedScript}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 text-[11px]',
                        isRunning
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : entry.status === 'error'
                            ? 'text-destructive'
                            : 'text-muted-foreground'
                      )}
                    >
                      {statusLabel}
                    </span>
                    {entry.status === 'error' && entry.error ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            data-bot-npm-launcher-row-error=""
                            className="min-w-0 truncate text-[11px] text-destructive"
                          >
                            {entry.error}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={4} className="max-w-md break-words">
                          {entry.error}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}
                    {ports.map((port) => (
                      <button
                        key={port}
                        type="button"
                        onClick={(event) =>
                          openNpmLauncherPortInBrowser(entry.worktreeId, port, event)
                        }
                        className="shrink-0 rounded bg-accent/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground hover:bg-accent"
                        title={t(
                          'bots.npmLauncher.openPortInBrowser',
                          'Open :{{port}} in Browser',
                          {
                            port
                          }
                        )}
                      >
                        :{port}
                      </button>
                    ))}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {primaryUrl !== null && isRunning ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            data-bot-npm-launcher-open-browser=""
                            className="h-6 gap-1 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
                            onClick={(event) =>
                              openNpmLauncherUrlInBrowser(entry.worktreeId, primaryUrl, event)
                            }
                          >
                            <ExternalLink className="size-3" />
                            <span>{t('bots.npmLauncher.openInBrowser', 'Open in Browser')}</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={4}>
                          {t('bots.npmLauncher.openUrlTooltip', 'Open {{url}}', {
                            url: primaryUrl
                          })}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}

                    {detectedLinks.length > 1 && isRunning ? (
                      <BotNpmLauncherLinksPopover
                        worktreeId={entry.worktreeId}
                        links={detectedLinks}
                      />
                    ) : null}

                    {entry.tabId ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            data-bot-npm-launcher-open-terminal=""
                            aria-label={t('bots.npmLauncher.openTerminal', 'Open Terminal')}
                            className="size-6 text-muted-foreground hover:text-foreground"
                            onClick={() => revealNpmLauncherTerminal(entry.worktreeId, entry.tabId)}
                          >
                            <Terminal className="size-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={4}>
                          {t('bots.npmLauncher.openTerminal', 'Open Terminal')}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}

                    {isRunning ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        data-bot-npm-launcher-row-stop=""
                        className="h-6 gap-1 px-1.5 text-[11px] text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => void stopScript(entry.worktreeId)}
                      >
                        <Square className="size-2.5 fill-current" />
                        <span>{t('bots.npmLauncher.stop', 'Stop')}</span>
                      </Button>
                    ) : (
                      <>
                        {worktree ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                data-bot-npm-launcher-row-restart=""
                                aria-label={t('bots.npmLauncher.restart', 'Start')}
                                className="size-6 text-muted-foreground hover:text-foreground"
                                onClick={() => void startScript(worktree)}
                              >
                                <Play className="size-3 fill-current" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top" sideOffset={4}>
                              {t('bots.npmLauncher.restart', 'Start')}
                            </TooltipContent>
                          </Tooltip>
                        ) : null}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              data-bot-npm-launcher-row-dismiss=""
                              aria-label={t('common.dismiss', 'Dismiss')}
                              className="size-6 text-muted-foreground hover:text-foreground"
                              onClick={() => dismissStatusBarEntry(entry.worktreeId)}
                            >
                              <X className="size-3" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={4}>
                            {t('common.dismiss', 'Dismiss')}
                          </TooltipContent>
                        </Tooltip>
                      </>
                    )}
                  </div>
                </div>
                {quickPreviewLinks.length > 0 ? (
                  <div
                    data-bot-npm-launcher-quick-links=""
                    className="flex min-w-0 flex-wrap items-center gap-1 border-t border-border/50 pt-1"
                  >
                    {quickPreviewLinks.map((link) => (
                      <Tooltip key={link.url}>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            data-bot-npm-launcher-quick-link=""
                            onClick={(event) =>
                              openNpmLauncherUrlInBrowser(entry.worktreeId, link.url, event)
                            }
                            className="inline-flex max-w-48 items-center gap-1 rounded bg-accent/60 px-1.5 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
                          >
                            <ExternalLink className="size-2.5 shrink-0 text-muted-foreground" />
                            <span className="truncate">{link.label}</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" sideOffset={4} className="max-w-md break-all">
                          {link.url}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                    {detectedLinks.length > quickPreviewLinks.length ? (
                      <span className="px-1 text-[10px] text-muted-foreground">
                        +{detectedLinks.length - quickPreviewLinks.length}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
