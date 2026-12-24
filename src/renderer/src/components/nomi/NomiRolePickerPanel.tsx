import React, { useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/class-names'
import { NomiRoleGridCard } from './NomiRoleCardAvatar'
import { ALL_ROLE_ITEMS, NomiRoleHeroCanvas, SPECIAL_ROLE_ITEMS } from './NomiRolePickerHero'
import {
  NOMI_HATS,
  NOMI_SPECIAL_EFFECTS,
  type NomiAvatarHatId,
  type NomiHatCategory
} from './nomi-avatar-data'
import {
  centerNomiGazeTarget,
  createNomiGazeTracker,
  setNomiGazeTargetFromPointer
} from './nomi-gaze'
import {
  getNomiWorktreePrefs,
  playNomiSpecialEffect,
  setNomiWorktreeHat,
  subscribeNomiWorktreePrefs
} from './nomi-worktree-prefs'

type RoleTabId = 'special' | 'all' | NomiHatCategory

const ROLE_TABS: readonly { id: RoleTabId; label: string }[] = [
  { id: 'special', label: '大招' },
  { id: 'all', label: '全部' },
  { id: 'hero', label: '英雄' },
  { id: 'mecha', label: '机甲' },
  { id: 'fantasy', label: '幻想' },
  { id: 'guofeng', label: '国风' },
  { id: 'career', label: '职业' },
  { id: 'classic', label: '经典' }
]

export function NomiRolePickerPanel({
  worktreeId,
  selectedHat: controlledHat,
  onSelectHat
}: {
  worktreeId: string
  selectedHat?: NomiAvatarHatId
  onSelectHat?: (hat: NomiAvatarHatId) => void
}): React.JSX.Element {
  const prefs = useSyncExternalStore(
    subscribeNomiWorktreePrefs,
    getNomiWorktreePrefs,
    getNomiWorktreePrefs
  )
  const selectedHat = controlledHat ?? prefs.hatsByWorktreeId[worktreeId] ?? prefs.defaultHat
  const applyHat = (hat: NomiAvatarHatId): void => {
    if (onSelectHat) {
      onSelectHat(hat)
    } else {
      setNomiWorktreeHat(worktreeId, hat)
    }
  }
  const [activeTab, setActiveTab] = useState<RoleTabId>('special')
  const [searchQuery, setSearchQuery] = useState('')
  const [previewHat, setPreviewHat] = useState<NomiAvatarHatId | null>(null)
  const [playingSkill, setPlayingSkill] = useState<{
    hatId: NomiAvatarHatId
    idx: number | null
  } | null>(null)
  const [hoveredSkillIdx, setHoveredSkillIdx] = useState<number | null>(null)
  const mouseRef = useRef(createNomiGazeTracker(160, 160))

  const shownHatId = previewHat ?? selectedHat
  const previewItem = useMemo(
    () => ALL_ROLE_ITEMS.find((x) => x.id === shownHatId) ?? ALL_ROLE_ITEMS[0],
    [shownHatId]
  )
  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      return ALL_ROLE_ITEMS.filter((x) =>
        `${x.id} ${x.name} ${x.nameEn} ${x.sub} ${x.lookDesc} ${x.skillName ?? ''} ${x.skillDesc ?? ''}`
          .toLowerCase()
          .includes(q)
      )
    }
    if (activeTab === 'all') {
      return ALL_ROLE_ITEMS
    }
    return activeTab === 'special'
      ? SPECIAL_ROLE_ITEMS
      : ALL_ROLE_ITEMS.filter((x) => x.category === activeTab)
  }, [activeTab, searchQuery])

  const triggerSkill = (hatId: NomiAvatarHatId, variantIdx?: number): void => {
    if (!NOMI_SPECIAL_EFFECTS[hatId]) {
      return
    }
    setPreviewHat(hatId)
    setPlayingSkill({ hatId, idx: variantIdx ?? null })
    playNomiSpecialEffect(worktreeId, hatId, 'preview', variantIdx)
  }

  const cycleNextHat = (): void => {
    const idx = NOMI_HATS.findIndex((h) => h.id === selectedHat)
    const next = NOMI_HATS[(idx + 1) % NOMI_HATS.length]
    if (next) {
      setPreviewHat(null)
      setPlayingSkill(null)
      setHoveredSkillIdx(null)
      applyHat(next.id)
    }
  }

  const variantHint = (() => {
    const vars = previewItem.variants
    if (!vars || vars.length === 0) {
      return ''
    }
    const hovV = hoveredSkillIdx != null ? vars[hoveredSkillIdx] : null
    if (hovV) {
      return `${hovV.label}：${hovV.desc}`
    }
    const playV =
      playingSkill?.hatId === previewItem.id && playingSkill.idx != null
        ? vars[playingSkill.idx]
        : null
    if (playV) {
      return `试放中 · ${playV.label}：${playV.desc}`
    }
    return `共 ${vars.length} 招（完成任务时随机施展），点击任意招式立即试放`
  })()

  return (
    <div
      className="flex w-full flex-col gap-2.5 p-2.5 text-popover-foreground"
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
        centerNomiGazeTarget(mouseRef.current)
        setHoveredSkillIdx(null)
      }}
    >
      <div className="flex min-h-[192px] items-center gap-4 rounded-xl border border-slate-400/20 bg-slate-950/60 p-4">
        <NomiRoleHeroCanvas
          worktreeId={worktreeId}
          hatId={previewItem.id}
          hasSpecial={previewItem.hasSpecial}
          mouseRef={mouseRef}
          onTrigger={() => triggerSkill(previewItem.id)}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-lg leading-6 font-semibold text-foreground">
              {previewItem.name}
            </span>
            <span className="rounded-full bg-slate-400/15 px-1.5 py-0.5 text-[10px] leading-tight font-semibold text-muted-foreground">
              {previewItem.catLabel}
            </span>
            {previewItem.skillBadge ? (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] leading-tight font-semibold',
                  previewItem.isCross
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-amber-500/20 text-amber-300'
                )}
              >
                {previewItem.skillBadge}
              </span>
            ) : null}
          </div>

          <p className="line-clamp-2 text-xs leading-[17px] text-muted-foreground">
            {previewItem.lookDesc}
          </p>

          {previewItem.variants && previewItem.variants.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {previewItem.variants.map((variant, idx) => {
                  const isPlaying =
                    playingSkill?.hatId === previewItem.id && playingSkill.idx === idx
                  return (
                    <button
                      key={`${previewItem.id}:${idx}:${variant.label}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        triggerSkill(previewItem.id, idx)
                      }}
                      onMouseEnter={() => setHoveredSkillIdx(idx)}
                      onMouseLeave={() =>
                        setHoveredSkillIdx((prev) => (prev === idx ? null : prev))
                      }
                      className={cn(
                        'cursor-pointer rounded-md border px-2 py-1 text-[11px] leading-[15px] font-semibold transition-colors',
                        isPlaying
                          ? previewItem.isCross
                            ? 'border-blue-400 bg-blue-500/35 text-white'
                            : 'border-amber-400 bg-amber-500/30 text-white'
                          : previewItem.isCross
                            ? 'border-blue-400/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
                            : 'border-amber-400/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                      )}
                    >
                      ▶ {variant.label}
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    triggerSkill(previewItem.id)
                  }}
                  className="cursor-pointer rounded-md border border-slate-400/30 bg-slate-400/15 px-2 py-1 text-[11px] leading-[15px] font-medium text-foreground hover:bg-slate-400/25"
                >
                  ✦ 随机
                </button>
              </div>
              <p
                className={cn(
                  'line-clamp-2 min-h-[32px] text-[11px] leading-4',
                  hoveredSkillIdx != null ||
                    (playingSkill?.hatId === previewItem.id && playingSkill.idx != null)
                    ? previewItem.isCross
                      ? 'text-blue-300'
                      : 'text-amber-300'
                    : 'text-muted-foreground'
                )}
              >
                {variantHint}
              </p>
            </div>
          ) : previewItem.hasSpecial ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    triggerSkill(previewItem.id)
                  }}
                  className={cn(
                    'cursor-pointer rounded-md border px-2.5 py-1 text-[11px] leading-[15px] font-semibold transition-colors',
                    playingSkill?.hatId === previewItem.id
                      ? previewItem.isCross
                        ? 'border-blue-400 bg-blue-500/35 text-white'
                        : 'border-amber-400 bg-amber-500/30 text-white'
                      : previewItem.isCross
                        ? 'border-blue-400/40 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
                        : 'border-amber-400/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                  )}
                >
                  ▶ {previewItem.skillName ?? '试放大招'}
                </button>
              </div>
              <p className="line-clamp-2 min-h-[32px] text-[11px] leading-4 text-muted-foreground">
                {previewItem.skillDesc ?? ''}
              </p>
            </div>
          ) : (
            <p className="text-[11px] leading-4 text-muted-foreground/75">
              经典外观造型 · 暂无专属大招
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1 rounded-lg bg-slate-400/10 p-[3px]">
          {ROLE_TABS.map((tab) => {
            const active = !searchQuery.trim() && activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setActiveTab(tab.id)
                }}
                className={cn(
                  'flex h-[26px] flex-1 cursor-pointer items-center justify-center rounded-md text-xs transition-colors',
                  active
                    ? 'border border-slate-400/20 bg-card font-semibold text-foreground'
                    : 'border border-transparent font-medium text-muted-foreground hover:text-foreground'
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
        <div className="relative w-36 shrink-0">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            placeholder="搜索角色…"
            className="h-8 w-full rounded-lg border border-slate-400/20 bg-slate-400/10 pr-6 pl-6 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="max-h-[300px] overflow-y-auto pr-0.5">
        <div className="grid grid-cols-2 gap-2">
          {visibleItems.map((item) => (
            <NomiRoleGridCard
              key={item.id}
              item={item}
              selected={selectedHat === item.id}
              onSelect={() => {
                setPreviewHat(null)
                setPlayingSkill(null)
                setHoveredSkillIdx(null)
                applyHat(item.id)
              }}
              onTrigger={() => triggerSkill(item.id)}
            />
          ))}
        </div>
      </div>

      <div className="border-t border-border/60 pt-1.5">
        <button
          type="button"
          onClick={cycleNextHat}
          className="flex h-7 w-full cursor-pointer items-center rounded-md px-2 text-left text-xs text-foreground hover:bg-accent"
        >
          下一个配饰（轮切）
        </button>
      </div>
    </div>
  )
}
