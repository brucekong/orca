import type { BotNomiConfig } from '../../../../shared/bots/bot-nomi-config'
import type {
  NomiAvatarConfig,
  NomiAvatarExpressionId,
  NomiAvatarHatId,
  NomiBezelId,
  NomiEyeGlowId,
  NomiFaceChangeStyle,
  NomiFaceChangeTransition
} from '@/components/nomi/nomi-avatar-data'
import {
  getCrossScreenDurMs,
  isCrossScreenSpecialHat
} from '@/components/nomi/fullscreen/nomi-fullscreen-overlay'
import type { NomiWorktreePrefs } from '@/components/nomi/nomi-worktree-prefs'
import { getNomiIdleBlink, getNomiWorkFaceChange } from '@/components/nomi/nomi-work-animation'

/** Convert a persisted BotNomiConfig into a runtime NomiAvatarConfig. */
export function toNomiRenderConfig(config: BotNomiConfig): NomiAvatarConfig {
  return {
    expression: config.expression as NomiAvatarExpressionId,
    hat: (config.hat ?? 'none') as NomiAvatarHatId,
    bezel: (config.bezel ?? 'silver') as NomiBezelId,
    eyeGlow: (config.eyeGlow ?? 'white') as NomiEyeGlowId,
    customBezelColor: config.customBezelColor ?? null,
    customEyeGlowColor: config.customEyeGlowColor ?? null,
    cyberOptics: config.cyberOptics ?? 'auto',
    showBody: config.showBody ?? false,
    tiltAngle: 0,
    yawAngle: 0,
    lookMode: config.lookMode ?? '3d_head',
    headFollowDeg: 18,
    interactiveLook: config.mouseGaze ?? true,
    ambientBreathe: false,
    propSide: 'auto',
    fastMotion: false
  }
}

/** Resolve the next NOMI avatar frame config and scheduling state (RAF vs. sleep timer). */
export function resolveNomiBotFrame({
  renderConfig,
  nowMs,
  perfSec,
  reducedMotion,
  working,
  workAnim,
  faceChangeStyle,
  workIdentity,
  workStartedAt,
  animateHover,
  animateRaiseHand,
  canIdleBlink,
  blinkIdentity,
  gazeMoving,
  activeGaze,
  activeEffect
}: {
  renderConfig: NomiAvatarConfig
  nowMs: number
  perfSec: number
  reducedMotion: boolean
  working: boolean
  workAnim: NomiWorktreePrefs['workAnim']
  faceChangeStyle: NomiFaceChangeStyle | 'random'
  workIdentity: string
  workStartedAt: number
  animateHover: boolean
  animateRaiseHand: boolean
  canIdleBlink: boolean
  blinkIdentity: string
  gazeMoving: boolean
  activeGaze?: { x: number; y: number }
  activeEffect: NomiWorktreePrefs['activeEffect']
}): {
  nextConfig: NomiAvatarConfig
  faceChange?: NomiFaceChangeTransition
  highRate: boolean
  keepAnimating: boolean
  sleepMs: number
  renderTimeSec: number
} {
  let nextConfig: NomiAvatarConfig = animateHover
    ? { ...renderConfig, ambientBreathe: true }
    : renderConfig
  let faceChange: NomiFaceChangeTransition | undefined
  let workTransitionActive = false
  let workSleepMs = 0

  if (working && !reducedMotion && !activeEffect) {
    if (workAnim === 'face_change') {
      const workFace = getNomiWorkFaceChange({
        identity: workIdentity,
        startedAt: workStartedAt,
        now: nowMs,
        baseExpression: renderConfig.expression,
        preferredStyle: faceChangeStyle
      })
      nextConfig = {
        ...nextConfig,
        expression: workFace.expression,
        tiltAngle: 0,
        yawAngle: 0,
        interactiveLook: false
      }
      faceChange = workFace.transition
      workTransitionActive = Boolean(workFace.transition)
      if (!workTransitionActive) {
        workSleepMs = workFace.nextWakeMs
      }
    } else {
      nextConfig = {
        ...nextConfig,
        tiltAngle: Math.sin(nowMs / 190) * 8,
        yawAngle: Math.sin(nowMs / 320) * 12,
        interactiveLook: false
      }
    }
  }

  if (activeEffect) {
    const duration = isCrossScreenSpecialHat(activeEffect.hatId)
      ? getCrossScreenDurMs(activeEffect.hatId)
      : 2400
    const progress = Math.min(0.999, Math.max(0, nowMs - activeEffect.startedAt) / duration)
    nextConfig = {
      ...nextConfig,
      specialEffect: {
        id: activeEffect.hatId,
        progress,
        variantIndex: activeEffect.variantIndex
      }
    }
  }

  let idleSleepMs = 0
  if (canIdleBlink && !gazeMoving && !activeGaze) {
    const idleBlink = getNomiIdleBlink({ identity: blinkIdentity, now: nowMs })
    if (idleBlink.blinking) {
      nextConfig = { ...nextConfig, blinking: true }
    }
    idleSleepMs = idleBlink.nextWakeMs
  }

  const highRate = Boolean(activeEffect) || workTransitionActive
  const keepAnimating =
    gazeMoving ||
    Boolean(activeEffect) ||
    animateHover ||
    animateRaiseHand ||
    workTransitionActive ||
    (working && !reducedMotion && workAnim === 'disco_hop')

  // Keep idle timeSec at 0 so open-eye frames hit staticAvatarCache and blink frames don't jump hats.
  const renderTimeSec = keepAnimating || working ? perfSec : 0

  return {
    nextConfig,
    faceChange,
    highRate,
    keepAnimating,
    sleepMs: keepAnimating ? 0 : workSleepMs || idleSleepMs,
    renderTimeSec
  }
}
