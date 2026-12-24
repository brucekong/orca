import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Copy, Link2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import { openNpmLauncherUrlInBrowser, type DetectedLauncherLink } from './bot-npm-launcher-actions'

const AUTH_TAG = '含登录态'

export function BotNpmLauncherLinksPopover({
  worktreeId,
  links
}: {
  worktreeId: string
  links: readonly DetectedLauncherLink[]
}): React.JSX.Element {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [authOnly, setAuthOnly] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const hasAuthLinks = useMemo(
    () => links.some((link) => link.label.includes(AUTH_TAG) || link.url.includes(AUTH_TAG)),
    [links]
  )

  const filteredLinks = useMemo(() => {
    const trimmedQuery = query.trim().toLowerCase()
    return links.filter((link) => {
      if (authOnly && !link.label.includes(AUTH_TAG) && !link.url.includes(AUTH_TAG)) {
        return false
      }
      if (!trimmedQuery) {
        return true
      }
      return (
        link.label.toLowerCase().includes(trimmedQuery) ||
        link.url.toLowerCase().includes(trimmedQuery)
      )
    })
  }, [links, query, authOnly])

  const handleCopy = async (url: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedUrl((prev) => (prev === url ? null : prev))
        copyTimerRef.current = null
      }, 1500)
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          setQuery('')
          setAuthOnly(false)
        }
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              data-bot-npm-launcher-links-trigger=""
            >
              <Link2 className="size-3 text-primary" />
              <span>
                {t('bots.npmLauncher.linksCount', 'Links ({{count}})', { count: links.length })}
              </span>
              <ChevronDown className="size-3 opacity-70" />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={4}>
          {t('bots.npmLauncher.linksTooltip', 'Choose a detected URL to open or copy')}
        </TooltipContent>
      </Tooltip>

      <PopoverContent
        align="end"
        side="top"
        sideOffset={8}
        collisionPadding={8}
        data-bot-npm-launcher-links-popover=""
        className="popover-wheel-scroll w-[23rem] max-w-(--radix-popover-content-available-width) p-2"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('bots.npmLauncher.filterLinks', 'Filter links...')}
                density="compact"
                data-bot-npm-launcher-links-filter=""
                className="h-7 pl-6.5 text-xs"
              />
            </div>
            {hasAuthLinks ? (
              <Button
                type="button"
                variant={authOnly ? 'secondary' : 'ghost'}
                size="xs"
                data-bot-npm-launcher-links-auth-filter=""
                className={cn(
                  'h-7 shrink-0 px-2 text-[11px]',
                  authOnly
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                onClick={() => setAuthOnly((prev) => !prev)}
              >
                {AUTH_TAG}
              </Button>
            ) : null}
          </div>

          <div
            data-bot-npm-launcher-links-list=""
            className="flex max-h-72 flex-col gap-0.5 overflow-y-auto pr-0.5"
          >
            {filteredLinks.length === 0 ? (
              <div className="py-4 text-center text-xs text-muted-foreground">
                {t('bots.npmLauncher.noMatchingLinks', 'No matching links')}
              </div>
            ) : (
              filteredLinks.map((link) => {
                const isCopied = copiedUrl === link.url
                return (
                  <div
                    key={link.url}
                    data-bot-npm-launcher-link-item=""
                    className="group flex items-center gap-1 rounded-md px-1.5 py-1 hover:bg-accent/70"
                  >
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 flex-col items-start text-left"
                      onClick={(event) => {
                        openNpmLauncherUrlInBrowser(worktreeId, link.url, event)
                        setOpen(false)
                      }}
                    >
                      <span className="w-full truncate text-xs font-medium text-foreground">
                        {link.label}
                      </span>
                      <span className="w-full truncate font-mono text-[11px] text-muted-foreground">
                        {link.url}
                      </span>
                    </button>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          data-bot-npm-launcher-link-copy=""
                          aria-label={t('bots.npmLauncher.copyUrl', 'Copy URL')}
                          className="size-6 shrink-0 text-muted-foreground opacity-70 hover:text-foreground group-hover:opacity-100"
                          onClick={(event) => {
                            event.stopPropagation()
                            void handleCopy(link.url)
                          }}
                        >
                          {isCopied ? (
                            <Check className="size-3 text-emerald-500" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="left" sideOffset={4}>
                        {isCopied
                          ? t('common.copied', 'Copied')
                          : t('bots.npmLauncher.copyUrl', 'Copy URL')}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
