import React, { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/class-names'
import {
  NOMI_EXPRESSIONS,
  NOMI_HAT_CATEGORIES,
  NOMI_HATS,
  NOMI_MUSIC_GROUPS,
  NOMI_SPECIAL_EFFECTS,
  type NomiAvatarExpressionId,
  type NomiAvatarHatId,
  type NomiExpressionCategory,
  type NomiHatCategory,
  type NomiMusicGroup
} from './nomi-avatar-data'
import { isCrossScreenSpecialHat } from './fullscreen/nomi-fullscreen-overlay'
import type { NomiWorktreePrefs } from './nomi-worktree-prefs'
import { NomiFilterChip } from './NomiSettingsControls'
import { ThumbNomiCanvas } from './NomiSettingsPreviewWidgets'

type HatFilterId = 'fullscreen' | 'avatar' | 'all' | NomiHatCategory

const HAT_CAT_LABELS: Record<NomiHatCategory, string> = {
  classic: '经典日常',
  guofeng: '国风东方',
  fantasy: '萌趣奇幻',
  career: '职业荣誉',
  mecha: '变形机甲',
  hero: '超级英雄'
}

const EXPR_CAT_TABS: readonly { id: 'all' | NomiExpressionCategory; label: string }[] = [
  { id: 'all', label: `全部 (${NOMI_EXPRESSIONS.length})` },
  { id: 'joy', label: '快乐礼赞' },
  { id: 'relax', label: '惬意休眠' },
  { id: 'think', label: '思考探索' },
  { id: 'music', label: '音乐季' }
]

export function NomiSettingsHatsTab({
  prefs,
  activeStageHat,
  onSelectHat,
  onTriggerSkill
}: {
  prefs: NomiWorktreePrefs
  activeStageHat: NomiAvatarHatId
  onSelectHat: (hatId: NomiAvatarHatId) => void
  onTriggerSkill: (hatId: NomiAvatarHatId) => void
}): React.JSX.Element {
  const [hatFilter, setHatFilter] = useState<HatFilterId>('fullscreen')
  const [hatSearch, setHatSearch] = useState('')

  const filteredHats = useMemo(() => {
    const q = hatSearch.trim().toLowerCase()
    return NOMI_HATS.filter((h) => {
      const fx = NOMI_SPECIAL_EFFECTS[h.id]
      const isCross = isCrossScreenSpecialHat(h.id)
      if (hatFilter === 'fullscreen' && !(fx && isCross)) {
        return false
      }
      if (hatFilter === 'avatar' && !(fx && !isCross)) {
        return false
      }
      if (
        hatFilter !== 'all' &&
        hatFilter !== 'fullscreen' &&
        hatFilter !== 'avatar' &&
        h.category !== hatFilter
      ) {
        return false
      }
      if (!q) {
        return true
      }
      return `${h.name} ${h.nameEn} ${h.desc} ${fx?.name ?? ''} ${fx?.desc ?? ''}`
        .toLowerCase()
        .includes(q)
    })
  }, [hatFilter, hatSearch])

  const visibleHats = filteredHats

  return (
    <div className="flex flex-col gap-3.5 rounded-xl border border-border/70 bg-card/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          <NomiFilterChip
            label="全屏大招"
            active={hatFilter === 'fullscreen'}
            onPress={() => setHatFilter('fullscreen')}
          />
          <NomiFilterChip
            label="头像大招"
            active={hatFilter === 'avatar'}
            onPress={() => setHatFilter('avatar')}
          />
          <NomiFilterChip
            label={`全部 (${NOMI_HATS.length})`}
            active={hatFilter === 'all'}
            onPress={() => setHatFilter('all')}
          />
          {NOMI_HAT_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
            <NomiFilterChip
              key={c.id}
              label={c.name}
              active={hatFilter === c.id}
              onPress={() => setHatFilter(c.id as HatFilterId)}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <Input
            placeholder="搜索角色或大招..."
            value={hatSearch}
            onChange={(event) => setHatSearch(event.currentTarget.value)}
            className="h-7 w-[190px] bg-muted/40 px-2.5 text-xs"
          />
          {hatSearch.trim().length > 0 ? (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs"
              onClick={() => setHatSearch('')}
            >
              清空
            </Button>
          ) : null}
        </div>
      </div>

      {visibleHats.length === 0 ? (
        <div className="py-7 text-center text-xs text-muted-foreground">
          未找到匹配的造型，试试清空搜索或切换分类。
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(248px,1fr))] gap-2.5">
          {visibleHats.map((h) => {
            const fx = NOMI_SPECIAL_EFFECTS[h.id]
            const isCross = isCrossScreenSpecialHat(h.id)
            const isSel = activeStageHat === h.id
            const variantCount = fx?.variants?.length ?? 0
            return (
              <div
                key={h.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectHat(h.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectHat(h.id)
                  }
                }}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-lg border-[1.5px] px-3 py-2 text-left transition-colors',
                  isSel
                    ? 'border-[#84CC16] bg-sky-400/10'
                    : 'border-border/70 bg-muted/30 hover:border-border hover:bg-muted/50'
                )}
              >
                <ThumbNomiCanvas hat={h.id} expression="excitement" prefs={prefs} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'truncate text-xs text-foreground',
                        isSel ? 'font-bold' : 'font-semibold'
                      )}
                    >
                      {h.name}
                    </span>
                    {fx ? (
                      <span
                        className={cn(
                          'shrink-0 rounded px-1.5 py-0.5 text-[9px] leading-none font-semibold',
                          isCross
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-amber-500/20 text-amber-300'
                        )}
                      >
                        {isCross
                          ? variantCount > 1
                            ? `全屏 · ${variantCount}招`
                            : '全屏'
                          : '头像'}
                      </span>
                    ) : null}
                  </div>
                  <span className="truncate text-[10px] text-muted-foreground">
                    {fx ? fx.name : (HAT_CAT_LABELS[h.category] ?? h.desc)}
                  </span>
                </div>
                {fx ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onTriggerSkill(h.id)
                    }}
                    className={cn(
                      'shrink-0 cursor-pointer rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors',
                      isCross
                        ? 'border-blue-400/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
                        : 'border-amber-400/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                    )}
                  >
                    试放
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function NomiSettingsExpressionsTab({
  prefs,
  stageExpr,
  exprAutoPlay,
  exprCat,
  musicGroup,
  onChangeExprCat,
  onChangeMusicGroup,
  onToggleAutoPlay,
  onSelectExpr,
  onRandomExpr
}: {
  prefs: NomiWorktreePrefs
  stageExpr: NomiAvatarExpressionId | null
  exprAutoPlay: boolean
  exprCat: 'all' | NomiExpressionCategory
  musicGroup: 'all' | NomiMusicGroup
  onChangeExprCat: (cat: 'all' | NomiExpressionCategory) => void
  onChangeMusicGroup: (grp: 'all' | NomiMusicGroup) => void
  onToggleAutoPlay: () => void
  onSelectExpr: (exprId: NomiAvatarExpressionId) => void
  onRandomExpr: () => void
}): React.JSX.Element {
  const [showAllExprs, setShowAllExprs] = useState(false)

  const filteredExpressions = useMemo(() => {
    return NOMI_EXPRESSIONS.filter((e) => {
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
  }, [exprCat, musicGroup])

  const visibleExpressions =
    exprCat === 'all' && !showAllExprs && filteredExpressions.length > 24
      ? filteredExpressions.slice(0, 24)
      : filteredExpressions

  return (
    <div className="flex flex-col gap-3.5 rounded-xl border border-border/70 bg-card/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {EXPR_CAT_TABS.map((item) => (
            <NomiFilterChip
              key={item.id}
              label={item.label}
              active={exprCat === item.id}
              onPress={() => {
                onChangeExprCat(item.id)
                setShowAllExprs(false)
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={exprAutoPlay ? 'secondary' : 'outline'}
            className="h-7 px-2.5 text-xs"
            onClick={onToggleAutoPlay}
          >
            {exprAutoPlay ? '停止连播' : '自动巡演'}
          </Button>
          <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={onRandomExpr}>
            随机表情
          </Button>
        </div>
      </div>

      {exprCat === 'music' ? (
        <div className="flex flex-wrap gap-1.5">
          {NOMI_MUSIC_GROUPS.map((g) => (
            <NomiFilterChip
              key={g.id}
              label={`${g.name} (${g.count})`}
              active={musicGroup === g.id}
              onPress={() => onChangeMusicGroup(g.id)}
            />
          ))}
        </div>
      ) : null}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(224px,1fr))] gap-2.5">
        {visibleExpressions.map((e) => {
          const isSel = stageExpr === e.id
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => onSelectExpr(e.id)}
              className={cn(
                'flex cursor-pointer items-center gap-2.5 rounded-lg border-[1.5px] px-3 py-2 text-left transition-colors',
                isSel
                  ? 'border-[#84CC16] bg-sky-400/10'
                  : 'border-border/70 bg-muted/30 hover:border-border hover:bg-muted/50'
              )}
            >
              <ThumbNomiCanvas hat="none" expression={e.id} prefs={prefs} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span
                  className={cn(
                    'truncate text-xs text-foreground',
                    isSel ? 'font-bold' : 'font-semibold'
                  )}
                >
                  {e.name}
                </span>
                <span className="truncate text-[10px] text-muted-foreground">{e.desc}</span>
              </div>
            </button>
          )
        })}
      </div>

      {filteredExpressions.length > visibleExpressions.length ? (
        <div className="flex justify-center pt-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs"
            onClick={() => setShowAllExprs(true)}
          >
            展开全部 {filteredExpressions.length} 套表情
          </Button>
        </div>
      ) : null}
    </div>
  )
}
