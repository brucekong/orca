import React from 'react'
import { Check, Inbox, Layers, Plus } from 'lucide-react'
import {
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger
} from '@/components/ui/context-menu'
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/i18n/use-translate'
import { requestOpenSpaceEditor } from './SidebarSpacesBar'
import {
  removeBotFromAllSpaces,
  removeRepoFromAllSpaces,
  toggleBotInSpace,
  toggleRepoInSpace,
  useSidebarSpaces
} from './sidebar-spaces-store'

export function MoveBotToSpaceContextMenuItem({ botKey }: { botKey: string }): React.JSX.Element {
  const t = useTranslate()
  const { spaces } = useSidebarSpaces()
  const isUnassigned = !spaces.some((space) => space.botKeys.includes(botKey))

  return (
    <ContextMenuSub>
      <ContextMenuSubTrigger>
        <Layers className="size-3.5" />
        {t('sidebar.spaces.moveToSpace', 'Move to Space')}
      </ContextMenuSubTrigger>
      <ContextMenuSubContent className="w-48">
        {spaces.length > 0 ? (
          <>
            <ContextMenuItem
              disabled={isUnassigned}
              onSelect={() => {
                removeBotFromAllSpaces(botKey)
              }}
            >
              <Inbox className="size-3.5" />
              <span className="min-w-0 flex-1 truncate">
                {t('sidebar.spaces.unassigned', '未归类')}
              </span>
              {isUnassigned ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
            </ContextMenuItem>
            <ContextMenuSeparator />
          </>
        ) : null}
        {spaces.map((space) => {
          const included = space.botKeys.includes(botKey)
          return (
            <ContextMenuItem
              key={space.id}
              onSelect={() => {
                toggleBotInSpace(space.id, botKey)
              }}
            >
              <span className="w-4 text-center text-xs leading-none" aria-hidden="true">
                {space.icon}
              </span>
              <span className="min-w-0 flex-1 truncate">{space.name}</span>
              {included ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
            </ContextMenuItem>
          )
        })}
        {spaces.length > 0 ? <ContextMenuSeparator /> : null}
        <ContextMenuItem onSelect={() => requestOpenSpaceEditor(null)}>
          <Plus className="size-3.5" />
          {t('sidebar.spaces.newSpaceMenu', 'New Space…')}
        </ContextMenuItem>
      </ContextMenuSubContent>
    </ContextMenuSub>
  )
}

export function MoveRepoToSpaceDropdownMenuItem({ repoId }: { repoId: string }): React.JSX.Element {
  const t = useTranslate()
  const { spaces } = useSidebarSpaces()
  const isUnassigned = !spaces.some((space) => space.repoIds.includes(repoId))

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Layers className="size-3.5" />
        {t('sidebar.spaces.moveToSpace', 'Move to Space')}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-48">
        {spaces.length > 0 ? (
          <>
            <DropdownMenuItem
              disabled={isUnassigned}
              onSelect={() => {
                removeRepoFromAllSpaces(repoId)
              }}
            >
              <Inbox className="size-3.5" />
              <span className="min-w-0 flex-1 truncate">
                {t('sidebar.spaces.unassigned', '未归类')}
              </span>
              {isUnassigned ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        ) : null}
        {spaces.map((space) => {
          const included = space.repoIds.includes(repoId)
          return (
            <DropdownMenuItem
              key={space.id}
              onSelect={() => {
                toggleRepoInSpace(space.id, repoId)
              }}
            >
              <span className="w-4 text-center text-xs leading-none" aria-hidden="true">
                {space.icon}
              </span>
              <span className="min-w-0 flex-1 truncate">{space.name}</span>
              {included ? <Check className="size-3.5 shrink-0 text-primary" /> : null}
            </DropdownMenuItem>
          )
        })}
        {spaces.length > 0 ? <DropdownMenuSeparator /> : null}
        <DropdownMenuItem onSelect={() => requestOpenSpaceEditor(null)}>
          <Plus className="size-3.5" />
          {t('sidebar.spaces.newSpaceMenu', 'New Space…')}
        </DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
