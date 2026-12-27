import React, { useEffect, useMemo, useState } from 'react'
import { Bot as BotIcon, FolderGit2, Trash2, Users } from 'lucide-react'
import { getSpaceNomiConfig, setSpaceNomiConfig } from '@/components/nomi/space-nomi-store'
import type { BotNomiConfig } from '../../../../../shared/bots/bot-nomi-config'
import { SpaceNomiSection } from './SpaceNomiSection'
import {
  DEFAULT_SPACE_ICON_ID,
  SPACE_ICON_OPTIONS,
  SpaceIcon,
  resolveSpaceIconId
} from './space-icons'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useBots } from '@/lib/bot-catalog'
import { useBotGroups } from '@/lib/bot-group-list'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { botSidebarEntryKey } from '@/components/bots/hosts/bot-sidebar-entry-keys'
import { cn } from '@/lib/class-names'
import { isRepoHidden } from '../../../../../shared/project/catalog/hidden-projects'
import { useTranslate } from '@/i18n/use-translate'
import {
  createSidebarSpace,
  deleteSidebarSpace,
  getBotLinkedRepoIds,
  updateSidebarSpace,
  useSidebarSpaces,
  type SidebarSpace
} from './sidebar-spaces-store'

type SpaceEditorDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingSpace: SidebarSpace | null
}

