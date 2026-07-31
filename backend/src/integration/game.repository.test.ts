import { describe, it, expect, beforeEach } from 'vitest'
import { getDb } from '../db/index.js'
import { games } from '../db/schema.js'
import { gameRepository } from '../repositories/game.repository.js'
import type { GameState } from '../domain/game.domain.js'

const mockGame: GameState = {
  gameId: 'g1',
  player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
  tasks: [],
  provisions: [],
  reputation: null,
  gameOver: false,
  lastAction: null,
  oracle: null,
  suggestion: null,
}

beforeEach(async () => {
  await getDb().delete(games)
})

describe('gameRepository', () => {
  it('should return null for nonexistent game', async () => {
    const result = await gameRepository.findById('nonexistent')
    expect(result).toBeNull()
  })

  it('should save and find a game', async () => {
    await gameRepository.save(mockGame)
    const result = await gameRepository.findById('g1')
    expect(result).toEqual(mockGame)
  })

  it('should overwrite an existing game on save', async () => {
    await gameRepository.save(mockGame)
    const updated = { ...mockGame, player: { ...mockGame.player, gold: 99 } }
    await gameRepository.save(updated)
    const result = await gameRepository.findById('g1')
    expect(result!.player.gold).toBe(99)
  })

  it('should delete a game', async () => {
    await gameRepository.save(mockGame)
    await gameRepository.delete('g1')
    const result = await gameRepository.findById('g1')
    expect(result).toBeNull()
  })

  it('should handle deleting a nonexistent game gracefully', async () => {
    await expect(gameRepository.delete('nonexistent')).resolves.toBeUndefined()
  })

  it('should store multiple games independently', async () => {
    const game2: GameState = { ...mockGame, gameId: 'g2' }
    await gameRepository.save(mockGame)
    await gameRepository.save(game2)

    const r1 = await gameRepository.findById('g1')
    const r2 = await gameRepository.findById('g2')
    expect(r1!.gameId).toBe('g1')
    expect(r2!.gameId).toBe('g2')
  })

  it('should round-trip full game state with tasks and provisions', async () => {
    const fullGame: GameState = {
      gameId: 'g-full',
      player: { turn: 5, lives: 2, gold: 150, level: 3, score: 1200 },
      tasks: [
        {
          id: 't1',
          description: 'Defeat the dragon',
          reward: 100,
          expiresIn: 5,
          difficulty: 'Crazy',
          difficultyOrder: 90,
          encrypted: null,
        },
        {
          id: 't2',
          description: 'Find the artifact',
          reward: 50,
          expiresIn: 3,
          difficulty: 'Crazy',
          difficultyOrder: 80,
          encrypted: {
            type: 1,
            id: 'e1',
            description: 'Encrypted task',
            difficulty: 'Crazy',
          },
        },
      ],
      provisions: [
        { id: 'p1', name: 'Healing potion', cost: 25 },
        { id: 'p2', name: 'Magic sword', cost: 200 },
      ],
      reputation: { people: 10, state: -5, underworld: 3 },
      gameOver: false,
      lastAction: {
        action: 'solve',
        taskId: 't1',
        taskDescription: 'Defeat the dragon',
        success: true,
        message: 'Task solved',
      },
      oracle: null,
      suggestion: null,
    }

    await gameRepository.save(fullGame)
    const result = await gameRepository.findById('g-full')

    expect(result).toEqual(fullGame)
  })

  it('should round-trip nullable reputation', async () => {
    const withReputation: GameState = {
      ...mockGame,
      gameId: 'g-rep',
      reputation: { people: 7, state: 4, underworld: -1 },
    }

    await gameRepository.save(withReputation)
    const result = await gameRepository.findById('g-rep')
    expect(result!.reputation).toEqual({ people: 7, state: 4, underworld: -1 })

    const withoutReputation: GameState = {
      ...mockGame,
      gameId: 'g-no-rep',
      reputation: null,
    }

    await gameRepository.save(withoutReputation)
    const result2 = await gameRepository.findById('g-no-rep')
    expect(result2!.reputation).toBeNull()
  })

  it('should round-trip empty arrays', async () => {
    await gameRepository.save(mockGame)
    const result = await gameRepository.findById('g1')
    expect(result!.tasks).toEqual([])
    expect(result!.provisions).toEqual([])
  })
})
