import { useEffect, useRef, useState } from 'react'
import { getNomiExpressionDurationMs, NOMI_CELEBRATE_DURATION_MS } from './nomi-avatar-data'
import { useAppStoreFieldsWhen, useAppStoreKeyWhen } from '@/store/use-app-store-keys'
import {
  getWorktreeCardReviewCacheKeys,
  resolveWorktreeCardReview
} from '../sidebar/workspace-card/review/worktree-card-review-resolution'
import { getProviderChecksOutcome } from '../../../../shared/source-control/checks/provider-check-summary'

/** Triggers a one-shot 2.4s celebrate_sparkle state when a worktree's PR merges or checks turn all green. */
export function useWorktreeCelebrateSparkle(
  worktreeId: string,
  prMergedProp?: boolean,
  checksPassedProp?: boolean
): boolean {
  const hasExplicitProps = prMergedProp !== undefined || checksPassedProp !== undefined
  const target = useAppStoreFieldsWhen(
    !hasExplicitProps,
    ['worktreesByRepo', 'repos'] as const,
    (state) => {
      for (const [repoId, list] of Object.entries(state.worktreesByRepo)) {
        const worktree = list?.find((item) => item.id === worktreeId)
        if (worktree) {
          const repo = state.repos.find((r) => r.id === repoId)
          return { worktree, repo }
        }
      }
      return null
    },
    null
  )

  const { hostedReviewCacheKey, prCacheKey } = target
    ? getWorktreeCardReviewCacheKeys(target.worktree, target.repo, null)
    : { hostedReviewCacheKey: '', prCacheKey: '' }

  const hostedReviewEntry = useAppStoreKeyWhen(
    Boolean(hostedReviewCacheKey),
    'hostedReviewCache',
    (cache) => cache[hostedReviewCacheKey],
    undefined
  )
  const prCacheEntry = useAppStoreKeyWhen(
    Boolean(prCacheKey),
    'prCache',
    (cache) => cache[prCacheKey],
    undefined
  )

  const prDisplay = target
    ? resolveWorktreeCardReview(target.worktree, hostedReviewEntry, prCacheEntry).prDisplay
    : null
  const prMerged = prMergedProp ?? prDisplay?.state === 'merged'
  const checksPassed =
    checksPassedProp ??
    (prDisplay
      ? getProviderChecksOutcome(prDisplay.checksSummary, prDisplay.status) === 'success'
      : false)

  const prevRef = useRef<{ worktreeId: string; prMerged: boolean; checksPassed: boolean } | null>(
    null
  )
  const [celebrating, setCelebrating] = useState(false)
  const timerRef = useRef<number>(0)

  useEffect(() => {
    const prev = prevRef.current
    if (!prev || prev.worktreeId !== worktreeId) {
      prevRef.current = { worktreeId, prMerged, checksPassed }
      setCelebrating(false)
      return
    }
    const newlyMerged = !prev.prMerged && prMerged
    const newlyGreen = !prev.checksPassed && checksPassed
    prevRef.current = { worktreeId, prMerged, checksPassed }

    if (newlyMerged || newlyGreen) {
      const durationMs =
        getNomiExpressionDurationMs('celebrate_sparkle') ?? NOMI_CELEBRATE_DURATION_MS
      setCelebrating(true)
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = 0
        setCelebrating(false)
      }, durationMs)
    }
  }, [worktreeId, prMerged, checksPassed])

  useEffect(
    () => () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = 0
      }
    },
    []
  )

  return celebrating
}
