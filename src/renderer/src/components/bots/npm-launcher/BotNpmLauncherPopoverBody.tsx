import { FolderGit2, Loader2, Play, RefreshCw, Square, Terminal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import {
  formatShortBranchName,
  type PackageManagerKind
} from '../../../../../shared/bots/worktree-npm-scripts'
import type { Worktree } from '../../../../../shared/worktree/types'
import type { BotLauncherWorktreeOption } from './bot-npm-launcher-worktrees'
import type { WorktreeNpmLauncherEntry } from './bot-npm-launcher-actions'

const PACKAGE_MANAGERS: readonly PackageManagerKind[] = ['npm', 'pnpm', 'yarn', 'bun']

export function BotNpmLauncherPopoverBody(props: {
  worktreeOptions: readonly BotLauncherWorktreeOption[]
  byWorktreeId: Readonly<Record<string, WorktreeNpmLauncherEntry>>
  activeOption: BotLauncherWorktreeOption | null
  activeEntry: WorktreeNpmLauncherEntry | null
  activePm: PackageManagerKind
  onSelectWorktree: (worktreeId: string) => void
  onSelectPm: (worktreeId: string, pm: PackageManagerKind) => void
  onSelectScript: (worktreeId: string, scriptName: string) => void
  onReloadScripts: (worktree: Worktree) => void
  onStart: (worktree: Worktree) => void
  onStop: (worktreeId: string) => void
  onSelectOpenChange?: (open: boolean) => void
}): React.JSX.Element {
  const t = useTranslate()
  const {
    worktreeOptions,
    byWorktreeId,
    activeOption,
    activeEntry,
    activePm,
    onSelectWorktree,
    onSelectPm,
    onSelectScript,
    onReloadScripts,
    onStart,
    onStop,
    onSelectOpenChange
  } = props
  const activeWorktree = activeOption?.worktree ?? null
  const scriptEntries = activeEntry ? Object.entries(activeEntry.scripts) : []
  const isRunning = activeEntry?.status === 'running' || activeEntry?.status === 'starting'
  const isStarting = activeEntry?.status === 'starting'
  const selectedScriptCmd =
    activeEntry?.selectedScript && activeEntry.scripts[activeEntry.selectedScript]
      ? activeEntry.scripts[activeEntry.selectedScript]
      : null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Terminal className="size-3.5 text-muted-foreground" />
          <span>{t('bots.npmLauncher.title', 'Worktree Scripts')}</span>
        </div>
        {activeWorktree ? (
          <Select
            value={activePm}
            disabled={isRunning}
            onOpenChange={onSelectOpenChange}
            onValueChange={(value) => onSelectPm(activeWorktree.id, value as PackageManagerKind)}
          >
            <SelectTrigger
              size="xs"
              density="compact"
              aria-label={t('bots.npmLauncher.packageManagerLabel', 'Package manager')}
              data-bot-npm-launcher-pm-select=""
              className="h-6 gap-1 px-2 font-mono text-[11px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end" className="min-w-[6.5rem]">
              {PACKAGE_MANAGERS.map((pm) => (
                <SelectItem key={pm} value={pm} className="font-mono text-xs">
                  {pm}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-medium text-muted-foreground">
          {t('bots.npmLauncher.worktreeLabel', 'Worktree')}
        </label>
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <Select
                value={activeWorktree?.id ?? ''}
                onOpenChange={onSelectOpenChange}
                onValueChange={onSelectWorktree}
              >
                <SelectTrigger
                  size="sm"
                  density="compact"
                  aria-label={t('bots.npmLauncher.worktreeLabel', 'Worktree')}
                  data-bot-npm-launcher-worktree-select=""
                  className="w-full justify-between px-2.5 text-xs"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <FolderGit2 className="size-3.5 shrink-0 text-muted-foreground" />
                    {activeOption ? (
                      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span className="truncate font-medium text-foreground">
                          {formatShortBranchName(
                            activeOption.worktree.branch,
                            activeOption.worktree.displayName
                          )}
                        </span>
                        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {activeOption.repoName}
                        </span>
                      </div>
                    ) : (
                      <SelectValue />
                    )}
                  </div>
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="w-[20.5rem]">
                  {worktreeOptions.map((opt) => {
                    const entry = byWorktreeId[opt.worktree.id]
                    const branchLabel = formatShortBranchName(
                      opt.worktree.branch,
                      opt.worktree.displayName
                    )
                    const runningPort =
                      entry?.status === 'running'
                        ? (entry.detectedPorts[0] ?? entry.allocatedPort ?? null)
                        : null
                    return (
                      <Tooltip key={opt.worktree.id}>
                        <TooltipTrigger asChild>
                          <SelectItem value={opt.worktree.id} className="py-1.5 pr-7 text-xs">
                            <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                              <span className="truncate font-medium text-foreground">
                                {branchLabel}
                              </span>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {runningPort !== null ? (
                                  <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                                    :{runningPort}
                                  </span>
                                ) : null}
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                  {opt.repoName}
                                </span>
                              </div>
                            </div>
                          </SelectItem>
                        </TooltipTrigger>
                        <TooltipContent side="right" sideOffset={6} className="max-w-xs break-all">
                          {opt.worktree.path}
                        </TooltipContent>
                      </Tooltip>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
          </TooltipTrigger>
          {activeWorktree ? (
            <TooltipContent side="top" sideOffset={4} className="max-w-xs break-all">
              {activeWorktree.path}
            </TooltipContent>
          ) : null}
        </Tooltip>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-medium text-muted-foreground">
            {t('bots.npmLauncher.scriptLabel', 'Script')}
          </label>
          {activeWorktree ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => onReloadScripts(activeWorktree)}
                  aria-label={t('bots.npmLauncher.reloadScripts', 'Reload package.json')}
                  className="size-5 text-muted-foreground hover:text-foreground"
                >
                  <RefreshCw
                    className={cn('size-3', activeEntry?.loadingScripts && 'animate-spin')}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={4}>
                {t('bots.npmLauncher.reloadScripts', 'Reload package.json')}
              </TooltipContent>
            </Tooltip>
          ) : null}
        </div>

        {activeEntry?.loadingScripts ? (
          <div className="flex h-8 items-center gap-2 rounded-md border border-border px-2.5 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" />
            <span>{t('bots.npmLauncher.loading', 'Reading package.json...')}</span>
          </div>
        ) : activeEntry?.loadError || scriptEntries.length === 0 ? (
          <div className="rounded-md border border-dashed border-border px-2.5 py-2 text-xs text-muted-foreground">
            {activeEntry?.loadError
              ? t('bots.npmLauncher.noPackageJson', 'No readable package.json in this worktree')
              : t('bots.npmLauncher.noScripts', 'No scripts defined in package.json')}
          </div>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <Select
                  value={activeEntry?.selectedScript ?? ''}
                  disabled={isRunning}
                  onOpenChange={onSelectOpenChange}
                  onValueChange={(value) => {
                    if (activeWorktree) {
                      onSelectScript(activeWorktree.id, value)
                    }
                  }}
                >
                  <SelectTrigger
                    size="sm"
                    density="compact"
                    aria-label={t('bots.npmLauncher.scriptLabel', 'Script')}
                    data-bot-npm-launcher-script-select=""
                    className="w-full justify-between px-2.5 text-xs"
                  >
                    {activeEntry?.selectedScript ? (
                      <span className="truncate font-medium text-foreground">
                        {activeEntry.selectedScript}
                      </span>
                    ) : (
                      <SelectValue />
                    )}
                  </SelectTrigger>
                  <SelectContent position="popper" align="start" className="w-[20.5rem]">
                    {scriptEntries.map(([name, cmd]) => (
                      <SelectItem key={name} value={name} className="py-1.5 pr-7 text-xs">
                        <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                          <span className="shrink-0 font-medium text-foreground">{name}</span>
                          <span className="truncate font-mono text-[11px] text-muted-foreground">
                            {cmd}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </TooltipTrigger>
            {selectedScriptCmd ? (
              <TooltipContent
                side="top"
                sideOffset={4}
                className="max-w-xs break-all font-mono text-[11px]"
              >
                {selectedScriptCmd}
              </TooltipContent>
            ) : null}
          </Tooltip>
        )}
      </div>

      {activeEntry?.error ? (
        <p className="truncate text-[11px] text-destructive" title={activeEntry.error}>
          {activeEntry.error}
        </p>
      ) : null}

      <div className="flex items-center justify-end gap-2 pt-0.5">
        {isRunning && activeWorktree ? (
          <Button
            type="button"
            variant="destructive"
            size="xs"
            data-bot-npm-launcher-stop=""
            className="gap-1.5 px-2.5"
            onClick={() => onStop(activeWorktree.id)}
          >
            <Square className="size-3 fill-current" />
            <span>{t('bots.npmLauncher.stop', 'Stop')}</span>
          </Button>
        ) : (
          <Button
            type="button"
            size="xs"
            data-bot-npm-launcher-start=""
            disabled={
              !activeWorktree ||
              !activeEntry?.selectedScript ||
              activeEntry.loadingScripts ||
              isStarting
            }
            className="gap-1.5 px-2.5"
            onClick={() => {
              if (activeWorktree) {
                onStart(activeWorktree)
              }
            }}
          >
            {isStarting ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Play className="size-3 fill-current" />
            )}
            <span>{t('bots.npmLauncher.start', 'Start')}</span>
          </Button>
        )}
      </div>
    </div>
  )
}
