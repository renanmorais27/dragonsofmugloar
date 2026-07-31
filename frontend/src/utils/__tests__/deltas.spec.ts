import { describe, it, expect } from 'vitest'
import { computeDeltas } from '@/utils/deltas'
import { PLAYER_FIELDS, REPUTATION_FIELDS } from '@/constants/fields'

describe('computeDeltas', () => {
  it('returns an empty array when nothing changed', () => {
    const deltas = computeDeltas({ gold: 10, level: 1 }, { gold: 10, level: 1 }, PLAYER_FIELDS)
    expect(deltas).toEqual([])
  })

  it('computes positive and negative deltas', () => {
    const deltas = computeDeltas({ gold: 10, lives: 3 }, { gold: 25, lives: 1 }, PLAYER_FIELDS)
    expect(deltas).toContainEqual({
      key: 'gold',
      delta: 15,
      icon: expect.any(String),
      color: expect.any(String),
    })
    expect(deltas).toContainEqual({
      key: 'lives',
      delta: -2,
      icon: expect.any(String),
      color: expect.any(String),
    })
  })

  it('ignores fields that are not present in the given maps', () => {
    const deltas = computeDeltas({ turn: 1 }, { turn: 2 }, PLAYER_FIELDS)
    expect(deltas).toHaveLength(1)
    expect(deltas[0]?.key).toBe('turn')
  })

  it('treats missing keys as zero', () => {
    const deltas = computeDeltas({}, { score: 5 }, REPUTATION_FIELDS)
    expect(deltas).toHaveLength(0)
  })
})
