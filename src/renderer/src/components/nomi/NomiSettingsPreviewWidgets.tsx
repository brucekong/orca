import React, { useEffect, useRef } from 'react'
import { cn } from '@/lib/class-names'
import type { NomiAvatarExpressionId, NomiAvatarHatId } from './nomi-avatar-data'
import { renderNomiAvatar } from './nomi-avatar-renderer'
import { configureNomiCanvas } from './nomi-canvas'
import type { NomiWorktreePrefs } from './nomi-worktree-prefs'

export function BezelPreviewTile({
  label,
  ring,
  rainbow,
  active,
  onPress
}: {
  label: string
  ring: [string, string, string]
  rainbow?: boolean
  active: boolean
  onPress: () => void
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ringKey = `${ring[0]}|${ring[1]}|${ring[2]}|${rainbow ? 1 : 0}`

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 34, 34)
    const r = 34 * 0.44
    const c = 17
    const grad = ctx.createLinearGradient(c - r, c - r, c + r, c + r)
    if (rainbow) {
      grad.addColorStop(0, '#38BDF8')
      grad.addColorStop(0.35, '#A78BFA')
      grad.addColorStop(0.7, '#F472B6')
      grad.addColorStop(1, '#FACC15')
    } else {
      grad.addColorStop(0, ring[0])
      grad.addColorStop(0.5, ring[1])
      grad.addColorStop(1, ring[2])
    }
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#08090D'
    ctx.beginPath()
    ctx.arc(c, c, r * 0.76, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(255,255,255,0.88)'
    ctx.beginPath()
    ctx.ellipse(c - r * 0.27, c, r * 0.09, r * 0.14, 0, 0, Math.PI * 2)
    ctx.ellipse(c + r * 0.27, c, r * 0.09, r * 0.14, 0, 0, Math.PI * 2)
    ctx.fill()
  }, [ringKey, rainbow, ring])

  return (
    <button
      type="button"
      onClick={onPress}
      className={cn(
        'flex w-[72px] cursor-pointer flex-col items-center gap-1.5 rounded-lg border-[1.5px] px-1 py-2 transition-colors',
        active
          ? 'border-[#84CC16] bg-[#84CC16]/10 text-foreground'
          : 'border-border/70 bg-transparent text-muted-foreground hover:border-border hover:bg-muted/40'
      )}
    >
      <canvas ref={canvasRef} className="pointer-events-none size-[34px]" />
      <span
        className={cn('max-w-full truncate text-[11px]', active ? 'font-semibold' : 'font-normal')}
      >
        {label}
      </span>
    </button>
  )
}

export function EyeGlowPreviewTile({
  label,
  color,
  rainbow,
  active,
  onPress
}: {
  label: string
  color: string
  rainbow?: boolean
  active: boolean
  onPress: () => void
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 34, 34)
    const r = 34 * 0.44
    const c = 17
    ctx.fillStyle = '#3F434D'
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#06070A'
    ctx.beginPath()
    ctx.arc(c, c, r * 0.88, 0, Math.PI * 2)
    ctx.fill()

    if (rainbow) {
      const g = ctx.createLinearGradient(c - r * 0.5, c, c + r * 0.5, c)
      g.addColorStop(0, '#38BDF8')
      g.addColorStop(0.5, '#F472B6')
      g.addColorStop(1, '#FACC15')
      ctx.fillStyle = g
    } else {
      ctx.fillStyle = color
      ctx.shadowColor = color
      ctx.shadowBlur = 4
    }
    ctx.beginPath()
    ctx.ellipse(c - r * 0.3, c, r * 0.14, r * 0.22, 0, 0, Math.PI * 2)
    ctx.ellipse(c + r * 0.3, c, r * 0.14, r * 0.22, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }, [color, rainbow])

  return (
    <button
      type="button"
      onClick={onPress}
      className={cn(
        'flex w-[78px] cursor-pointer flex-col items-center gap-1.5 rounded-lg border-[1.5px] px-1 py-2 transition-colors',
        active
          ? 'border-[#84CC16] bg-[#84CC16]/10 text-foreground'
          : 'border-border/70 bg-transparent text-muted-foreground hover:border-border hover:bg-muted/40'
      )}
    >
      <canvas ref={canvasRef} className="pointer-events-none size-[34px]" />
      <span
        className={cn('max-w-full truncate text-[11px]', active ? 'font-semibold' : 'font-normal')}
      >
        {label}
      </span>
    </button>
  )
}

export function SizePreviewTile({
  label,
  spec,
  diameter,
  bezelColor,
  eyeColor,
  active,
  onPress
}: {
  label: string
  spec: string
  diameter: number
  bezelColor: string
  eyeColor: string
  active: boolean
  onPress: () => void
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 44, 44)
    const c = 22
    const r = diameter / 2
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.lineWidth = 1
    ctx.setLineDash([2, 2])
    ctx.beginPath()
    ctx.arc(c, c, 19, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = bezelColor
    ctx.beginPath()
    ctx.arc(c, c, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#08090D'
    ctx.beginPath()
    ctx.arc(c, c, r * 0.84, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = eyeColor
    ctx.beginPath()
    ctx.ellipse(c - r * 0.28, c, r * 0.11, r * 0.17, 0, 0, Math.PI * 2)
    ctx.ellipse(c + r * 0.28, c, r * 0.11, r * 0.17, 0, 0, Math.PI * 2)
    ctx.fill()
  }, [diameter, bezelColor, eyeColor])

  return (
    <button
      type="button"
      onClick={onPress}
      className={cn(
        'flex min-w-[92px] flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-lg border-[1.5px] px-2 py-2.5 transition-colors',
        active
          ? 'border-[#84CC16] bg-[#84CC16]/10 text-foreground'
          : 'border-border/70 bg-transparent text-muted-foreground hover:border-border hover:bg-muted/40'
      )}
    >
      <canvas ref={canvasRef} className="pointer-events-none size-[44px]" />
      <span className="flex flex-col items-center gap-0.5">
        <span className={cn('text-xs', active ? 'font-semibold text-foreground' : 'font-medium')}>
          {label}
        </span>
        <span className="text-[10px] text-muted-foreground">{spec}</span>
      </span>
    </button>
  )
}

export function ThumbNomiCanvas({
  hat,
  expression,
  prefs
}: {
  hat: NomiAvatarHatId
  expression: NomiAvatarExpressionId
  prefs: NomiWorktreePrefs
}): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 42, 42)
    renderNomiAvatar(
      ctx,
      {
        expression,
        hat,
        bezel: prefs.bezel,
        customBezelColor: prefs.customBezelColor,
        eyeGlow: prefs.eyeGlow,
        customEyeGlowColor: prefs.customEyeGlowColor,
        cyberOptics: prefs.cyberOptics,
        showBody: true,
        tiltAngle: 0,
        yawAngle: 0,
        interactiveLook: false,
        lookMode: '3d_head',
        headFollowDeg: 10,
        ambientBreathe: false
      },
      0.75,
      42,
      42
    )
  }, [
    hat,
    expression,
    prefs.bezel,
    prefs.customBezelColor,
    prefs.eyeGlow,
    prefs.customEyeGlowColor,
    prefs.cyberOptics
  ])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none size-[42px] shrink-0"
      aria-hidden="true"
    />
  )
}
