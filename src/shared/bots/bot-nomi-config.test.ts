import { describe, expect, it } from 'vitest'
import { makeTestBot } from '../../main/bots/core/bot.test-fixture'
import { partitionPersistedBots } from '../bot-types'
import { applyBotUpdates, BotUpdate } from '../rpc-contract/bots-params'
import { DEFAULT_BOT_NOMI_CONFIG } from './bot-nomi-config'

describe('bot nomiConfig persistence', () => {
  it('preserves nomiConfig through BotSchema normalize and JSON round-trip, and keeps legacy bots without it valid', () => {
    const legacy = JSON.parse(JSON.stringify(makeTestBot({ id: 'bot-legacy' })))
    const withNomi = JSON.parse(
      JSON.stringify(
        makeTestBot({
          id: 'bot-nomi',
          nomiConfig: {
            ...DEFAULT_BOT_NOMI_CONFIG,
            expression: 'jubilation',
            hat: 'detective',
            bezel: 'titanium',
            eyeGlow: 'amber'
          }
        })
      )
    )
    const [loadedLegacy, loadedNomi] = partitionPersistedBots([legacy, withNomi], []).bots
    expect(loadedLegacy?.nomiConfig).toBeUndefined()
    expect(loadedNomi?.nomiConfig).toEqual({
      ...DEFAULT_BOT_NOMI_CONFIG,
      expression: 'jubilation',
      hat: 'detective',
      bezel: 'titanium',
      eyeGlow: 'amber'
    })
  })

  it('validates nomiConfig in BotUpdate and clears it on null', () => {
    const parsed = BotUpdate.safeParse({
      botId: 'b1',
      updates: { nomiConfig: { expression: 'pleased', hat: 'neko' } }
    })
    expect(parsed.success).toBe(true)

    const bot = makeTestBot({ nomiConfig: { expression: 'pleased', hat: 'neko' } })
    const cleared = applyBotUpdates(bot, { nomiConfig: null })
    expect(cleared.nomiConfig).toBeNull()
  })
})
