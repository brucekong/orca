import React, { useEffect, useRef, useSyncExternalStore } from 'react'
import { cn } from '@/lib/class-names'
import { NomiFullscreenEffectLayer } from './NomiFullscreenEffectLayer'
import {
  NOMI_HATS,
  NOMI_SPECIAL_EFFECTS,
  type NomiAvatarConfig,
  type NomiAvatarHatId,
  type NomiHatCategory,
  type NomiSpecialVariant
} from './nomi-avatar-data'
import { renderNomiAvatar } from './nomi-avatar-renderer'
import { configureNomiCanvas } from './nomi-canvas'
import { advanceNomiGaze, type createNomiGazeTracker } from './nomi-gaze'
import { getCrossScreenDurMs, isCrossScreenSpecialHat } from './fullscreen/nomi-fullscreen-overlay'
import { getNomiWorktreePrefs, subscribeNomiWorktreePrefs } from './nomi-worktree-prefs'

const CATEGORY_LABEL: Record<NomiHatCategory, string> = {
  hero: '英雄动漫',
  mecha: '赛博机甲',
  fantasy: '幻想奇趣',
  guofeng: '国风仙侠',
  career: '职业制服',
  classic: '经典潮流'
}

export type RoleDisplayItem = {
  id: NomiAvatarHatId
  category: NomiHatCategory
  catLabel: string
  name: string
  nameEn: string
  sub: string
  lookDesc: string
  skillName: string | null
  skillBadge: string | null
  skillDesc: string | null
  variants: readonly NomiSpecialVariant[] | null
  hasSpecial: boolean
  isCross: boolean
}

export const ALL_ROLE_ITEMS: readonly RoleDisplayItem[] = NOMI_HATS.map((h) => {
  const fx = NOMI_SPECIAL_EFFECTS[h.id]
  const isCross = isCrossScreenSpecialHat(h.id)
  const parts = h.name.split('·').map((s) => s.trim())
  const shortName = parts[0] || h.name
  const catLabel = CATEGORY_LABEL[h.category] ?? '经典造型'
  const sub = fx ? fx.name : parts[1] || catLabel
  const variantCount = fx?.variants?.length ?? 0
  return {
    id: h.id,
    category: h.category,
    catLabel,
    name: shortName,
    nameEn: h.nameEn,
    sub,
    lookDesc: h.desc,
    skillName: fx ? fx.name : null,
    skillBadge: fx
      ? isCross
        ? variantCount > 1
          ? `全屏大招 · ${variantCount}招`
          : '全屏大招'
        : variantCount > 1
          ? `头像大招 · ${variantCount}招`
          : '头像大招'
      : null,
    skillDesc: fx ? fx.desc : null,
    variants: fx?.variants ?? null,
    hasSpecial: Boolean(fx),
    isCross
  }
})

export const SPECIAL_ROLE_ITEMS: readonly RoleDisplayItem[] = [
  ...ALL_ROLE_ITEMS.filter((x) => x.isCross),
  ...ALL_ROLE_ITEMS.filter((x) => x.hasSpecial && !x.isCross)
]

export function NomiRoleHeroCanvas({
  worktreeId,
  hatId,
  hasSpecial,
  mouseRef,
  onTrigger
}: {
  worktreeId: string
  hatId: NomiAvatarHatId
  hasSpecial: boolean
  mouseRef: React.RefObject<ReturnType<typeof createNomiGazeTracker>>
  onTrigger: () => void
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const activeEffect =
    prefs.activeEffect?.worktreeId === worktreeId && prefs.activeEffect.anchor === 'preview'
      ? prefs.activeEffect
      : null

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    configureNomiCanvas(canvas, context, 160, 160)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const config: NomiAvatarConfig = {
      expression: 'excitement',
      hat: hatId,
      bezel: prefs.bezel,
      eyeGlow: prefs.eyeGlow,
      customBezelColor: prefs.customBezelColor,
      customEyeGlowColor: prefs.customEyeGlowColor,
      cyberOptics: prefs.cyberOptics,
      showBody: true,
      tiltAngle: 0,
      yawAngle: 0,
      lookMode: prefs.lookMode,
      headFollowDeg: 18,
      interactiveLook: prefs.mouseGaze,
      ambientBreathe: !reducedMotion,
      fastMotion: false
    }
    let frame = 0
    let disposed = false
    const paint = (now: number): void => {
      if (disposed) {
        return
      }
      advanceNomiGaze(mouseRef.current)
      const duration = activeEffect
        ? isCrossScreenSpecialHat(activeEffect.hatId)
          ? getCrossScreenDurMs(activeEffect.hatId)
          : 2400
        : 1
      const progress = activeEffect
        ? Math.min(0.999, Math.max(0, Date.now() - activeEffect.startedAt) / duration)
        : 0
      renderNomiAvatar(
        context,
        {
          ...config,
          specialEffect: activeEffect
            ? { id: activeEffect.hatId, progress, variantIndex: activeEffect.variantIndex }
            : null
        },
        now / 1000,
        160,
        160,
        prefs.mouseGaze ? mouseRef.current.current : undefined
      )
      if (!reducedMotion) {
        frame = window.requestAnimationFrame(paint)
      }
    }
    frame = window.requestAnimationFrame(paint)
    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
    }
  }, [
    activeEffect,
    hatId,
    mouseRef,
    prefs.bezel,
    prefs.customBezelColor,
    prefs.customEyeGlowColor,
    prefs.cyberOptics,
    prefs.eyeGlow,
    prefs.lookMode,
    prefs.mouseGaze
  ])

  return (
    <div
      className={cn(
        'relative size-[160px] shrink-0',
        hasSpecial ? 'cursor-pointer' : 'cursor-default'
      )}
      onClick={() => {
        if (hasSpecial) {
          onTrigger()
        }
      }}
    >
      <canvas ref={canvasRef} className="size-[160px]" aria-label="NOMI 角色预览" />
      {activeEffect ? (
        <NomiFullscreenEffectLayer effect={activeEffect} avatarRef={canvasRef} />
      ) : null}
    </div>
  )
}
