import type React from 'react'
import { cn } from '@/lib/class-names'

export function NomiSegmentedControl<T extends string>({
  options,
  value,
  onChange
}: {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}): React.JSX.Element {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-border/70 bg-muted/50 p-0.5">
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors',
              active
                ? 'border-border bg-card font-semibold text-foreground shadow-2xs'
                : 'border-transparent bg-transparent font-normal text-muted-foreground hover:text-foreground'
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export function NomiToggleSwitch({
  checked,
  onToggle,
  ariaLabel
}: {
  checked: boolean
  onToggle: (next: boolean) => void
  ariaLabel: string
}): React.JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onToggle(!checked)}
      className={cn(
        'flex h-6 w-[42px] shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors',
        checked
          ? 'justify-end border-emerald-500/60 bg-emerald-500'
          : 'justify-start border-white/15 bg-slate-400/30'
      )}
    >
      <span className="size-[18px] rounded-full bg-white shadow-xs" />
    </button>
  )
}

export function NomiPanelCard({
  title,
  subtitle,
  children
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="flex min-w-[340px] flex-1 flex-col overflow-hidden rounded-xl border border-border/70 bg-card/60">
      <div className="flex flex-col gap-0.5 border-b border-border/70 px-[18px] py-[13px]">
        <div className="text-[13px] font-semibold text-foreground">{title}</div>
        <div className="text-[11px] text-muted-foreground">{subtitle}</div>
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  )
}

export function NomiCardRow({
  title,
  desc,
  divider,
  vertical,
  extra,
  children
}: {
  title: string
  desc: string
  divider?: boolean
  vertical?: boolean
  extra?: React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 px-[18px] py-[13px]',
        divider && 'border-t border-border/70'
      )}
    >
      <div
        className={cn(
          'flex justify-between',
          vertical ? 'flex-col items-stretch gap-2.5' : 'flex-row items-center gap-3'
        )}
      >
        <div className={cn('flex min-w-0 flex-col gap-0.5', !vertical && 'flex-1')}>
          <div className="text-[13px] font-medium text-foreground">{title}</div>
          <div className="text-[11px] text-muted-foreground">{desc}</div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>
      </div>
      {extra}
    </div>
  )
}

export function NomiFilterChip({
  label,
  active,
  onPress
}: {
  label: string
  active: boolean
  onPress: () => void
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onPress}
      className={cn(
        'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] transition-colors',
        active
          ? 'border-[#84CC16] bg-sky-400/15 font-semibold text-foreground'
          : 'border-border/70 bg-muted/40 font-medium text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
    </button>
  )
}
