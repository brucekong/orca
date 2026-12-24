import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  getCrossScreenDurMs,
  isCrossScreenSpecialHat,
  renderNomiFullscreenOverlay
} from './fullscreen/nomi-fullscreen-overlay'
import type { NomiSpecialEffect } from './nomi-worktree-prefs'
import { finishNomiSpecialEffect } from './nomi-worktree-prefs'
import type { RefObject } from 'react'

const LOCAL_EFFECT_DURATION_MS = 2400

export function NomiFullscreenEffectLayer({
  effect,
  avatarRef
}: {
  effect: NomiSpecialEffect
  avatarRef: RefObject<HTMLCanvasElement | null>
}): React.JSX.Element | null {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const avatar = avatarRef.current
    if (!avatar || !canvas) {
      return
    }
    const duration = isCrossScreenSpecialHat(effect.hatId)
      ? getCrossScreenDurMs(effect.hatId)
      : LOCAL_EFFECT_DURATION_MS
    const startedAt = effect.startedAt
    let frame = 0
    let disposed = false
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(window.innerWidth * ratio)
      canvas.height = Math.round(window.innerHeight * ratio)
      const context = canvas.getContext('2d')
      context?.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const context = canvas.getContext('2d')
    if (!context) {
      return
    }
    const safeContext = new Proxy(context, {
      get(target, property) {
        if (property === 'createRadialGradient') {
          return (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) =>
            target.createRadialGradient(
              x0,
              y0,
              Math.max(0.01, Math.abs(r0)),
              x1,
              y1,
              Math.max(0.01, Math.abs(r1))
            )
        }
        if (property === 'arc') {
          return (
            x: number,
            y: number,
            radius: number,
            startAngle: number,
            endAngle: number,
            counterclockwise?: boolean
          ) => target.arc(x, y, Math.max(0, radius), startAngle, endAngle, counterclockwise)
        }
        if (property === 'ellipse') {
          return (
            x: number,
            y: number,
            radiusX: number,
            radiusY: number,
            rotation: number,
            startAngle: number,
            endAngle: number,
            counterclockwise?: boolean
          ) =>
            target.ellipse(
              x,
              y,
              Math.max(0, radiusX),
              Math.max(0, radiusY),
              rotation,
              startAngle,
              endAngle,
              counterclockwise
            )
        }
        const value = Reflect.get(target, property, target)
        return typeof value === 'function' ? value.bind(target) : value
      },
      set(target, property, value) {
        return Reflect.set(target, property, value, target)
      }
    }) as CanvasRenderingContext2D
    const paint = (now: number) => {
      if (disposed) {
        return
      }
      const elapsed = Math.max(0, Date.now() - startedAt)
      if (elapsed >= duration) {
        finishNomiSpecialEffect(effect.token)
        return
      }
      const bounds = avatar.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = window.innerWidth
      const height = window.innerHeight
      context.clearRect(0, 0, width, height)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      renderNomiFullscreenOverlay({
        ctx: safeContext,
        viewportWidth: width,
        viewportHeight: height,
        avatarBox: { x: bounds.left, y: bounds.top, w: bounds.width, h: bounds.height },
        hatId: effect.hatId,
        progress: Math.min(0.999, elapsed / duration),
        token: effect.token,
        clockSec: now / 1000,
        seed: effect.worktreeId,
        variantOverride: effect.variantIndex
      })
      frame = window.requestAnimationFrame(paint)
    }
    frame = window.requestAnimationFrame(paint)
    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [avatarRef, effect])

  if (typeof document === 'undefined') {
    return null
  }
  return createPortal(
    <canvas
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] size-full"
      ref={canvasRef}
    />,
    document.body
  )
}
