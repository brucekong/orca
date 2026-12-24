// A bot's NOMI avatar configuration: expression, accessory hat, bezel, eye glow, and gaze options.
// Kept lightweight with regex-validated string ids so main/shared never import renderer canvas assets
// and newer NOMI expressions/hats survive load and save on older Orca versions.
import * as z from 'zod'
import { lazyZodSchema } from '../schema/lazy-zod-schema'

const NomiTokenSchema = lazyZodSchema(() => z.string().regex(/^[a-z0-9_]{1,64}$/))
const NomiHexColorSchema = lazyZodSchema(() => z.string().regex(/^#[0-9a-f]{6}$/i))

export const BotNomiConfigSchema = lazyZodSchema(() =>
  z.object({
    expression: NomiTokenSchema,
    hat: NomiTokenSchema.optional(),
    bezel: NomiTokenSchema.optional(),
    eyeGlow: NomiTokenSchema.optional(),
    customBezelColor: NomiHexColorSchema.nullable().optional(),
    customEyeGlowColor: NomiHexColorSchema.nullable().optional(),
    cyberOptics: z.enum(['auto', 'on', 'off']).optional(),
    lookMode: z.enum(['3d_head', '2d_face']).optional(),
    mouseGaze: z.boolean().optional(),
    showBody: z.boolean().optional()
  })
)

export type BotNomiConfig = z.infer<typeof BotNomiConfigSchema>

export const DEFAULT_BOT_NOMI_CONFIG: BotNomiConfig = {
  expression: 'interest',
  hat: 'none',
  bezel: 'silver',
  eyeGlow: 'white',
  customBezelColor: null,
  customEyeGlowColor: null,
  cyberOptics: 'auto',
  lookMode: '3d_head',
  mouseGaze: true,
  showBody: false
}

const DEFAULT_EXPRESSIONS = [
  'interest',
  'pleased',
  'excitement',
  'amused',
  'dreamy',
  'concentration',
  'admiration',
  'proud'
] as const

const DEFAULT_HATS = [
  'sprout',
  'detective',
  'neko',
  'beret',
  'wizard',
  'bamboo_hat',
  'rubber_duck',
  'angel_halo',
  'bumblebee_helm',
  'optimus_crest',
  'mini_drone',
  'orbit_ring',
  'baseball_cap',
  'bucket_hat',
  'graduation',
  'newsboy',
  'thor_helm',
  'superman_cape',
  'ironman_helm',
  'spiderman_mask',
  'guanyu',
  'lvbu',
  'nezha',
  'luffy_strawhat'
] as const

/** Deterministic default NOMI config for a bot id when no explicit config was saved. */
export function defaultBotNomiConfig(seed?: string): BotNomiConfig {
  if (!seed) {
    return { ...DEFAULT_BOT_NOMI_CONFIG, hat: 'sprout' }
  }
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return {
    ...DEFAULT_BOT_NOMI_CONFIG,
    expression: DEFAULT_EXPRESSIONS[hash % DEFAULT_EXPRESSIONS.length] ?? 'interest',
    hat: DEFAULT_HATS[(hash >>> 4) % DEFAULT_HATS.length] ?? 'sprout'
  }
}
