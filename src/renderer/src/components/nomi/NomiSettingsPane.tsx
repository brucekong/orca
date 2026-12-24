import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  NOMI_EXPRESSIONS,
  NOMI_HATS,
  NOMI_SPECIAL_EFFECTS,
  type NomiAvatarExpressionId,
  type NomiAvatarHatId,
  type NomiExpressionCategory,
  type NomiMusicGroup
} from './nomi-avatar-data'
import { isCrossScreenSpecialHat } from './fullscreen/nomi-fullscreen-overlay'
import {
  getNomiWorktreePrefs,
  playNomiSpecialEffect,
  resetNomiPreferences,
  subscribeNomiWorktreePrefs,
  updateNomiPreferences
} from './nomi-worktree-prefs'
import { NomiSegmentedControl } from './NomiSettingsControls'
import { NomiSettingsAppearanceTab } from './NomiSettingsAppearanceTab'
import {
  NomiSettingsStageCard,
  SETTINGS_PREVIEW_ID,
  type NomiStageAct
} from './NomiSettingsStageCard'
import { NomiSettingsExpressionsTab, NomiSettingsHatsTab } from './NomiSettingsCatalogTabs'

type SettingsTabId = 'prefs' | 'hats' | 'exprs'

const SKILL_HAT_LIST = NOMI_HATS.filter((h) => Boolean(NOMI_SPECIAL_EFFECTS[h.id]))

const DEFAULT_MOOD =
  '滑过舞台体验 3D 注视，按住可捏脸回弹，下方可直接挑造型、表情或放全屏大招摸鱼。'

