import { describe, it, expect } from 'vitest'
import { ORACLE_FIELDS, STAT_DESCRIPTIONS, REPUTATION_DESCRIPTIONS } from '@/constants/fields'
import { provisionIcon, isOracleKey } from '@/constants/ui'

describe('ORACLE_FIELDS', () => {
  it('provides task and shop lore for every oracle', () => {
    for (const key of Object.keys(ORACLE_FIELDS) as (keyof typeof ORACLE_FIELDS)[]) {
      expect(ORACLE_FIELDS[key].taskLore).toBeTruthy()
      expect(ORACLE_FIELDS[key].shopLore).toBeTruthy()
    }
  })
})

describe('STAT_DESCRIPTIONS', () => {
  it('describes player stats with the value emphasized', () => {
    expect(STAT_DESCRIPTIONS.turn(3)).toEqual({
      prefix: 'You are on turn ',
      emphasized: '3',
      suffix: '.',
    })
    expect(STAT_DESCRIPTIONS.gold(120)).toEqual({
      prefix: 'You have ',
      emphasized: '120',
      suffix: ' gold coins.',
    })
  })
})

describe('REPUTATION_DESCRIPTIONS', () => {
  it('describes known and unknown reputation states with emphasis', () => {
    expect(REPUTATION_DESCRIPTIONS.people.known(4.2)).toEqual({
      prefix: 'Your reputation with the People is ',
      emphasized: '4.20',
      suffix: '.',
    })
    expect(REPUTATION_DESCRIPTIONS.state.unknown).toEqual({
      prefix: 'Your influence in the State is currently ',
      emphasized: 'unknown',
      suffix: '.',
    })
  })
})

describe('provisionIcon', () => {
  it('maps known provision ids to icons case-insensitively', () => {
    expect(provisionIcon('hpot')).toBe('game-icons:health-potion')
    expect(provisionIcon('HPOT')).toBe('game-icons:health-potion')
  })

  it('falls back to a question icon for unknown ids', () => {
    expect(provisionIcon('unknown')).toBe('i-lucide-question')
  })
})

describe('isOracleKey', () => {
  it('narrows valid oracle keys and rejects others', () => {
    expect(isOracleKey('greedy')).toBe(true)
    expect(isOracleKey('safe')).toBe(true)
    expect(isOracleKey('not-an-oracle')).toBe(false)
    expect(isOracleKey(null)).toBe(false)
  })
})
