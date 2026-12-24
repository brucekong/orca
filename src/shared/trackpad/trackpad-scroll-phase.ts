export const TRACKPAD_SCROLL_PHASE_CHANNEL = 'trackpad:scrollPhase'
export const TRACKPAD_SCROLL_PHASE_AVAILABLE_CHANNEL = 'trackpad:isNativePhaseAvailable'

export type NativeTrackpadPhase =
  | 'none'
  | 'mayBegin'
  | 'began'
  | 'changed'
  | 'stationary'
  | 'ended'
  | 'cancelled'

export type TrackpadScrollPhaseEvent = {
  phase: NativeTrackpadPhase
  momentumPhase: NativeTrackpadPhase
  deltaX: number
  deltaY: number
  precise: boolean
}
