import { ipcRenderer } from 'electron'
import { subscribeToIpc } from '../subscribe-to-ipc'
import {
  TRACKPAD_SCROLL_PHASE_AVAILABLE_CHANNEL,
  TRACKPAD_SCROLL_PHASE_CHANNEL,
  type TrackpadScrollPhaseEvent
} from '../../../shared/trackpad/trackpad-scroll-phase'

export type TrackpadScrollPhaseUiApi = {
  /** Native macOS NSEvent.phase / momentumPhase scroll transitions for the focused window. */
  onTrackpadScrollPhase: (callback: (event: TrackpadScrollPhaseEvent) => void) => () => void
  /** Returns true when the native trackpad scroll phase monitor is active in main. */
  isNativeTrackpadPhaseAvailable: () => Promise<boolean>
}

export const trackpadScrollPhaseUiApi = {
  onTrackpadScrollPhase: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: TrackpadScrollPhaseEvent) =>
      callback(payload)
    return subscribeToIpc(TRACKPAD_SCROLL_PHASE_CHANNEL, listener)
  },
  isNativeTrackpadPhaseAvailable: () =>
    ipcRenderer.invoke(TRACKPAD_SCROLL_PHASE_AVAILABLE_CHANNEL) as Promise<boolean>
} satisfies TrackpadScrollPhaseUiApi
