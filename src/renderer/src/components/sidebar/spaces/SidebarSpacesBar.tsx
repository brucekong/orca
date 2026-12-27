import React, { useEffect, useState } from 'react'
import { Inbox, Pencil, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { botSidebarEntryKey } from '@/components/bots/hosts/bot-sidebar-entry-keys'
import { Button } from '@/components/ui/button'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from '@/components/ui/context-menu'
import { NomiRolePickerPanel } from '@/components/nomi/NomiRolePickerPanel'
import type { NomiAvatarHatId } from '@/components/nomi/nomi-avatar-data'
import { setSpaceNomiConfig, useSpaceNomiConfig } from '@/components/nomi/space-nomi-store'
import { DEFAULT_BOT_NOMI_CONFIG } from '../../../../../shared/bots/bot-nomi-config'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { isRepoHidden } from '../../../../../shared/project/catalog/hidden-projects'
import { useBots } from '@/lib/bot-catalog'
import { useBotGroups } from '@/lib/bot-group-list'
import { usePanelSidebarSpace } from './sidebar-space-panel-context'
import { SidebarBotsEmptyState } from '@/components/bots/sidebar/SidebarBotsEmptyState'
import { SpaceEditorDialog } from './SpaceEditorDialog'
import { SpaceIcon } from './space-icons'
import { useSpaceBarReorder } from './use-space-bar-reorder'
import {
  ALL_SPACE_ID,
  deleteSidebarSpace,
  recordActiveTargetForCurrentSpace,
  setActiveSidebarSpace,
  useSidebarSpaces,
  type SidebarSpace
} from './sidebar-spaces-store'

// Event hook so empty-state or context-menu callers can open the Space editor cleanly.
const OPEN_SPACE_EDITOR_EVENT = 'orca:open-space-editor'

export function requestOpenSpaceEditor(spaceId?: string | null): void {
  window.dispatchEvent(
    new CustomEvent(OPEN_SPACE_EDITOR_EVENT, { detail: { spaceId: spaceId ?? null } })
  )
}

export function BotSpaceEmptyHint({
  space,
  empty,
  hasAnyBots,
  onNew
}: {
  space: boolean
  empty: boolean
  hasAnyBots?: boolean
  onNew: () => void
}): React.JSX.Element | null {
  const t = useTranslate()
  const activeSpace = usePanelSidebarSpace()
  if (space && activeSpace !== null) {
    return (
      <div className="px-2.5 py-1.5 text-xs text-muted-foreground">
        {t('sidebar.spaces.noBotsInSpace', 'No bots in this space')}
      </div>
    )
  }
  if (space && activeSpace === null && hasAnyBots) {
    return (
      <div className="px-2.5 py-1.5 text-xs text-muted-foreground">
        {t('sidebar.spaces.allBotsAssigned', '全部 Bot 已归类')}
      </div>
    )
  }
  return empty ? <SidebarBotsEmptyState onNewBot={onNew} /> : null
}

export function UnassignedWorktreeEmptyState(): React.JSX.Element {
  const t = useTranslate()
  const { spaces } = useSidebarSpaces()
  const bots = useBots(true)
  const botGroups = useBotGroups(true)
  const assignedBotKeys = new Set(spaces.flatMap((s) => s.botKeys))
  const hasUnassignedBots =
    bots.some((b) => !assignedBotKeys.has(botSidebarEntryKey(b))) ||
    botGroups.some((g) => !assignedBotKeys.has(botSidebarEntryKey(g)))

  return (
    <div
      data-worktree-sidebar-container
      className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-6 text-center"
    >
      <Inbox className="size-4 text-muted-foreground/70" />
      <p className="text-xs text-muted-foreground">
        {hasUnassignedBots
          ? t('sidebar.spaces.allProjectsAssigned', '全部项目已归类')
          : t('sidebar.spaces.allAssigned', '全部 Bot 与项目已归类')}
      </p>
    </div>
  )
}

export function WorktreeSpaceEmptyState({
  space,
  onAssign
}: {
  space: SidebarSpace
  onAssign: () => void
}): React.JSX.Element {
  return (
    <div
      data-worktree-sidebar-container
      className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-6 text-center"
    >
      <p className="text-xs text-muted-foreground">No projects in {space.name}</p>
      <button
        type="button"
        onClick={onAssign}
        className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
      >
        Assign items…
      </button>
    </div>
  )
}

export function renderWorktreeSpaceEmptyState({
  isMainScoped,
  hasFilters,
  activeSpace,
  hasVisibleRepos
}: {
  isMainScoped: boolean
  hasFilters: boolean
  activeSpace: SidebarSpace | null
  hasVisibleRepos: boolean
}): React.JSX.Element | null {
  if (!isMainScoped || hasFilters) {
    return null
  }
  if (activeSpace && activeSpace.repoIds.length === 0) {
    return (
      <WorktreeSpaceEmptyState
        space={activeSpace}
        onAssign={() => requestOpenSpaceEditor(activeSpace.id)}
      />
    )
  }
  if (activeSpace === null && hasVisibleRepos) {
    return <UnassignedWorktreeEmptyState />
  }
  return null
}

export const SidebarSpacesBar = React.memo(function SidebarSpacesBar(): React.JSX.Element {
  const t = useTranslate()
  const { spaces, activeSpaceId } = useSidebarSpaces()
  const bots = useBots(true)
  const botGroups = useBotGroups(true)
  const repos = useAppStoreKey('repos')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSpace, setEditingSpace] = useState<SidebarSpace | null>(null)
  const {
    dragState,
    scrollContainerRef,
    setSpaceButtonRef,
    handleSpacePointerDown,
    consumeSuppressedClick
  } = useSpaceBarReorder(spaces)

  useEffect(() => {
    recordActiveTargetForCurrentSpace()
  }, [activeSpaceId])

  useEffect(() => {
    const onRequestOpen = (event: Event): void => {
      const detail = (event as CustomEvent<{ spaceId?: string | null }>).detail
      const targetId = detail?.spaceId
      const found = targetId ? (spaces.find((s) => s.id === targetId) ?? null) : null
      setEditingSpace(found)
      setDialogOpen(true)
    }
    window.addEventListener(OPEN_SPACE_EDITOR_EVENT, onRequestOpen)
    return () => window.removeEventListener(OPEN_SPACE_EDITOR_EVENT, onRequestOpen)
  }, [spaces])

  const openCreate = (): void => {
    setEditingSpace(null)
    setDialogOpen(true)
  }

  const openEdit = (space: SidebarSpace): void => {
    setEditingSpace(space)
    setDialogOpen(true)
  }

  const assignedBotKeys = new Set(spaces.flatMap((s) => s.botKeys))
  const assignedRepoIds = new Set(spaces.flatMap((s) => s.repoIds))
  const unassignedCount =
    bots.filter((b) => !assignedBotKeys.has(botSidebarEntryKey(b))).length +
    botGroups.filter((g) => !assignedBotKeys.has(botSidebarEntryKey(g))).length +
    repos.filter((r) => !isRepoHidden(r) && !assignedRepoIds.has(r.id)).length

  return (
    <>
      <div
        data-sidebar-spaces-bar=""
        className={cn(
          'flex items-center gap-1.5 border-t border-worktree-sidebar-border px-2 py-1.5 [-webkit-app-region:no-drag]',
          dragState && 'cursor-grabbing'
        )}
      >
        <div
          ref={scrollContainerRef}
          data-spaces-bar-scroll=""
          className="relative flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                data-space-id={ALL_SPACE_ID}
                data-space-active={activeSpaceId === ALL_SPACE_ID ? 'true' : undefined}
                aria-label={t('sidebar.spaces.unassigned', '未归类')}
                aria-pressed={activeSpaceId === ALL_SPACE_ID}
                onClick={() => setActiveSidebarSpace(ALL_SPACE_ID, { restoreTarget: 'on-settle' })}
                className={cn(
                  'relative flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg text-xs transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  spaces.length === 0 ? 'px-2' : 'w-7',
                  activeSpaceId === ALL_SPACE_ID
                    ? 'bg-worktree-sidebar-foreground/14 text-worktree-sidebar-foreground shadow-sm ring-1 ring-inset ring-worktree-sidebar-foreground/30'
                    : 'text-worktree-sidebar-foreground/70 hover:bg-worktree-sidebar-accent hover:text-worktree-sidebar-foreground'
                )}
              >
                <Inbox
                  className="size-[14px] shrink-0"
                  strokeWidth={activeSpaceId === ALL_SPACE_ID ? 2.1 : 1.85}
                />
                {spaces.length === 0 ? (
                  <span className="text-2xs font-medium">
                    {t('sidebar.spaces.unassigned', '未归类')}
                  </span>
                ) : null}
                {activeSpaceId === ALL_SPACE_ID ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[2px] left-1/2 h-[2px] w-3.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_6px_color-mix(in_oklab,var(--primary)_65%,transparent)]"
                  />
                ) : null}
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={4}>
              {t('sidebar.spaces.unassigned', '未归类')} · {unassignedCount}
            </TooltipContent>
          </Tooltip>

          {spaces.map((space, index) => {
            const isActive = activeSpaceId === space.id
            const isDragging = dragState?.draggedId === space.id
            const itemCount = space.botKeys.length + space.repoIds.length
            return (
              <ContextMenu key={space.id}>
                <Tooltip open={dragState ? false : undefined}>
                  <ContextMenuTrigger asChild>
                    <TooltipTrigger asChild>
                      <button
                        ref={(node) => setSpaceButtonRef(space.id, node)}
                        type="button"
                        data-space-id={space.id}
                        data-space-active={isActive ? 'true' : undefined}
                        data-space-dragging={isDragging ? 'true' : undefined}
                        aria-label={space.name}
                        aria-pressed={isActive}
                        onPointerDown={(event) => handleSpacePointerDown(event, space.id, index)}
                        onClick={() => {
                          if (consumeSuppressedClick(space.id)) {
                            return
                          }
                          setActiveSidebarSpace(space.id, { restoreTarget: 'on-settle' })
                        }}
                        className={cn(
                          'relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          isActive
                            ? 'bg-worktree-sidebar-foreground/14 text-worktree-sidebar-foreground shadow-sm ring-1 ring-inset ring-worktree-sidebar-foreground/30'
                            : 'text-worktree-sidebar-foreground/70 hover:bg-worktree-sidebar-accent hover:text-worktree-sidebar-foreground',
                          isDragging && 'scale-95 cursor-grabbing opacity-45'
                        )}
                      >
                        <SpaceIcon
                          icon={space.icon}
                          strokeWidth={isActive ? 2.1 : 1.85}
                          className={cn(
                            'size-[14px] shrink-0 transition-transform',
                            isActive && 'scale-105'
                          )}
                        />
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-[2px] left-1/2 h-[2px] w-3.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_6px_color-mix(in_oklab,var(--primary)_65%,transparent)]"
                          />
                        ) : null}
                      </button>
                    </TooltipTrigger>
                  </ContextMenuTrigger>
                  <TooltipContent side="top" sideOffset={4}>
                    {space.name} · {itemCount}
                  </TooltipContent>
                </Tooltip>
                <ContextMenuContent className="w-48">
                  <ContextMenuItem onSelect={() => openEdit(space)}>
                    <Pencil className="size-3.5" />
                    {t('sidebar.spaces.editSpace', 'Edit Space…')}
                  </ContextMenuItem>
                  <SpaceNomiContextMenuSub spaceId={space.id} />
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    variant="destructive"
                    onSelect={() => deleteSidebarSpace(space.id)}
                  >
                    <Trash2 className="size-3.5" />
                    {t('sidebar.spaces.deleteSpace', 'Delete Space')}
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            )
          })}
          {dragState && dragState.indicatorLeft !== null ? (
            <span
              aria-hidden="true"
              data-space-drop-indicator=""
              style={{ left: `${dragState.indicatorLeft}px` }}
              className="pointer-events-none absolute top-1/2 z-10 h-5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_6px_color-mix(in_oklab,var(--primary)_60%,transparent)] transition-[left] duration-75"
            />
          ) : null}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              data-space-create-btn=""
              aria-label={t('sidebar.spaces.newSpace', 'New Space')}
              onClick={openCreate}
              className="shrink-0 text-worktree-sidebar-foreground/70 hover:text-worktree-sidebar-foreground"
            >
              <Plus className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={4}>
            {t('sidebar.spaces.newSpace', 'New Space')}
          </TooltipContent>
        </Tooltip>
      </div>

      <SpaceEditorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingSpace={editingSpace}
      />
    </>
  )
})

