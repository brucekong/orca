import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import {
  DEFAULT_BOT_NOMI_CONFIG,
  type BotNomiConfig
} from '../../../../shared/bots/bot-nomi-config'
import {
  NOMI_BEZELS,
  NOMI_EXPRESSIONS,
  NOMI_EYE_GLOWS,
  NOMI_HAT_CATEGORIES,
  NOMI_HATS,
  NOMI_SPECIAL_EFFECTS,
  type NomiExpressionCategory,
  type NomiHatCategory
} from '@/components/nomi/nomi-avatar-data'

const EXPRESSION_CATEGORIES: { id: NomiExpressionCategory; label: string; icon: string }[] = [
  { id: 'joy', label: 'Joy', icon: '🌟' },
  { id: 'relax', label: 'Relax', icon: '☕' },
  { id: 'think', label: 'Think', icon: '💡' },
  { id: 'music', label: 'Music', icon: '🎵' }
]

/** Compact customizer for a bot's NOMI avatar: expression, accessory hat, bezel, and eye glow. */
export function BotNomiCustomizer({
  value,
  onChange
}: {
  value: BotNomiConfig
  onChange: (next: BotNomiConfig) => void
}): React.JSX.Element {
  const t = useTranslate()
  const config = { ...DEFAULT_BOT_NOMI_CONFIG, ...value }
  const currentExpr = NOMI_EXPRESSIONS.find((e) => e.id === config.expression)
  const [exprCategory, setExprCategory] = useState<NomiExpressionCategory>(
    currentExpr?.category ?? 'think'
  )
  const [hatCategory, setHatCategory] = useState<'all' | NomiHatCategory>('all')
  const [hatQuery, setHatQuery] = useState('')

  const expressions = NOMI_EXPRESSIONS.filter((e) => e.category === exprCategory)
  const q = hatQuery.trim().toLowerCase()
  const hats = NOMI_HATS.filter((h) => {
    if (!q && hatCategory !== 'all' && h.id !== 'none' && h.category !== hatCategory) {
      return false
    }
    if (!q) {
      return true
    }
    const fx = NOMI_SPECIAL_EFFECTS[h.id]
    return `${h.id} ${h.name} ${h.nameEn} ${h.desc} ${fx?.name ?? ''}`.toLowerCase().includes(q)
  })

  const patch = (partial: Partial<BotNomiConfig>): void => {
    onChange({ ...config, ...partial })
  }

  return (
    <div className="mt-2.5 flex flex-col gap-2.5 border-t border-border/60 pt-2.5">
      {/* Expressions */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-medium text-muted-foreground">
            {t('bots.nomi.expression', 'Expression')}
          </span>
          <div className="flex items-center gap-0.5">
            {EXPRESSION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={exprCategory === cat.id}
                onClick={() => setExprCategory(cat.id)}
                className={cn(
                  'cursor-pointer rounded px-1.5 py-0.5 text-[10px] transition-colors',
                  exprCategory === cat.id
                    ? 'bg-foreground/10 font-medium text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
        </div>
        <div className="scrollbar-sleek grid max-h-24 grid-cols-4 gap-1 overflow-y-auto pr-0.5">
          {expressions.map((expr) => {
            const selected = config.expression === expr.id
            return (
              <Tooltip key={expr.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => patch({ expression: expr.id })}
                    className={cn(
                      'flex cursor-pointer items-center gap-1 truncate rounded-md border px-1.5 py-1 text-left text-[11px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      selected
                        ? 'border-foreground/50 bg-foreground/10 font-medium text-foreground'
                        : 'border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                    )}
                  >
                    <span className="shrink-0">{expr.icon}</span>
                    <span className="truncate">{expr.nameEn}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={4}>
                  {expr.nameEn} ({expr.name})
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </div>

      {/* Hats / Accessories */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-medium text-muted-foreground">
            {t('bots.nomi.hat', 'Accessory')} ({hats.length})
          </span>
          <div className="scrollbar-sleek flex items-center gap-0.5 overflow-x-auto">
            {NOMI_HAT_CATEGORIES.map((cat) => (
              <Tooltip key={cat.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-pressed={!q && hatCategory === cat.id}
                    onClick={() => {
                      setHatQuery('')
                      setHatCategory(cat.id)
                    }}
                    className={cn(
                      'shrink-0 cursor-pointer rounded px-1 py-0.5 text-[11px] transition-colors',
                      !q && hatCategory === cat.id
                        ? 'bg-foreground/10 text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {cat.icon}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={4}>
                  {cat.name}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={hatQuery}
            onChange={(e) => setHatQuery(e.currentTarget.value)}
            placeholder={t('bots.nomi.searchHat', 'Search accessories…')}
            className="h-6 w-full rounded-md border border-border/60 bg-muted/30 pr-6 pl-6 text-[11px] text-foreground placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
          />
          {hatQuery ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setHatQuery('')}
              className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </div>
        <div className="scrollbar-sleek grid max-h-48 grid-cols-2 gap-1 overflow-y-auto pr-0.5">
          {hats.map((hat) => {
            const selected = (config.hat ?? 'none') === hat.id
            return (
              <Tooltip key={hat.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={hat.name}
                    aria-pressed={selected}
                    onClick={() => patch({ hat: hat.id })}
                    className={cn(
                      'flex cursor-pointer items-center gap-1.5 truncate rounded-md border px-1.5 py-1 text-left text-[11px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      selected
                        ? 'border-foreground/50 bg-foreground/10 font-medium text-foreground'
                        : 'border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                    )}
                  >
                    <span className="shrink-0">{hat.icon}</span>
                    <span className="truncate">{hat.name}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={4}>
                  {hat.name} ({hat.nameEn})
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </div>

      {/* Bezel & Eye Glow */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">{t('bots.nomi.bezel', 'Bezel')}</span>
          <div className="flex items-center gap-1">
            {NOMI_BEZELS.map((bezel) => {
              const selected = (config.bezel ?? 'silver') === bezel.id && !config.customBezelColor
              return (
                <Tooltip key={bezel.id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={bezel.name}
                      aria-pressed={selected}
                      style={{ backgroundColor: bezel.color }}
                      onClick={() => patch({ bezel: bezel.id, customBezelColor: null })}
                      className={cn(
                        'size-3.5 cursor-pointer rounded-full border border-black/15 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/20',
                        selected && 'ring-2 ring-foreground ring-offset-1 ring-offset-popover'
                      )}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={4}>
                    {bezel.name}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">{t('bots.nomi.eyes', 'Eyes')}</span>
          <div className="flex items-center gap-1">
            {NOMI_EYE_GLOWS.map((glow) => {
              const selected = (config.eyeGlow ?? 'white') === glow.id && !config.customEyeGlowColor
              return (
                <Tooltip key={glow.id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={glow.name}
                      aria-pressed={selected}
                      style={{ backgroundColor: glow.color }}
                      onClick={() => patch({ eyeGlow: glow.id, customEyeGlowColor: null })}
                      className={cn(
                        'size-3.5 cursor-pointer rounded-full border border-black/15 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/20',
                        selected && 'ring-2 ring-foreground ring-offset-1 ring-offset-popover'
                      )}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={4}>
                    {glow.name}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
