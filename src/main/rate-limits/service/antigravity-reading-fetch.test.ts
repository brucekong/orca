import { describe, expect, it, vi } from 'vitest'
import type { RateLimitRuntimeTarget } from '../../../shared/agent-usage/rate-limits/rate-limit-types'
import { readAntigravitySnapshotDecision } from './antigravity-reading-fetch'

const HOST_TARGET: RateLimitRuntimeTarget = { runtime: 'host', wslDistro: null }

describe('readAntigravitySnapshotDecision', () => {
  it('falls back to direct CLI reading when vault decryption fails', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const decision = await readAntigravitySnapshotDecision(HOST_TARGET, 'host', async () => {
        throw new Error(
          'Antigravity account snapshots could not be read (failed stage: decryption); the existing vault was preserved.'
        )
      })
      expect(decision).toEqual({ snapshot: null, unconfirmed: null })
      expect(warnSpy).toHaveBeenCalledOnce()
    } finally {
      warnSpy.mockRestore()
    }
  })

  it('returns unconfirmed error for non-decryption snapshot read failures', async () => {
    const decision = await readAntigravitySnapshotDecision(HOST_TARGET, 'host', async () => {
      throw new Error('vault read timed out')
    })
    expect(decision.snapshot).toBeNull()
    expect(decision.unconfirmed).toMatchObject({
      provider: 'antigravity',
      status: 'error',
      error:
        'Antigravity usage is not available. Orca could not confirm which account it belongs to. Refresh usage to try again.'
    })
  })

  it('returns unconfirmed error when saved accounts exist without a confirmed login', async () => {
    const snapshot = {
      accounts: [
        {
          id: 'acc-1',
          email: 'user@example.com',
          displayName: null,
          isActive: false,
          authMethod: 'oauth'
        }
      ],
      login: null
    }
    const decision = await readAntigravitySnapshotDecision(
      HOST_TARGET,
      'host',
      async () => snapshot as never
    )
    expect(decision.snapshot).toBe(snapshot)
    expect(decision.unconfirmed).toMatchObject({
      provider: 'antigravity',
      status: 'error'
    })
  })
})
