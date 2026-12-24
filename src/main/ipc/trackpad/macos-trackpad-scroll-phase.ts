import { app, BrowserWindow, ipcMain } from 'electron'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import {
  TRACKPAD_SCROLL_PHASE_AVAILABLE_CHANNEL,
  TRACKPAD_SCROLL_PHASE_CHANNEL,
  type NativeTrackpadPhase,
  type TrackpadScrollPhaseEvent
} from '../../../shared/trackpad/trackpad-scroll-phase'

const requireNative = createRequire(import.meta.url)

const VALID_PHASES = new Set<NativeTrackpadPhase>([
  'none',
  'mayBegin',
  'began',
  'changed',
  'stationary',
  'ended',
  'cancelled'
])

function isNativeTrackpadPhase(value: unknown): value is NativeTrackpadPhase {
  return typeof value === 'string' && VALID_PHASES.has(value as NativeTrackpadPhase)
}

function parseEvent(raw: unknown): TrackpadScrollPhaseEvent | null {
  if (typeof raw !== 'object' || raw === null) {
    return null
  }
  const candidate = raw as Record<string, unknown>
  if (!isNativeTrackpadPhase(candidate.phase) || !isNativeTrackpadPhase(candidate.momentumPhase)) {
    return null
  }
  return {
    phase: candidate.phase,
    momentumPhase: candidate.momentumPhase,
    deltaX: typeof candidate.deltaX === 'number' ? candidate.deltaX : 0,
    deltaY: typeof candidate.deltaY === 'number' ? candidate.deltaY : 0,
    precise: Boolean(candidate.precise)
  }
}

export function registerMacTrackpadScrollPhaseNotifications(): () => void {
  let available = false
  let disposed = false
  let stopAddon: (() => void) | null = null

  ipcMain.removeHandler(TRACKPAD_SCROLL_PHASE_AVAILABLE_CHANNEL)
  ipcMain.handle(TRACKPAD_SCROLL_PHASE_AVAILABLE_CHANNEL, () => available)

  if (process.platform === 'darwin') {
    let lastPhase: NativeTrackpadPhase = 'none'
    let lastMomentumPhase: NativeTrackpadPhase = 'none'

    const broadcast = (event: TrackpadScrollPhaseEvent): void => {
      const target = BrowserWindow.getFocusedWindow()
      if (!target || target.isDestroyed() || target.webContents.isDestroyed()) {
        return
      }
      try {
        target.webContents.send(TRACKPAD_SCROLL_PHASE_CHANNEL, event)
      } catch {
        // The window can close between the liveness check and send.
      }
    }

    try {
      const addon: unknown = requireNative(
        join(
          app.isPackaged ? process.resourcesPath : join(app.getAppPath(), 'out/native'),
          'orca_trackpad_phase.node'
        )
      )
      if (
        typeof addon !== 'object' ||
        addon === null ||
        !('start' in addon) ||
        typeof addon.start !== 'function'
      ) {
        throw new Error('Invalid trackpad phase native addon exports')
      }

      const started = addon.start((raw: unknown) => {
        if (disposed) {
          return
        }
        const event = parseEvent(raw)
        if (!event) {
          return
        }
        const phaseChanged = event.phase !== lastPhase
        const momentumTransition =
          event.momentumPhase !== lastMomentumPhase &&
          (event.momentumPhase === 'began' ||
            event.momentumPhase === 'ended' ||
            event.momentumPhase === 'cancelled')

        lastPhase = event.phase
        lastMomentumPhase = event.momentumPhase

        if (phaseChanged || momentumTransition) {
          broadcast(event)
        }
      })

      if (started !== true) {
        throw new Error('Could not start trackpad scroll phase monitor')
      }

      available = true
      if ('stop' in addon && typeof addon.stop === 'function') {
        const stopFn = addon.stop as () => unknown
        stopAddon = () => {
          stopFn()
        }
      }
    } catch (error) {
      console.warn('[trackpad-phase] macOS trackpad phase monitor unavailable:', error)
    }
  }

  const dispose = (): void => {
    if (disposed) {
      return
    }
    disposed = true
    available = false
    app.removeListener('will-quit', dispose)
    try {
      stopAddon?.()
    } catch {
      // Native monitor teardown is best-effort during process exit.
    }
  }

  app.once('will-quit', dispose)
  return dispose
}
