import { Sparkles, Zap } from 'lucide-react'
import { toast } from 'sonner'
import {
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger
} from '@/components/ui/context-menu'
import { NomiRolePickerPanel } from '@/components/nomi/NomiRolePickerPanel'
import { NOMI_SPECIAL_EFFECTS, type NomiAvatarHatId } from '@/components/nomi/nomi-avatar-data'
import { playNomiSpecialEffect } from '@/components/nomi/nomi-worktree-prefs'
import { useTranslate } from '@/i18n/use-translate'
import { updateBot } from '@/lib/bot-catalog'
import type { Bot } from '../../../../shared/bot-types'
import { defaultBotNomiConfig, type BotNomiConfig } from '../../../../shared/bots/bot-nomi-config'
import { resolveBotNomiConfig } from './avatars/BotAvatar'
import { botErrorMessage } from './core/bot-presentation'

/** Right-click context menu submenu for selecting a bot's NOMI role and accessories. */
export function BotNomiContextMenuItems({
  bot,
  disabled
}: {
  bot: Bot
  disabled: boolean
}): React.JSX.Element {
  const t = useTranslate()
  const currentConfig = resolveBotNomiConfig(bot) ?? defaultBotNomiConfig(bot.id)

  const handleChange = (next: BotNomiConfig): void => {
    void updateBot(bot, { nomiConfig: next }).catch((error: unknown) => {
      toast.error(botErrorMessage(error))
    })
  }

  const currentHat = (currentConfig.hat ?? 'none') as NomiAvatarHatId

  return (
    <>
      <ContextMenuSeparator />
      <ContextMenuSub>
        <ContextMenuSubTrigger disabled={disabled} className="min-w-0">
          <Sparkles className="size-3.5" />
          <span className="min-w-0 truncate">{t('bots.nomi.configure', '选择 NOMI 角色')}</span>
        </ContextMenuSubTrigger>
        <ContextMenuSubContent
          sideOffset={5}
          alignOffset={-4}
          className="max-h-[min(86dvh,760px)] w-[min(648px,calc(100vw-2rem))] overflow-hidden p-0"
          onClick={(event) => event.stopPropagation()}
        >
          <NomiRolePickerPanel
            worktreeId={`bot:${bot.id}`}
            selectedHat={currentHat}
            onSelectHat={(hat) => handleChange({ ...currentConfig, hat })}
          />
        </ContextMenuSubContent>
      </ContextMenuSub>
      {NOMI_SPECIAL_EFFECTS[currentHat] ? (
        <ContextMenuItem
          disabled={disabled}
          onSelect={() => playNomiSpecialEffect(`bot:${bot.id}`, currentHat)}
        >
          <Zap className="size-3.5 text-amber-500" />
          释放当前大招测试
        </ContextMenuItem>
      ) : null}
    </>
  )
}
