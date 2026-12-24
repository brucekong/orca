import React, { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/class-names'
import { configureNomiCanvas } from './nomi-canvas'

const QUICK_SWATCHES = [
  '#38BDF8',
  '#22D3EE',
  '#34D399',
  '#A3E635',
  '#FDE047',
  '#FB923C',
  '#FB7185',
  '#F43F5E',
  '#C084FC',
  '#818CF8',
  '#E2E8F0',
  '#94A3B8'
] as const

function hsvToHex(h: number, s: number, v: number): string {
  const hue = ((h % 360) + 360) % 360
  const c = v * s
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = v - c
  let r = 0
  let g = 0
  let b = 0
  if (hue < 60) {
    ;[r, g, b] = [c, x, 0]
  } else if (hue < 120) {
    ;[r, g, b] = [x, c, 0]
  } else if (hue < 180) {
    ;[r, g, b] = [0, c, x]
  } else if (hue < 240) {
    ;[r, g, b] = [0, x, c]
  } else if (hue < 300) {
    ;[r, g, b] = [x, 0, c]
  } else {
    ;[r, g, b] = [c, 0, x]
  }
  const toHex = (n: number): string =>
    Math.max(0, Math.min(255, Math.round((n + m) * 255)))
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const match = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim())
  if (!match) {
    return { h: 205, s: 0.72, v: 0.96 }
  }
  const n = Number.parseInt(match[1], 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d > 1e-6) {
    if (max === r) {
      h = 60 * (((g - b) / d) % 6)
    } else if (max === g) {
      h = 60 * ((b - r) / d + 2)
    } else {
      h = 60 * ((r - g) / d + 4)
    }
  }
  if (h < 0) {
    h += 360
  }
  return { h, s: max <= 1e-6 ? 0 : d / max, v: max }
}

export function ColorPalettePicker({
  color,
  onChange,
  onClose
}: {
  color: string
  onChange: (hex: string) => void
  onClose: () => void
}): React.JSX.Element {
  const [hsv, setHsv] = useState(() => hexToHsv(color))
  const svCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const hueCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const draggingRef = useRef<'sv' | 'hue' | null>(null)
  const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v)

  useEffect(() => {
    const canvas = svCanvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 216, 108)
    const gradX = ctx.createLinearGradient(0, 0, 216, 0)
    gradX.addColorStop(0, '#FFFFFF')
    gradX.addColorStop(1, hsvToHex(hsv.h, 1, 1))
    ctx.fillStyle = gradX
    ctx.fillRect(0, 0, 216, 108)

    const gradY = ctx.createLinearGradient(0, 0, 0, 108)
    gradY.addColorStop(0, 'rgba(0,0,0,0)')
    gradY.addColorStop(1, '#000000')
    ctx.fillStyle = gradY
    ctx.fillRect(0, 0, 216, 108)

    const px = hsv.s * 216
    const py = (1 - hsv.v) * 108
    ctx.beginPath()
    ctx.arc(px, py, 5.5, 0, Math.PI * 2)
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 2.4
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(px, py, 5.5, 0, Math.PI * 2)
    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }, [hsv.h, hsv.s, hsv.v])

  useEffect(() => {
    const canvas = hueCanvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }
    configureNomiCanvas(canvas, ctx, 216, 14)
    const grad = ctx.createLinearGradient(0, 0, 216, 0)
    grad.addColorStop(0, '#FF0000')
    grad.addColorStop(1 / 6, '#FFFF00')
    grad.addColorStop(2 / 6, '#00FF00')
    grad.addColorStop(3 / 6, '#00FFFF')
    grad.addColorStop(4 / 6, '#0000FF')
    grad.addColorStop(5 / 6, '#FF00FF')
    grad.addColorStop(1, '#FF0000')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 216, 14)

    const tx = Math.max(5.5, Math.min(210.5, (hsv.h / 360) * 216))
    ctx.beginPath()
    ctx.arc(tx, 7, 5.5, 0, Math.PI * 2)
    ctx.fillStyle = hsvToHex(hsv.h, 1, 1)
    ctx.fill()
    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 2
    ctx.stroke()
  }, [hsv.h])

  const updateHsv = (next: { h: number; s: number; v: number }): void => {
    setHsv(next)
    onChange(hsvToHex(next.h, next.s, next.v))
  }

  const pickSv = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect()
    const s = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const v = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height))
    updateHsv({ h: hsv.h, s, v })
  }

  const pickHue = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect()
    const h = Math.max(0, Math.min(359.5, ((e.clientX - rect.left) / rect.width) * 360))
    updateHsv({ h, s: hsv.s, v: hsv.v })
  }

  return (
    <div className="mt-1.5 flex flex-wrap items-start gap-3 rounded-lg border border-border bg-muted/40 p-3">
      <div className="flex flex-col gap-2">
        <canvas
          ref={svCanvasRef}
          className="h-[108px] w-[216px] cursor-crosshair rounded border border-border"
          onPointerDown={(e) => {
            draggingRef.current = 'sv'
            e.currentTarget.setPointerCapture(e.pointerId)
            pickSv(e)
          }}
          onPointerMove={(e) => {
            if (draggingRef.current === 'sv') {
              pickSv(e)
            }
          }}
          onPointerUp={() => {
            draggingRef.current = null
          }}
        />
        <canvas
          ref={hueCanvasRef}
          className="h-[14px] w-[216px] cursor-pointer rounded-full border border-border"
          onPointerDown={(e) => {
            draggingRef.current = 'hue'
            e.currentTarget.setPointerCapture(e.pointerId)
            pickHue(e)
          }}
          onPointerMove={(e) => {
            if (draggingRef.current === 'hue') {
              pickHue(e)
            }
          }}
          onPointerUp={() => {
            draggingRef.current = null
          }}
        />
      </div>
      <div className="flex min-w-[150px] flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="size-[22px] rounded-md border border-white/40"
              style={{ backgroundColor: currentHex }}
            />
            <span className="text-xs font-semibold text-foreground">{currentHex}</span>
          </div>
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={onClose}>
            完成
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_SWATCHES.map((sw) => (
            <button
              key={sw}
              type="button"
              aria-label={sw}
              onClick={() => updateHsv(hexToHsv(sw))}
              className={cn(
                'size-5 cursor-pointer rounded-full transition-transform hover:scale-105',
                currentHex === sw ? 'ring-2 ring-white' : 'border border-white/25'
              )}
              style={{ backgroundColor: sw }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