export function NomiSettingsPane(): React.JSX.Element {
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const [settingsTab, setSettingsTab] = useState<SettingsTabId>('prefs')
  const [previewAct, setPreviewAct] = useState<NomiStageAct>('rest')
  const [previewSince, setPreviewSince] = useState(() => Date.now())
  const [stageHat, setStageHat] = useState<NomiAvatarHatId>('libin')
  const [stageExpr, setStageExpr] = useState<NomiAvatarExpressionId | null>(null)
  const [playingSkillBadge, setPlayingSkillBadge] = useState<{
    hatId: NomiAvatarHatId
    label: string
  } | null>(null)
  const [openPicker, setOpenPicker] = useState<'bezel' | 'eye' | null>(null)
  const [moodLine, setMoodLine] = useState(DEFAULT_MOOD)
  const [exprCat, setExprCat] = useState<'all' | NomiExpressionCategory>('joy')
  const [musicGroup, setMusicGroup] = useState<'all' | NomiMusicGroup>('all')
  const [exprAutoPlay, setExprAutoPlay] = useState(false)
  const skillBadgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (skillBadgeTimerRef.current !== null) {
        clearTimeout(skillBadgeTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!exprAutoPlay) {
      return
    }
    const list = NOMI_EXPRESSIONS.filter((e) => {
      if (exprCat === 'all') {
        return true
      }
      if (e.category !== exprCat) {
        return false
      }
      if (exprCat === 'music' && musicGroup !== 'all') {
        return e.musicGroup === musicGroup
      }
      return true
    })
    if (list.length === 0) {
      return
    }
    const timer = setInterval(() => {
      setStageExpr((current) => {
        const curIdx = current ? list.findIndex((x) => x.id === current) : -1
        const next = list[(curIdx + 1) % list.length]
        setMoodLine(`自动巡演中 · ${next.name}：${next.desc}`)
        return next.id
      })
      setPreviewAct('rest')
    }, 1800)
    return () => clearInterval(timer)
  }, [exprAutoPlay, exprCat, musicGroup])

  const setPref = (patch: Parameters<typeof updateNomiPreferences>[0], line?: string): void => {
    updateNomiPreferences(patch)
    if (line) {
      setMoodLine(line)
    }
  }

  const handleResetPrefs = (): void => {
    setOpenPicker(null)
    setPreviewAct('rest')
    setStageHat('libin')
    setStageExpr(null)
    setExprAutoPlay(false)
    resetNomiPreferences()
    setMoodLine('已恢复默认标准尺寸（24px）、镜面铝银边框与冷白眼神。')
  }

  const handleSwapHat = (): void => {
    const pool = NOMI_HATS.filter((h) => h.id !== stageHat)
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? NOMI_HATS[0]
    setStageHat(chosen.id)
    setStageExpr(null)
    setExprAutoPlay(false)
    setMoodLine(`已通过 3D 变脸随机换装「${chosen.name}」。`)
  }

  const triggerStageSkill = (hatId: NomiAvatarHatId, variantIdx?: number): void => {
    const fx = NOMI_SPECIAL_EFFECTS[hatId]
    if (!fx) {
      return
    }
    setStageHat(hatId)
    setStageExpr(null)
    setExprAutoPlay(false)
    setPreviewAct('rest')

    const vLabel =
      typeof variantIdx === 'number' && fx.variants?.[variantIdx]
        ? fx.variants[variantIdx].label
        : fx.name
    setPlayingSkillBadge({ hatId, label: vLabel })
    setMoodLine(`释放大招「${vLabel}」：${fx.desc}`)

    if (skillBadgeTimerRef.current !== null) {
      clearTimeout(skillBadgeTimerRef.current)
    }
    skillBadgeTimerRef.current = setTimeout(
      () => {
        skillBadgeTimerRef.current = null
        setPlayingSkillBadge(null)
      },
      isCrossScreenSpecialHat(hatId) ? Math.max(4800, fx.durationMs) : fx.durationMs
    )
    playNomiSpecialEffect(SETTINGS_PREVIEW_ID, hatId, 'preview', variantIdx)
  }

  const triggerRandomSkill = (): void => {
    if (SKILL_HAT_LIST.length === 0) {
      return
    }
    const pool = SKILL_HAT_LIST.filter((h) => h.id !== stageHat)
    const pickFrom = pool.length > 0 ? pool : SKILL_HAT_LIST
    const chosen = pickFrom[Math.floor(Math.random() * pickFrom.length)]
    triggerStageSkill(chosen.id)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <NomiSettingsStageCard
        prefs={prefs}
        stageHat={stageHat}
        stageExpr={stageExpr}
        previewAct={previewAct}
        previewSince={previewSince}
        moodLine={moodLine}
        playingSkillBadge={playingSkillBadge}
        onChangeAct={(next) => {
          setExprAutoPlay(false)
          if (next !== 'rest') {
            setStageExpr(null)
          }
          setPreviewAct(next)
          setPreviewSince(Date.now())
          if (next === 'work') {
            setMoodLine(
              prefs.workAnim === 'face_change'
                ? '运行态：按所选转场风格连续 3D 变脸。'
                : '运行态：跟随节拍律动蹦跳。'
            )
          } else if (next === 'cheer') {
            setMoodLine('完成态：1.6 秒欢呼蹦跳 + 外圈彩色礼花（全屏大招随造型联动）。')
          } else {
            setMoodLine(DEFAULT_MOOD)
          }
        }}
        onSwapHat={handleSwapHat}
        onRandomSkill={triggerRandomSkill}
        onTriggerSkill={triggerStageSkill}
        onUnlockStage={() => {
          setStageHat('libin')
          setStageExpr(null)
          setExprAutoPlay(false)
          setMoodLine('已还原舞台默认造型（斌哥 · 蔚来换电）。')
        }}
        onResetPrefs={handleResetPrefs}
      />

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <NomiSegmentedControl<SettingsTabId>
          value={settingsTab}
          options={[
            { value: 'prefs', label: '外观设置' },
            { value: 'hats', label: `造型与大招 (${NOMI_HATS.length})` },
            { value: 'exprs', label: `表情图鉴 (${NOMI_EXPRESSIONS.length})` }
          ]}
          onChange={setSettingsTab}
        />
        <span className="text-[11px] text-muted-foreground">
          {settingsTab === 'prefs'
            ? '调整全局尺寸、金属边框、眼神光色与变脸转场'
            : settingsTab === 'hats'
              ? '点击卡片上台试穿；带大招角色可直接点「试放」全屏摸鱼'
              : '点击任意表情在上方 3D 舞台定格演绎，支持自动巡演'}
        </span>
      </div>

      {settingsTab === 'prefs' ? (
        <NomiSettingsAppearanceTab
          prefs={prefs}
          openPicker={openPicker}
          onChangeOpenPicker={setOpenPicker}
          onSetPref={setPref}
        />
      ) : null}

      {settingsTab === 'hats' ? (
        <NomiSettingsHatsTab
          prefs={prefs}
          activeStageHat={stageHat}
          onSelectHat={(hatId) => {
            const meta = NOMI_HATS.find((h) => h.id === hatId)
            setStageHat(hatId)
            setStageExpr(null)
            setPreviewAct('rest')
            setMoodLine(meta ? `舞台已换装「${meta.name}」：${meta.desc}` : '舞台已切换新造型。')
          }}
          onTriggerSkill={(hatId) => triggerStageSkill(hatId)}
        />
      ) : null}

      {settingsTab === 'exprs' ? (
        <NomiSettingsExpressionsTab
          prefs={prefs}
          stageExpr={stageExpr}
          exprAutoPlay={exprAutoPlay}
          exprCat={exprCat}
          musicGroup={musicGroup}
          onChangeExprCat={setExprCat}
          onChangeMusicGroup={setMusicGroup}
          onToggleAutoPlay={() => setExprAutoPlay((prev) => !prev)}
          onSelectExpr={(exprId) => {
            const meta = NOMI_EXPRESSIONS.find((e) => e.id === exprId)
            setExprAutoPlay(false)
            setStageExpr(exprId)
            setPreviewAct('rest')
            setMoodLine(meta ? `舞台定格表情「${meta.name}」：${meta.desc}` : '舞台已切换表情。')
          }}
          onRandomExpr={() => {
            const list = NOMI_EXPRESSIONS.filter((e) => {
              if (exprCat === 'all') {
                return true
              }
              if (e.category !== exprCat) {
                return false
              }
              if (exprCat === 'music' && musicGroup !== 'all') {
                return e.musicGroup === musicGroup
              }
              return true
            })
            if (list.length === 0) {
              return
            }
            const chosen = list[Math.floor(Math.random() * list.length)]
            setExprAutoPlay(false)
            setStageExpr(chosen.id)
            setPreviewAct('rest')
            setMoodLine(`舞台定格表情「${chosen.name}」：${chosen.desc}`)
          }}
        />
      ) : null}
    </div>
  )
}
