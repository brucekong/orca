import { cn } from '@/lib/class-names'
import type { Bot } from '../../../../../shared/bot-types'
import {
  defaultBotNomiConfig,
  type BotNomiConfig
} from '../../../../../shared/bots/bot-nomi-config'
import { useBotAvatarLook } from './bot-avatar-image'
import type { BotOnHost } from '@/lib/bot-hosts'
import { botFallback } from '../../../../../shared/bots/avatars/bot-avatar-fallback'
import { parseBotAvatar, type BotMascotId } from '../../../../../shared/bot-avatar'
import { wornBotOutfit } from '../../../../../shared/bots/avatars/bot-avatar-outfit'
import type { BotOutfitArt, BotPictureSize } from './bot-mascot-look'
import { BotPictureGeneratingVeil, DressedBotMascotTile, OutfitArt } from './BotMascotBitmapTile'
import { useBotPictureGenerating } from './avatar-generation-requests'
import { useActiveSpaceNomiConfig } from '@/components/nomi/space-nomi-store'
import { getNomiMotionClass, useNomiMotionPaused } from '@/components/nomi/nomi-motion'
import { observeOffscreenAnimation } from '@/lib/window-activity/offscreen-animation-pause'
import type { NomiAvatarExpressionId } from '@/components/nomi/nomi-avatar-data'
import { NomiBotAvatarCanvas } from '../NomiBotAvatarCanvas'

/** Resolve the effective NOMI config: explicit config, or deterministic NOMI default for uncustomized mascot/null bots. */
export function resolveBotNomiConfig(
  bot: Pick<Bot, 'id' | 'avatar' | 'nomiConfig'>
): BotNomiConfig | null {
  if (bot.nomiConfig) {
    return bot.nomiConfig
  }
  if (bot.nomiConfig === null) {
    return null
  }
  const parsed = parseBotAvatar(bot.avatar)
  if (parsed?.kind === 'upload' || parsed?.kind === 'emoji') {
    return null
  }
  return defaultBotNomiConfig(bot.id)
}

/** Resolve the effective NOMI config including any active Space NOMI override. */
export function useResolvedBotNomiConfig(
  bot: Pick<Bot, 'id' | 'avatar' | 'nomiConfig'>
): BotNomiConfig | null {
  const baseNomiConfig = resolveBotNomiConfig(bot)
  const canUseSpaceNomi = bot.nomiConfig === undefined && baseNomiConfig !== null
  const spaceNomiConfig = useActiveSpaceNomiConfig(canUseSpaceNomi)
  return canUseSpaceNomi && spaceNomiConfig ? spaceNomiConfig : baseNomiConfig
}

type BotAvatarBot = Pick<
  Bot,
  'id' | 'name' | 'avatar' | 'avatarColor' | 'avatarOutfit' | 'nomiConfig'
> &
  BotOnHost

function BotMascotAvatar({
  bot,
  id,
  size,
  className,
  style
}: {
  bot: BotAvatarBot
  id: BotMascotId
  size?: BotPictureSize
  className?: string
  style?: React.CSSProperties
}): React.JSX.Element {
  return (
    <DressedBotMascotTile
      id={id}
      color={bot.avatarColor}
      outfit={wornBotOutfit(bot.avatarOutfit)}
      size={size}
      generating={useBotPictureGenerating(bot)}
      className={cn('size-6 rounded-md', className)}
      style={style}
    />
  )
}

function BotCustomAvatar({
  bot,
  size,
  className,
  style,
  framed = false,
  interactive = true,
  hovered = false,
  working = false,
  expressionOverride,
  fullscreenFx = false
}: {
  bot: BotAvatarBot
  /** 'large' for a picture over about 48 px, so an outfit draws its large art. */
  size?: BotPictureSize
  className?: string
  style?: React.CSSProperties
  framed?: boolean
  /** Set false for static timeline/list rows to skip pointer/hover listeners and RAF. */
  interactive?: boolean
  /** Triggers NOMI's default hover/idle animation when the host row is hovered. */
  hovered?: boolean
  /** Triggers NOMI's work animation (face-changing) while the bot is executing a task. */
  working?: boolean
  /** Optional status-driven expression override (e.g. raise_hand, wipe_sweat). */
  expressionOverride?: NomiAvatarExpressionId
  /** Enables rendering fullscreen NOMI special effects anchored to this avatar. */
  fullscreenFx?: boolean
}): React.JSX.Element {
  const nomiConfig = useResolvedBotNomiConfig(bot)
  const look = useBotAvatarLook(bot, size)
  return (
    <BotAvatarTile
      src={nomiConfig ? null : look.src}
      outfit={nomiConfig ? null : look.outfit}
      nomiConfig={nomiConfig}
      framed={framed}
      interactive={interactive}
      hovered={hovered}
      working={working}
      expressionOverride={expressionOverride}
      workIdentity={`bot:${bot.id}`}
      fullscreenWorktreeId={fullscreenFx ? `bot:${bot.id}` : undefined}
      fallback={botFallback(bot)}
      className={className}
      style={style}
      generating={useBotPictureGenerating(bot)}
    />
  )
}

/** The bot's picture, else its emoji, else its initial; veiled with a spinner while a new one is being
 *  made for it, from a picker open or closed. */
