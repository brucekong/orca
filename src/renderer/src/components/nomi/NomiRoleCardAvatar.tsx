import React, { useEffect, useRef } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/class-names'
import type { NomiAvatarHatId } from './nomi-avatar-data'
import type { RoleDisplayItem } from './NomiRolePickerHero'
import { renderNomiAvatar } from './nomi-avatar-renderer'
import { configureNomiCanvas } from './nomi-canvas'

export function NomiRoleCardAvatar({ hatId }: { hatId: NomiAvatarHatId }): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) {
      return
    }
    configureNomiCanvas(canvas, context, 42, 42)
    renderNomiAvatar(
      context,
      {
        expression: 'excitement',
        hat: hatId,
        bezel: 'titanium',
        eyeGlow: 'white',
        showBody: true,
        tiltAngle: 0,
        yawAngle: 0,
        lookMode: '3d_head',
        headFollowDeg: 18,
        interactiveLook: false,
        ambientBreathe: false,
        fastMotion: false
      },
      0,
      42,
      42
    )
  }, [hatId])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none size-[42px] shrink-0"
      aria-hidden="true"
    />
  )
}

export function SpecialTriggerIcon({ isCross }: { isCross: boolean }): React.JSX.Element {
  return (
    <svg viewBox="0 0 26 26" className="size-[26px]" aria-hidden="true">
      <defs>
        <radialGradient id={isCross ? 'nomi-fx-cross' : 'nomi-fx-avatar'} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={isCross ? 'rgba(96,165,250,0.45)' : 'rgba(251,191,36,0.42)'}
          />
          <stop offset="100%" stopColor={isCross ? 'rgba(59,130,246,0)' : 'rgba(245,158,11,0)'} />
        </radialGradient>
      </defs>
      <circle
        cx="13"
        cy="13"
        r="12"
        fill={`url(#${isCross ? 'nomi-fx-cross' : 'nomi-fx-avatar'})`}
      />
      <circle
        cx="13"
        cy="13"
        r="10"
        fill="none"
        stroke={isCross ? 'rgba(147,197,253,0.85)' : 'rgba(253,224,71,0.82)'}
        strokeWidth="1.25"
      />
      <path
        d="M13 5.2 L14.8 11.2 L20.8 13 L14.8 14.8 L13 20.8 L11.2 14.8 L5.2 13 L11.2 11.2 Z"
        fill={isCross ? '#E0F2FE' : '#FEF08A'}
      />
    </svg>
  )
}

export function NomiRoleGridCard({
  item,
  selected,
  onSelect,
  onTrigger
}: {
  item: RoleDisplayItem
  selected: boolean
  onSelect: () => void
  onTrigger: () => void
}): React.JSX.Element {
  const variantCount = item.variants?.length ?? 0
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'flex h-[60px] cursor-pointer items-center gap-2.5 rounded-[9px] border px-2.5 py-2 transition-colors',
        selected
          ? 'border-[#84CC16] bg-[#84CC16]/10'
          : 'border-slate-400/15 bg-slate-400/5 hover:border-slate-400/30 hover:bg-slate-400/10'
      )}
    >
      <NomiRoleCardAvatar hatId={item.id} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'truncate text-xs text-foreground',
              selected ? 'font-semibold' : 'font-medium'
            )}
          >
            {item.name}
          </span>
          {item.hasSpecial ? (
            <span
              className={cn(
                'shrink-0 rounded px-1.5 py-0.5 text-[9px] leading-none font-semibold',
                item.isCross ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
              )}
            >
              {item.isCross
                ? variantCount > 1
                  ? `全屏 · ${variantCount}招`
                  : '全屏'
                : variantCount > 1
                  ? `头像 · ${variantCount}招`
                  : '头像'}
            </span>
          ) : null}
        </div>
        <span
          className={cn(
            'truncate text-[11px]',
            selected ? 'text-[#84CC16]' : 'text-muted-foreground'
          )}
        >
          {item.sub}
        </span>
      </div>
      {item.hasSpecial ? (
        <button
          type="button"
          aria-label={`试放 ${item.name} 大招`}
          onClick={(e) => {
            e.stopPropagation()
            onTrigger()
          }}
          className="flex size-[26px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110"
        >
          <SpecialTriggerIcon isCross={item.isCross} />
        </button>
      ) : null}
      {selected ? <Check className="size-3.5 shrink-0 text-[#84CC16]" /> : null}
    </div>
  )
}
