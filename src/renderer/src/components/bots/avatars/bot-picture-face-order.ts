// The carousel's faces in order: the mascots with the custom picture after the mascot it was
// chosen from.
import { PICKABLE_BOT_MASCOT_IDS, type BotMascotId } from '../../../../../shared/bot-avatar'

export type PictureFaceKey = 'custom' | 'nomi' | BotMascotId

export const CUSTOM_FACE = 'custom' as const
export const NOMI_FACE = 'nomi' as const

/** `customAfter`: where the custom picture sits (-1: before mascot 1), or null when none shows. */
export function pictureFaceOrder(customAfter: number | null, withNomi = false): PictureFaceKey[] {
  const mascots: PictureFaceKey[] = [...PICKABLE_BOT_MASCOT_IDS]
  const ordered =
    customAfter === null
      ? mascots
      : [...mascots.slice(0, customAfter + 1), CUSTOM_FACE, ...mascots.slice(customAfter + 1)]
  return withNomi ? [...ordered, NOMI_FACE] : ordered
}
