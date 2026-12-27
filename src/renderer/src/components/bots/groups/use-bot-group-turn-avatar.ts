import { useMemo } from 'react'
import { useBots } from '@/lib/bot-catalog'
import {
  LOCAL_EXECUTION_HOST_ID,
  type ExecutionHostId
} from '../../../../../shared/execution-host/execution-host'
import { botFallback } from '../../../../../shared/bots/avatars/bot-avatar-fallback'
import type { BotGroupTurn } from '../../../../../shared/bots/groups/bot-group'
import type { BotChatIdentity } from '../chats/use-bot-chat-identity'
import { useBotAvatarLook } from '../avatars/bot-avatar-image'
import { useResolvedBotNomiConfig } from '../avatars/BotAvatar'

const NO_BOT_AVATAR: Parameters<typeof useBotAvatarLook>[0] = {
  id: '',
  hostId: LOCAL_EXECUTION_HOST_ID,
  avatar: null
}

/** Resolve the bot identity (NOMI config or fallback image/initial) for a group turn header. */
export function useBotGroupTurnAvatar(
  hostId: ExecutionHostId,
  turn: Pick<BotGroupTurn, 'botId' | 'botName' | 'avatar'> & {
    avatarColor?: string | null
    avatarOutfit?: string | null
  }
): BotChatIdentity {
  const liveBot = useBots().find((entry) => entry.hostId === hostId && entry.id === turn.botId)
  const bot = useMemo(
    () => ({
      hostId,
      id: turn.botId,
      name: turn.botName,
      avatar: liveBot?.avatar ?? turn.avatar,
      avatarColor: liveBot?.avatarColor ?? turn.avatarColor,
      avatarOutfit: liveBot?.avatarOutfit ?? turn.avatarOutfit,
      nomiConfig: liveBot?.nomiConfig
    }),
    [
      hostId,
      turn.botId,
      turn.botName,
      liveBot?.avatar,
      turn.avatar,
      liveBot?.avatarColor,
      turn.avatarColor,
      liveBot?.avatarOutfit,
      turn.avatarOutfit,
      liveBot?.nomiConfig
    ]
  )
  const nomiConfig = useResolvedBotNomiConfig(bot)
  const { src, outfit } = useBotAvatarLook(nomiConfig ? NO_BOT_AVATAR : bot)
  const fallback = botFallback(bot)
  return useMemo(
    () => ({
      id: turn.botId,
      name: turn.botName,
      src: nomiConfig ? null : src,
      outfit: nomiConfig ? null : outfit,
      nomiConfig,
      fallback,
      showName: true
    }),
    [turn.botId, turn.botName, nomiConfig, src, outfit, fallback]
  )
}
