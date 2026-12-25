import {
  NOMI_EXPRESSIONS,
  NOMI_FACE_CHANGE_STYLES,
  NOMI_HATS,
  type NomiAvatarExpressionId,
  type NomiAvatarHatId,
  type NomiFaceChangeStyle,
  type NomiFaceChangeTransition
} from './nomi-avatar-data'

const WORK_FACE_CHANGE_MS = 480
const IDLE_BLINK_MIN_CYCLE_MS = 3500
const IDLE_BLINK_MAX_CYCLE_MS = 6000
const IDLE_BLINK_DURATION_MS = 180
const IDLE_BLINK_EXCLUDED_EXPRESSIONS = new Set<NomiAvatarExpressionId>([
  'raise_hand',
  'wipe_sweat',
  'celebrate_sparkle',
  'sleeping'
])
const WORK_EXPRESSIONS = NOMI_EXPRESSIONS.map((expression) => expression.id)
const EXPRESSION_STRIDES = [7, 11, 13, 17, 19, 23, 29, 31] as const
const STYLE_IDS = NOMI_FACE_CHANGE_STYLES.map((style) => style.id)

function mix32(value: number): number {
  let hash = value >>> 0
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b) >>> 0
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35) >>> 0
  return (hash ^ (hash >>> 16)) >>> 0
}

function hashIdentity(identity: string): number {
  let hash = 2166136261
  for (let index = 0; index < identity.length; index += 1) {
    hash = Math.imul(hash ^ identity.charCodeAt(index), 16777619) >>> 0
  }
  return mix32(hash)
}

/** Stable pseudo-random role per conversation so rerenders never reshuffle avatars. */
export function getNomiSessionHatId(identity: string): NomiAvatarHatId {
  const index = hashIdentity(identity) % NOMI_HATS.length
  return NOMI_HATS[index]?.id ?? NOMI_HATS[0].id
}

function stylePermutation(seed: number, block: number): NomiFaceChangeStyle[] {
  const styles = [...STYLE_IDS]
  let random = mix32(seed ^ Math.imul(block + 1, 0x9e3779b9))
  for (let index = styles.length - 1; index > 0; index -= 1) {
    random = mix32(random + index)
    const other = random % (index + 1)
    ;[styles[index], styles[other]] = [styles[other], styles[index]]
  }
  return styles
}

/** Smelt-like work animation: a short face-change, followed by a still-expression pause. */
export function getNomiWorkFaceChange({
  identity,
  startedAt,
  now,
  baseExpression,
  preferredStyle
}: {
  identity: string
  startedAt: number
  now: number
  baseExpression: NomiAvatarExpressionId
  preferredStyle: NomiFaceChangeStyle | 'random'
}): {
  expression: NomiAvatarExpressionId
  transition?: NomiFaceChangeTransition
  nextWakeMs: number
} {
  const seed = hashIdentity(identity)
  const cycleDuration = 1400 + ((seed & 0xffff) / 0xffff) * 600
  const elapsed = Math.max(0, now - startedAt)
  const cycle = Math.floor(elapsed / cycleDuration)
  const localTime = elapsed - cycle * cycleDuration
  const baseIndex = Math.max(0, WORK_EXPRESSIONS.indexOf(baseExpression))
  const stride = EXPRESSION_STRIDES[(seed >>> 8) % EXPRESSION_STRIDES.length]
  const at = (step: number): NomiAvatarExpressionId => {
    const expression = WORK_EXPRESSIONS[(baseIndex + step * stride) % WORK_EXPRESSIONS.length]
    return expression === 'sleeping' ? 'pleased' : expression
  }
  const fromExpression = at(cycle)
  const toExpression = at(cycle + 1)

  if (localTime >= WORK_FACE_CHANGE_MS) {
    return {
      expression: toExpression,
      nextWakeMs: Math.max(30, Math.ceil(cycleDuration - localTime))
    }
  }

  const block = Math.floor(cycle / STYLE_IDS.length)
  const position = cycle % STYLE_IDS.length
  const styles = stylePermutation(seed, block)
  if (block > 0) {
    const previousStyles = stylePermutation(seed, block - 1)
    if (styles[0] === previousStyles.at(-1)) {
      ;[styles[0], styles[1]] = [styles[1], styles[0]]
    }
  }
  const progress = Math.min(1, localTime / WORK_FACE_CHANGE_MS)
  const direction = (mix32(seed ^ Math.imul(cycle + 1, 0x517cc1b7)) & 1) === 0 ? 1 : -1
  return {
    expression: progress < 0.5 ? fromExpression : toExpression,
    transition: {
      fromExpression,
      toExpression,
      progress,
      style: preferredStyle === 'random' ? styles[position] : preferredStyle,
      direction
    },
    nextWakeMs: 0
  }
}

/** Whether an expression supports idle blinking without fighting active status animations. */
export function isNomiIdleBlinkEligible(expression: NomiAvatarExpressionId): boolean {
  return !IDLE_BLINK_EXCLUDED_EXPRESSIONS.has(expression)
}

/** Per-bot staggered idle blink schedule: ~180ms blink every 3.5s–6s with zero RAF between blinks. */
export function getNomiIdleBlink({ identity, now }: { identity: string; now: number }): {
  blinking: boolean
  nextWakeMs: number
} {
  const seed = hashIdentity(identity)
  const cycleDuration =
    IDLE_BLINK_MIN_CYCLE_MS +
    ((seed & 0xffff) / 0xffff) * (IDLE_BLINK_MAX_CYCLE_MS - IDLE_BLINK_MIN_CYCLE_MS)
  const phaseOffset = (((seed >>> 16) & 0xffff) / 0xffff) * cycleDuration
  const localTime = (Math.max(0, now) + phaseOffset) % cycleDuration

  if (localTime < IDLE_BLINK_DURATION_MS) {
    return {
      blinking: true,
      nextWakeMs: Math.max(16, Math.ceil(IDLE_BLINK_DURATION_MS - localTime))
    }
  }
  return {
    blinking: false,
    nextWakeMs: Math.max(16, Math.ceil(cycleDuration - localTime))
  }
}
