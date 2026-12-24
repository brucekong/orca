import { ChevronDown, RotateCcw, Sparkles } from 'lucide-react'
import { BotNomiCustomizer } from '@/components/bots/BotNomiCustomizer'
import { NomiBotAvatarCanvas } from '@/components/bots/NomiBotAvatarCanvas'
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import {
  DEFAULT_BOT_NOMI_CONFIG,
  type BotNomiConfig
} from '../../../../../shared/bots/bot-nomi-config'

export function SpaceNomiSection({
  nomiConfig,
  expanded,
  onToggleExpanded,
  onChange
}: {
  nomiConfig: BotNomiConfig | null
  expanded: boolean
  onToggleExpanded: () => void
  onChange: (next: BotNomiConfig | null) => void
}): React.JSX.Element {
  const t = useTranslate()

  return (
    <div className="rounded-lg border border-border bg-background/50 p-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleExpanded}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs font-medium text-foreground"
        >
          {nomiConfig ? (
            <span className="relative flex size-6 shrink-0 items-center justify-center">
              <NomiBotAvatarCanvas config={nomiConfig} defaultSize={24} interactive={false} />
            </span>
          ) : (
            <Sparkles className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate">{t('sidebar.spaces.nomiTheme', 'NOMI 主题形象')}</span>
          <span className="text-2xs font-normal text-muted-foreground">
            {nomiConfig
              ? t('sidebar.spaces.nomiBound', '已绑定')
              : t('sidebar.spaces.nomiDefault', '默认')}
          </span>
          <ChevronDown
            className={cn(
              'ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform',
              expanded && 'rotate-180'
            )}
          />
        </button>
        {nomiConfig ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            title={t('sidebar.spaces.resetNomiTheme', '恢复默认 NOMI')}
            className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3" />
          </button>
        ) : null}
      </div>
      {expanded ? (
        <BotNomiCustomizer
          value={nomiConfig ?? DEFAULT_BOT_NOMI_CONFIG}
          onChange={(next) => onChange(next)}
        />
      ) : null}
    </div>
  )
}
