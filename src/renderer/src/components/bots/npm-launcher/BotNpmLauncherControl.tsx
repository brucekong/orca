import { useEffect, useRef, useState } from 'react'
import { Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import type { PackageManagerKind } from '../../../../../shared/bots/worktree-npm-scripts'
import type { Bot } from '../../../../../shared/bot-types'
import { useBotLauncherWorktrees } from './bot-npm-launcher-worktrees'
import { useBotNpmLauncherStore } from './bot-npm-launcher-store'
import { BotNpmLauncherPopoverBody } from './BotNpmLauncherPopoverBody'

export function BotNpmLauncherControl({ bot }: { bot: Bot }): React.JSX.Element | null {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const selectOpenRef = useRef(false)
  const selectGraceTimerRef = useRef<number | null>(null)
  const worktreeOptions = useBotLauncherWorktrees(bot)
  const botKey = `${bot.hostId}:${bot.id}`

  const byWorktreeId = useBotNpmLauncherStore((s) => s.byWorktreeId)
  const selectedWorktreeId = useBotNpmLauncherStore(
    (s) => s.selectedWorktreeIdByBotKey[botKey] ?? null
  )
  const rememberedPmByWorktreeId = useBotNpmLauncherStore((s) => s.packageManagerByWorktreeId)
  const selectWorktree = useBotNpmLauncherStore((s) => s.selectWorktree)
  const loadWorktreeScripts = useBotNpmLauncherStore((s) => s.loadWorktreeScripts)
  const setPackageManager = useBotNpmLauncherStore((s) => s.setPackageManager)
  const setSelectedScript = useBotNpmLauncherStore((s) => s.setSelectedScript)
  const startScript = useBotNpmLauncherStore((s) => s.startScript)
  const stopScript = useBotNpmLauncherStore((s) => s.stopScript)

  const activeOption =
    worktreeOptions.find((opt) => opt.worktree.id === selectedWorktreeId) ??
    worktreeOptions[0] ??
    null
  const activeWorktree = activeOption?.worktree ?? null
  const activeEntry = activeWorktree ? (byWorktreeId[activeWorktree.id] ?? null) : null
  const activePm: PackageManagerKind =
    (activeWorktree ? rememberedPmByWorktreeId[activeWorktree.id] : undefined) ??
    activeEntry?.packageManager ??
    'npm'

  const runningCount = worktreeOptions.filter((opt) => {
    const status = byWorktreeId[opt.worktree.id]?.status
    return status === 'running' || status === 'starting'
  }).length

  useEffect(() => {
    if (open && activeWorktree) {
      void loadWorktreeScripts(activeWorktree)
    }
  }, [open, activeWorktree, loadWorktreeScripts])

  if (worktreeOptions.length === 0) {
    return null
  }

  const triggerLabel = t('bots.npmLauncher.trigger', 'Scripts')

  const handleSelectOpenChange = (isSelectOpen: boolean): void => {
    if (selectGraceTimerRef.current !== null) {
      window.clearTimeout(selectGraceTimerRef.current)
      selectGraceTimerRef.current = null
    }
    if (isSelectOpen) {
      selectOpenRef.current = true
    } else {
      selectGraceTimerRef.current = window.setTimeout(() => {
        selectOpenRef.current = false
        selectGraceTimerRef.current = null
      }, 150)
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next && selectOpenRef.current) {
          return
        }
        setOpen(next)
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              data-bot-npm-launcher-trigger=""
              aria-label={triggerLabel}
              className="gap-1.5 text-muted-foreground hover:text-foreground data-[state=open]:bg-accent data-[state=open]:text-foreground"
            >
              <Terminal className="size-3.5 shrink-0" />
              <span data-composer-label="">{triggerLabel}</span>
              {runningCount > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-emerald-600 dark:text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  {runningCount}
                </span>
              ) : null}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={4}>
          {t('bots.npmLauncher.tooltip', 'Run package.json scripts per worktree')}
        </TooltipContent>
      </Tooltip>

      <PopoverContent
        align="start"
        side="top"
        sideOffset={8}
        collisionPadding={8}
        className="w-[22rem] max-w-(--radix-popover-content-available-width) p-3"
        data-bot-npm-launcher-popover=""
        onInteractOutside={(event) => {
          const target = event.target as HTMLElement | null
          if (
            target?.closest('[data-slot="select-content"]') ||
            document.querySelector('[data-slot="select-content"]')
          ) {
            event.preventDefault()
          }
        }}
        onFocusOutside={(event) => {
          const target = event.target as HTMLElement | null
          if (
            target?.closest('[data-slot="select-content"]') ||
            document.querySelector('[data-slot="select-content"]')
          ) {
            event.preventDefault()
          }
        }}
      >
        <BotNpmLauncherPopoverBody
          worktreeOptions={worktreeOptions}
          byWorktreeId={byWorktreeId}
          activeOption={activeOption}
          activeEntry={activeEntry}
          activePm={activePm}
          onSelectWorktree={(nextId) => {
            selectWorktree(botKey, nextId)
            const nextOpt = worktreeOptions.find((opt) => opt.worktree.id === nextId)
            if (nextOpt) {
              void loadWorktreeScripts(nextOpt.worktree)
            }
          }}
          onSelectPm={setPackageManager}
          onSelectScript={setSelectedScript}
          onReloadScripts={(worktree) => void loadWorktreeScripts(worktree, true)}
          onStart={(worktree) => void startScript(worktree)}
          onStop={(worktreeId) => void stopScript(worktreeId)}
          onSelectOpenChange={handleSelectOpenChange}
        />
      </PopoverContent>
    </Popover>
  )
}
