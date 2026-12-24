import React, { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/class-names'
import {
  NOMI_EXPRESSIONS,
  NOMI_HATS,
  NOMI_SPECIAL_EFFECTS,
  type NomiAvatarExpressionId,
  type NomiAvatarHatId,
  type NomiFaceChangeTransition
} from './nomi-avatar-data'
import { renderNomiAvatar } from './nomi-avatar-renderer'
import { configureNomiCanvas } from './nomi-canvas'
import {
  advanceNomiGaze,
  centerNomiGazeTarget,
  createNomiGazeTracker,
  setNomiGazeTargetFromPointer
} from './nomi-gaze'
import { getNomiWorkFaceChange } from './nomi-work-animation'
import { NomiFullscreenEffectLayer } from './NomiFullscreenEffectLayer'
import { getCrossScreenDurMs, isCrossScreenSpecialHat } from './fullscreen/nomi-fullscreen-overlay'
import type { NomiWorktreePrefs } from './nomi-worktree-prefs'
import { NomiSegmentedControl } from './NomiSettingsControls'

export const SETTINGS_PREVIEW_ID = '__orca_nomi_settings_preview__'

export type NomiStageAct = 'rest' | 'work' | 'cheer'

function StageBackdrop(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 34%, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 52%, transparent 72%), linear-gradient(180deg, transparent 70%, rgba(255,255,255,0.03) 80%, rgba(0,0,0,0.35) 100%)'
      }}
    />
  )
}

