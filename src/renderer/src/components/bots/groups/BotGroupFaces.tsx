import React from 'react'
import { cn } from '@/lib/class-names'
import { overlapCutoutMask } from '@/lib/overlap-cutout-mask'
import type { Bot } from '../../../../../shared/bot-types'
import {
  BOT_GROUP_FACE_GAP,
  BOT_GROUP_FACE_SLOT,
  type BotGroupFace
} from '../../../../../shared/bots/groups/bot-group-face-layout'
import { BOT_AVATAR_FRAME_CLASS_NAME, BotAvatar, BotAvatarTile } from '../avatars/BotAvatar'

/** A group's overlapping member circles, laid out by one of the face layouts. */
export function BotGroupFaces({
  faces: layout,
  className,
  slot = BOT_GROUP_FACE_SLOT,
  framed = false
}: {
  faces: readonly BotGroupFace<Bot>[]
  /** Sizes the slot the faces fill. */
  className: string
  /** The slot's side in px; the layout is drawn for BOT_GROUP_FACE_SLOT and scaled to it. */
  slot?: number
  /** Wraps the cluster in a restrained circular surface aligned with sidebar bot tiles. */
  framed?: boolean
}): React.JSX.Element {
  const innerSlot = framed ? Math.round(slot * 0.72) : slot
  const faces = scaleBotGroupFaces(layout, innerSlot / BOT_GROUP_FACE_SLOT)
  const cluster = (
    <span
      className={cn('relative block shrink-0', !framed && className)}
      style={framed ? { width: innerSlot, height: innerSlot } : undefined}
      data-testid={framed ? undefined : 'bot-group-faces'}
    >
      {faces.map((face, index) => {
        const style = botGroupFaceStyle(face, faces.slice(index + 1))
        return 'member' in face.face ? (
          <BotAvatar
            key={face.key}
            bot={face.face.member}
            interactive={false}
            className="absolute rounded-full"
            style={style}
          />
        ) : (
          <BotAvatarTile
            key={face.key}
            src={null}
            fallback={`+${face.face.more}`}
            className="absolute rounded-full font-medium text-muted-foreground"
            style={style}
          />
        )
      })}
    </span>
  )
  if (!framed) {
    return cluster
  }
  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center',
        BOT_AVATAR_FRAME_CLASS_NAME,
        className
      )}
      data-testid="bot-group-faces"
    >
      {cluster}
    </span>
  )
}

function scaleBotGroupFaces(
  faces: readonly BotGroupFace<Bot>[],
  scale: number
): readonly BotGroupFace<Bot>[] {
  if (scale === 1) {
    return faces
  }
  return faces.map((face) => ({
    ...face,
    x: face.x * scale,
    y: face.y * scale,
    size: face.size * scale,
    font: face.font * scale
  }))
}

/** Places a circle and cuts a clear gap where a later one overlaps it, so it matches any background. */
function botGroupFaceStyle(
  face: BotGroupFace<Bot>,
  above: readonly BotGroupFace<Bot>[]
): React.CSSProperties {
  return {
    left: face.x,
    top: face.y,
    width: face.size,
    height: face.size,
    fontSize: face.font,
    ...overlapCutoutMask(face, above, BOT_GROUP_FACE_GAP)
  }
}