function SpaceNomiContextMenuSub({ spaceId }: { spaceId: string }): React.JSX.Element {
  const t = useTranslate()
  const spaceNomi = useSpaceNomiConfig(spaceId)
  const selectedHat = (spaceNomi?.hat ?? 'none') as NomiAvatarHatId

  return (
    <>
      <ContextMenuSub>
        <ContextMenuSubTrigger className="min-w-0">
          <Sparkles className="size-3.5" />
          <span className="min-w-0 truncate">{t('sidebar.spaces.nomiTheme', 'NOMI 主题形象')}</span>
        </ContextMenuSubTrigger>
        <ContextMenuSubContent
          sideOffset={5}
          alignOffset={-4}
          className="max-h-[min(86dvh,760px)] w-[min(648px,calc(100vw-2rem))] overflow-hidden p-0"
          onClick={(event) => event.stopPropagation()}
        >
          <NomiRolePickerPanel
            worktreeId={`space:${spaceId}`}
            selectedHat={selectedHat}
            onSelectHat={(hat) =>
              setSpaceNomiConfig(spaceId, {
                ...(spaceNomi ?? DEFAULT_BOT_NOMI_CONFIG),
                hat
              })
            }
          />
        </ContextMenuSubContent>
      </ContextMenuSub>
      {spaceNomi ? (
        <ContextMenuItem onSelect={() => setSpaceNomiConfig(spaceId, null)}>
          <RotateCcw className="size-3.5" />
          {t('sidebar.spaces.resetNomiTheme', '恢复默认 NOMI')}
        </ContextMenuItem>
      ) : null}
    </>
  )
}