export function SpaceEditorDialog({
  open,
  onOpenChange,
  editingSpace
}: SpaceEditorDialogProps): React.JSX.Element {
  const t = useTranslate()
  const bots = useBots(open)
  const botGroups = useBotGroups(open)
  const repos = useAppStoreKey('repos')
  const { spaces } = useSidebarSpaces()

  const [name, setName] = useState('')
  const [icon, setIcon] = useState<string>(DEFAULT_SPACE_ICON_ID)
  const [selectedBotKeys, setSelectedBotKeys] = useState<Set<string>>(() => new Set())
  const [selectedRepoIds, setSelectedRepoIds] = useState<Set<string>>(() => new Set())
  const [nomiConfig, setNomiConfig] = useState<BotNomiConfig | null>(null)
  const [nomiExpanded, setNomiExpanded] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }
    if (editingSpace) {
      setName(editingSpace.name)
      setIcon(resolveSpaceIconId(editingSpace.icon))
      setSelectedBotKeys(new Set(editingSpace.botKeys))
      setSelectedRepoIds(new Set(editingSpace.repoIds))
      const existingNomi = getSpaceNomiConfig(editingSpace.id)
      setNomiConfig(existingNomi)
      setNomiExpanded(false)
    } else {
      setName('')
      setIcon(DEFAULT_SPACE_ICON_ID)
      setSelectedBotKeys(new Set())
      setSelectedRepoIds(new Set())
      setNomiConfig(null)
      setNomiExpanded(false)
    }
  }, [open, editingSpace])

  const botOptions = useMemo(() => {
    const items: { key: string; label: string; isGroup: boolean }[] = []
    for (const bot of bots) {
      items.push({
        key: botSidebarEntryKey(bot),
        label: bot.name,
        isGroup: false
      })
    }
    for (const group of botGroups) {
      items.push({
        key: botSidebarEntryKey(group),
        label: group.name,
        isGroup: true
      })
    }
    return items
  }, [bots, botGroups])

  const visibleRepos = useMemo(() => repos.filter((repo) => !isRepoHidden(repo)), [repos])

  const toggleBot = (key: string): void => {
    const nextBots = new Set(selectedBotKeys)
    const removing = nextBots.has(key)
    if (removing) {
      nextBots.delete(key)
    } else {
      nextBots.add(key)
    }
    setSelectedBotKeys(nextBots)

    const linkedRepoIds = getBotLinkedRepoIds(key)
    if (linkedRepoIds.length === 0) {
      return
    }
    setSelectedRepoIds((prev) => {
      const nextRepos = new Set(prev)
      if (!removing) {
        for (const id of linkedRepoIds) {
          nextRepos.add(id)
        }
      } else {
        const stillNeeded = new Set(Array.from(nextBots).flatMap(getBotLinkedRepoIds))
        for (const id of linkedRepoIds) {
          if (!stillNeeded.has(id)) {
            nextRepos.delete(id)
          }
        }
      }
      return nextRepos
    })
  }

  const toggleRepo = (repoId: string): void => {
    setSelectedRepoIds((prev) => {
      const next = new Set(prev)
      if (next.has(repoId)) {
        next.delete(repoId)
      } else {
        next.add(repoId)
      }
      return next
    })
  }

  const trimmedName = name.trim()
  const canSubmit = trimmedName.length > 0

  const handleSubmit = (event: React.FormEvent): void => {
    event.preventDefault()
    if (!canSubmit) {
      return
    }
    if (editingSpace) {
      updateSidebarSpace(editingSpace.id, {
        name: trimmedName,
        icon,
        botKeys: Array.from(selectedBotKeys),
        repoIds: Array.from(selectedRepoIds)
      })
      setSpaceNomiConfig(editingSpace.id, nomiConfig)
    } else {
      const created = createSidebarSpace({
        name: trimmedName,
        icon,
        botKeys: Array.from(selectedBotKeys),
        repoIds: Array.from(selectedRepoIds),
        activate: true
      })
      if (nomiConfig) {
        setSpaceNomiConfig(created.id, nomiConfig)
      }
    }
    onOpenChange(false)
  }

  const handleDelete = (): void => {
    if (!editingSpace) {
      return
    }
    deleteSidebarSpace(editingSpace.id)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {editingSpace
                ? t('sidebar.spaces.editTitle', 'Edit Space')
                : t('sidebar.spaces.newTitle', 'New Space')}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-3 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                {t('sidebar.spaces.nameAndIcon', 'Name & Icon')}
              </label>
              <div className="flex items-center gap-2">
                <div
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 text-foreground"
                >
                  <SpaceIcon icon={icon} className="size-4" />
                </div>
                <Input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('sidebar.spaces.namePlaceholder', 'e.g. Work, Personal, Research')}
                  className="h-8 flex-1 text-sm"
                />
              </div>
              <div className="grid grid-cols-10 gap-1 pt-1">
                {SPACE_ICON_OPTIONS.map((preset) => {
                  const selected = resolveSpaceIconId(icon) === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setIcon(preset.id)}
                      title={preset.label}
                      aria-label={`Select icon ${preset.label}`}
                      aria-pressed={selected}
                      className={cn(
                        'flex size-8 items-center justify-center rounded-md transition-colors',
                        selected
                          ? 'bg-accent text-foreground ring-1 ring-ring/60'
                          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                      )}
                    >
                      <preset.Icon className="size-4" strokeWidth={selected ? 2.1 : 1.85} />
                    </button>
                  )
                })}
              </div>
            </div>

            {(botOptions.length > 0 || visibleRepos.length > 0) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    {t('sidebar.spaces.itemsLabel', 'Included Bots & Projects')}
                  </span>
                  <span className="text-2xs text-muted-foreground">
                    {selectedBotKeys.size + selectedRepoIds.size}{' '}
                    {t('sidebar.spaces.selectedCount', 'selected')}
                  </span>
                </div>
                <div className="worktree-sidebar-scrollbar max-h-52 space-y-2.5 overflow-y-auto rounded-lg border border-border bg-background/50 p-2">
                  {botOptions.length > 0 && (
                    <div className="space-y-1">
                      <div className="px-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t('sidebar.spaces.botsGroup', 'Bots')}
                      </div>
                      {botOptions.map((item) => {
                        const checked = selectedBotKeys.has(item.key)
                        const otherSpaces = spaces.filter(
                          (s) => s.id !== editingSpace?.id && s.botKeys.includes(item.key)
                        )
                        return (
                          <label
                            key={item.key}
                            className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-[13px] hover:bg-accent/60"
                          >
                            <Checkbox
                              size="sm"
                              checked={checked}
                              onCheckedChange={() => toggleBot(item.key)}
                            />
                            {item.isGroup ? (
                              <Users className="size-3.5 shrink-0 text-muted-foreground" />
                            ) : (
                              <BotIcon className="size-3.5 shrink-0 text-muted-foreground" />
                            )}
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {otherSpaces.length > 0 ? (
                              <span
                                className="inline-flex shrink-0 items-center gap-1 text-muted-foreground"
                                title={otherSpaces.map((s) => s.name).join(', ')}
                              >
                                {otherSpaces.map((s) => (
                                  <SpaceIcon key={s.id} icon={s.icon} className="size-3" />
                                ))}
                              </span>
                            ) : null}
                          </label>
                        )
                      })}
                    </div>
                  )}

                  {visibleRepos.length > 0 && (
                    <div className="space-y-1">
                      <div className="px-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t('sidebar.spaces.projectsGroup', 'Projects')}
                      </div>
                      {visibleRepos.map((repo) => {
                        const checked = selectedRepoIds.has(repo.id)
                        const otherSpaces = spaces.filter(
                          (s) => s.id !== editingSpace?.id && s.repoIds.includes(repo.id)
                        )
                        return (
                          <label
                            key={repo.id}
                            className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-[13px] hover:bg-accent/60"
                          >
                            <Checkbox
                              size="sm"
                              checked={checked}
                              onCheckedChange={() => toggleRepo(repo.id)}
                            />
                            <FolderGit2 className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="min-w-0 flex-1 truncate">{repo.displayName}</span>
                            {otherSpaces.length > 0 ? (
                              <span
                                className="inline-flex shrink-0 items-center gap-1 text-muted-foreground"
                                title={otherSpaces.map((s) => s.name).join(', ')}
                              >
                                {otherSpaces.map((s) => (
                                  <SpaceIcon key={s.id} icon={s.icon} className="size-3" />
                                ))}
                              </span>
                            ) : null}
                          </label>
                        )
                      })}
                    </div>
                  )}
                </div>
                <p className="text-2xs text-muted-foreground">
                  {t('sidebar.spaces.unassignedHint', '未归属任何空间的项目将显示在「未归类」中')}
                </p>
              </div>
            )}

            <SpaceNomiSection
              nomiConfig={nomiConfig}
              expanded={nomiExpanded}
              onToggleExpanded={() => setNomiExpanded((prev) => !prev)}
              onChange={setNomiConfig}
            />
          </div>

          <DialogFooter className="mt-4 flex items-center justify-between sm:justify-between">
            <div>
              {editingSpace ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDelete}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                  {t('sidebar.spaces.delete', 'Delete')}
                </Button>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5">
              <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
                {t('common.cancel', 'Cancel')}
              </Button>
              <Button type="submit" size="sm" disabled={!canSubmit}>
                {editingSpace
                  ? t('common.save', 'Save')
                  : t('sidebar.spaces.create', 'Create Space')}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