export function BotAvatar({
  bot,
  size,
  className,
  style,
  framed = false,
  interactive = true,
  hovered = false,
  working = false,
  expressionOverride,
  fullscreenFx = false
}: {
  bot: BotAvatarBot
  /** 'large' for a picture over about 48 px, so an outfit draws its large art. */
  size?: BotPictureSize
  className?: string
  style?: React.CSSProperties
  /** Renders a restrained rounded-rect surface behind the avatar (for sidebar list alignment). */
  framed?: boolean
  /** Set false for static timeline/list rows to skip pointer/hover listeners and RAF. */
  interactive?: boolean
  /** Triggers NOMI's default hover/idle animation when the host row is hovered. */
  hovered?: boolean
  /** Triggers NOMI's work animation (face-changing) while the bot is executing a task. */
  working?: boolean
  /** Optional status-driven expression override (e.g. raise_hand, wipe_sweat). */
  expressionOverride?: NomiAvatarExpressionId
  /** Enables rendering fullscreen NOMI special effects anchored to this avatar. */
  fullscreenFx?: boolean
}): React.JSX.Element {
  const nomiConfig = resolveBotNomiConfig(bot)
  const parsed = parseBotAvatar(bot.avatar)
  if (!nomiConfig && parsed?.kind === 'mascot') {
    return (
      <BotMascotAvatar bot={bot} id={parsed.id} size={size} className={className} style={style} />
    )
  }
  return (
    <BotCustomAvatar
      bot={bot}
      size={size}
      className={className}
      style={style}
      framed={framed}
      interactive={interactive}
      hovered={hovered}
      working={working}
      expressionOverride={expressionOverride}
      fullscreenFx={fullscreenFx}
    />
  )
}

/** A bot on another computer, by the avatar its mail carried: its mascot or emoji, else its initial
 *  (an upload stays on that computer). */
export function CarriedBotAvatar({
  name,
  avatar,
  className
}: {
  name: string
  avatar: string | null
  className?: string
}): React.JSX.Element {
  const parsed = parseBotAvatar(avatar)
  if (parsed?.kind === 'mascot') {
    return (
      <BotAvatarTile
        src={null}
        nomiConfig={defaultBotNomiConfig(name)}
        interactive={false}
        fallback={botFallback({ name, avatar })}
        className={cn('size-6 rounded-md', className)}
      />
    )
  }
  return <BotAvatarTile src={null} fallback={botFallback({ name, avatar })} className={className} />
}

/** Restrained neutral rounded-square surface for sidebar bot & group avatars (light/dark). */
export const BOT_AVATAR_FRAME_CLASS_NAME =
  'rounded-lg bg-foreground/[0.05] dark:bg-white/[0.055] ring-1 ring-inset ring-foreground/[0.08] dark:ring-white/[0.09]'

/** The tile itself, for a picture not yet saved to a bot (the New bot dialog); `outfit` draws over it. */
export function BotAvatarTile({
  src,
  fallback,
  outfit,
  nomiConfig,
  framed = false,
  interactive = true,
  hovered = false,
  working = false,
  expressionOverride,
  workIdentity,
  workStartedAt,
  fullscreenWorktreeId,
  className,
  style,
  generating = false
}: {
  src: string | null
  fallback: React.ReactNode
  outfit?: BotOutfitArt | null
  nomiConfig?: BotNomiConfig | null
  framed?: boolean
  interactive?: boolean
  hovered?: boolean
  working?: boolean
  expressionOverride?: NomiAvatarExpressionId
  workIdentity?: string
  workStartedAt?: number | null
  fullscreenWorktreeId?: string
  className?: string
  style?: React.CSSProperties
  /** A new picture is being made: a light veil with a spinner, the current face still showing. */
  generating?: boolean
}): React.JSX.Element {
  const hasVisual = Boolean(src || nomiConfig)
  const motionClass = nomiConfig
    ? getNomiMotionClass(expressionOverride ?? nomiConfig.expression)
    : undefined
  const motionPaused = useNomiMotionPaused(Boolean(motionClass))
  const nomiCanvas = nomiConfig ? (
    <NomiBotAvatarCanvas
      config={nomiConfig}
      framed={framed}
      interactive={interactive}
      hovered={hovered}
      working={working}
      expressionOverride={expressionOverride}
      workIdentity={workIdentity}
      workStartedAt={workStartedAt}
      fullscreenWorktreeId={fullscreenWorktreeId}
    />
  ) : null
  return (
    <span
      ref={motionClass ? observeOffscreenAnimation : undefined}
      data-nomi-paused={motionPaused ? 'true' : undefined}
      aria-hidden
      style={style}
      className={cn(
        'relative flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-xs font-semibold text-foreground',
        !nomiConfig && 'overflow-hidden',
        hasVisual && !framed && 'border-0 bg-transparent',
        framed && ['border-0', BOT_AVATAR_FRAME_CLASS_NAME],
        motionClass,
        className
      )}
    >
      {nomiCanvas ? (
        nomiCanvas
      ) : src ? (
        <img
          src={src}
          alt=""
          decoding="async"
          draggable={false}
          className="size-full object-cover"
        />
      ) : (
        fallback
      )}
      {!nomiConfig && src && outfit ? <OutfitArt art={outfit} /> : null}
      {generating ? <BotPictureGeneratingVeil /> : null}
    </span>
  )
}
