import React, { useSyncExternalStore } from 'react'
import { PartyPopper, Sparkles, Zap } from 'lucide-react'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import { NOMI_SPECIAL_EFFECTS } from './nomi-avatar-data'
import {
  getNomiWorktreePrefs,
  playNomiSpecialEffect,
  subscribeNomiWorktreePrefs,
  toggleNomiFullscreenCheer
} from './nomi-worktree-prefs'
import { NomiRolePickerPanel } from './NomiRolePickerPanel'

export function NomiWorktreeContextMenuItems({
  worktreeId,
  disabled
}: {
  worktreeId: string
  disabled: boolean
}): React.JSX.Element {
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const selectedHat = prefs.hatsByWorktreeId[worktreeId] ?? prefs.defaultHat

  return (
    <>
      <DropdownMenuSeparator />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger disabled={disabled} className="min-w-0">
          <Sparkles className="size-3.5" />
          <span className="min-w-0 truncate">选择 NOMI 角色</span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent
          sideOffset={5}
          alignOffset={-4}
          className="w-[min(648px,calc(100vw-2rem))] max-h-[min(86dvh,760px)] overflow-hidden p-0"
        >
          <NomiRolePickerPanel worktreeId={worktreeId} />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      {NOMI_SPECIAL_EFFECTS[selectedHat] ? (
        <DropdownMenuItem
          disabled={disabled}
          onSelect={() => playNomiSpecialEffect(worktreeId, selectedHat)}
        >
          <Zap className="size-3.5 text-amber-500" />
          释放当前大招测试
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuCheckboxItem
        checked={prefs.cheerFullscreenFx}
        disabled={disabled}
        onCheckedChange={toggleNomiFullscreenCheer}
      >
        <PartyPopper className="size-3.5" />
        完成后显示全屏大招
      </DropdownMenuCheckboxItem>
      <DropdownMenuSeparator />
    </>
  )
}