export function NomiSettingsStageCard({
  prefs,
  stageHat,
  stageExpr,
  previewAct,
  previewSince,
  moodLine,
  playingSkillBadge,
  onChangeAct,
  onSwapHat,
  onRandomSkill,
  onTriggerSkill,
  onUnlockStage,
  onResetPrefs
}: {
  prefs: NomiWorktreePrefs
  stageHat: NomiAvatarHatId
  stageExpr: NomiAvatarExpressionId | null
  previewAct: NomiStageAct
  previewSince: number
  moodLine: string
  playingSkillBadge: { hatId: NomiAvatarHatId; label: string } | null
  onChangeAct: (act: NomiStageAct) => void
  onSwapHat: () => void
  onRandomSkill: () => void
  onTriggerSkill: (hatId: NomiAvatarHatId, variantIdx?: number) => void
  onUnlockStage: () => void
  onResetPrefs: () => void
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const mouseRef = useRef(createNomiGazeTracker(156, 156))
  const tapCountRef = useRef<{ count: number; at: number }>({ count: 0, at: 0 })
  const dizzyUntilRef = useRef(0)
  const pressedRef = useRef(false)

  const activeEffect =
    prefs.activeEffect?.worktreeId === SETTINGS_PREVIEW_ID &&
    prefs.activeEffect.anchor === 'preview'
      ? prefs.activeEffect
      : null

  const activeHatMeta = NOMI_HATS.find((h) => h.id === stageHat) ?? NOMI_HATS[0]
  const activeFxMeta = NOMI_SPECIAL_EFFECTS[stageHat] ?? null
  const activeExprMeta = stageExpr
    ? (NOMI_EXPRESSIONS.find((e) => e.id === stageExpr) ?? null)
    : null
  const isCross = isCrossScreenSpecialHat(stageHat)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 156, 156)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let disposed = false

    const paint = (now: number): void => {
      if (disposed) {
        return
      }
      const nowMs = Date.now()
      const duration = activeEffect
        ? isCrossScreenSpecialHat(activeEffect.hatId)
          ? getCrossScreenDurMs(activeEffect.hatId)
          : 2400
        : 1
      const progress = activeEffect
        ? Math.min(0.999, Math.max(0, nowMs - activeEffect.startedAt) / duration)
        : 0

      let expr: NomiAvatarExpressionId = stageExpr ?? prefs.expression
      let faceChange: NomiFaceChangeTransition | undefined
      let tiltAngle = 0
      if (nowMs < dizzyUntilRef.current) {
        expr = 'astonishment'
        tiltAngle = Math.sin(now / 70) * 14
      } else if (previewAct === 'cheer') {
        expr = 'jubilation'
        tiltAngle = Math.sin(now / 120) * 8
      } else if (previewAct === 'work') {
        if (prefs.workAnim === 'face_change') {
          const fc = getNomiWorkFaceChange({
            identity: SETTINGS_PREVIEW_ID,
            startedAt: previewSince,
            now: nowMs,
            baseExpression: prefs.expression,
            preferredStyle: prefs.faceChangeStyle
          })
          expr = fc.expression
          faceChange = fc.transition
        } else {
          expr = 'excitement'
          tiltAngle = Math.sin(now / 140) * 7
        }
      }

      advanceNomiGaze(mouseRef.current)
      ctx.save()
      ctx.clearRect(0, 0, 156, 156)
      if (pressedRef.current) {
        ctx.translate(78, 78)
        ctx.scale(1.06, 0.93)
        ctx.translate(-78, -78)
      }
      renderNomiAvatar(
        ctx,
        {
          expression: expr,
          hat: stageHat,
          bezel: prefs.bezel,
          eyeGlow: prefs.eyeGlow,
          customBezelColor: prefs.customBezelColor,
          customEyeGlowColor: prefs.customEyeGlowColor,
          cyberOptics: prefs.cyberOptics,
          showBody: true,
          tiltAngle,
          yawAngle: 0,
          lookMode: prefs.lookMode,
          headFollowDeg: 18,
          interactiveLook: prefs.mouseGaze,
          ambientBreathe: !reducedMotion,
          fastMotion: Boolean(faceChange || previewAct === 'cheer' || pressedRef.current),
          specialEffect: activeEffect
            ? { id: activeEffect.hatId, progress, variantIndex: activeEffect.variantIndex }
            : null
        },
        now / 1000,
        156,
        156,
        prefs.mouseGaze ? mouseRef.current.current : undefined,
        faceChange
      )
      ctx.restore()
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
    prefs.bezel,
    prefs.customBezelColor,
    prefs.customEyeGlowColor,
    prefs.cyberOptics,
    prefs.expression,
    prefs.eyeGlow,
    prefs.faceChangeStyle,
    prefs.lookMode,
    prefs.mouseGaze,
    prefs.workAnim,
    previewAct,
    previewSince,
    stageExpr,
    stageHat
  ])

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/70 bg-card/60 p-3.5">
      <div className="relative flex size-[172px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border border-white/10 bg-[#14161A]">
        <StageBackdrop />
        <canvas
          ref={canvasRef}
          className="relative z-10 size-[156px] cursor-pointer"
          aria-label="NOMI 3D 座舱舞台"
          onPointerMove={(event) => {
            if (!prefs.mouseGaze) {
              return
            }
            setNomiGazeTargetFromPointer(
              mouseRef.current,
              event.clientX,
              event.clientY,
              event.currentTarget.getBoundingClientRect()
            )
          }}
          onPointerLeave={() => {
            pressedRef.current = false
            centerNomiGazeTarget(mouseRef.current)
          }}
          onPointerDown={() => {
            pressedRef.current = true
            const now = Date.now()
            if (now - tapCountRef.current.at < 900) {
              tapCountRef.current.count += 1
            } else {
              tapCountRef.current.count = 1
            }
            tapCountRef.current.at = now
            if (tapCountRef.current.count >= 5) {
              dizzyUntilRef.current = now + 1800
              tapCountRef.current.count = 0
            }
          }}
          onPointerUp={() => {
            pressedRef.current = false
          }}
          onDoubleClick={onSwapHat}
        />
        {activeEffect ? (
          <NomiFullscreenEffectLayer effect={activeEffect} avatarRef={canvasRef} />
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 basis-[260px] flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[15px] font-bold text-foreground">
                NOMI Companion · 摸鱼工坊
              </span>
              <span className="rounded-full border border-border/70 bg-muted/60 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                {activeHatMeta.name}
              </span>
              {activeExprMeta ? (
                <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                  表情：{activeExprMeta.name}
                </span>
              ) : null}
            </div>
            <p className="line-clamp-2 text-[11px] text-muted-foreground">{moodLine}</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 shrink-0 px-2.5 text-xs"
            onClick={onResetPrefs}
          >
            恢复默认
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NomiSegmentedControl<NomiStageAct>
            value={previewAct}
            options={[
              { value: 'rest', label: '静默' },
              { value: 'work', label: '运行变脸' },
              { value: 'cheer', label: '完成撒花' }
            ]}
            onChange={onChangeAct}
          />
          <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={onSwapHat}>
            换个造型
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 px-2.5 text-xs font-medium"
            onClick={onRandomSkill}
          >
            随机来发大招
          </Button>
          {stageExpr || stageHat !== 'libin' ? (
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={onUnlockStage}>
              取消锁定
            </Button>
          ) : null}
        </div>

        {activeFxMeta ? (
          <div
            className={cn(
              'flex flex-col gap-1.5 overflow-hidden rounded-lg border px-2.5 py-2',
              isCross ? 'border-sky-400/30 bg-sky-400/10' : 'border-amber-500/30 bg-amber-500/10'
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn('text-xs font-semibold', isCross ? 'text-sky-300' : 'text-amber-300')}
              >
                {isCross ? '全屏大招' : '头像大招'} · {activeFxMeta.name}
              </span>
              {!activeFxMeta.variants?.length ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 border-white/15 bg-card/70 px-2 text-[11px]"
                  onClick={() => onTriggerSkill(stageHat)}
                >
                  释放 · {activeFxMeta.name}
                </Button>
              ) : null}
            </div>
            {activeFxMeta.variants?.length ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeFxMeta.variants.map((variant, idx) => {
                  const isPlaying =
                    playingSkillBadge?.hatId === stageHat &&
                    playingSkillBadge.label === variant.label
                  return (
                    <button
                      key={`${stageHat}:${idx}:${variant.label}`}
                      type="button"
                      onClick={() => onTriggerSkill(stageHat, idx)}
                      className={cn(
                        'cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-semibold text-foreground transition-colors',
                        isPlaying
                          ? 'border-blue-400 bg-blue-500/30'
                          : 'border-slate-400/30 bg-card/80 hover:border-blue-400/60'
                      )}
                    >
                      ▶ {variant.label}
                    </button>
                  )
                })}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2 text-[11px]"
                  onClick={() => onTriggerSkill(stageHat)}
                >
                  随机招式
                </Button>
              </div>
            ) : null}
            <p className="line-clamp-2 text-[11px] text-muted-foreground">{activeFxMeta.desc}</p>
          </div>
        ) : null}

        <p className="truncate text-[11px] text-muted-foreground/70">
          滑过注视 · 长按捏脸 · 连戳 5 下眩晕 · 双击 3D 换装
        </p>
      </div>
    </div>
  )
}
