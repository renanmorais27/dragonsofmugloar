import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { GameState } from '../domain/game.domain.js'
import { Suggestion } from '../domain/game.domain.js'

vi.mock('../repositories/game.repository.js', () => ({
  gameRepository: {
    findById: vi.fn(),
    save: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock('../infrastructure/external-api.js', () => ({
  startGame: vi.fn(),
  getMessages: vi.fn(),
  getShop: vi.fn(),
  solveTask: vi.fn(),
  buyItem: vi.fn(),
  investigate: vi.fn(),
}))

import { gameService } from '../services/game.service.js'
import { gameRepository } from '../repositories/game.repository.js'
import * as external from '../infrastructure/external-api.js'
import { GameNotFoundError, GameIsOverError } from '../domain/game.domain.js'

const mockGame: GameState = {
  gameId: 'g1',
  player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
  tasks: [
    {
      id: 't1',
      description: 'Solve the mystery',
      reward: 10,
      difficulty: 'Sure thing',
      difficultyOrder: 1,
      expiresIn: 5,
      encrypted: null,
    },
  ],
  provisions: [],
  reputation: null,
  gameOver: false,
  lastAction: null,
  oracle: null,
  suggestion: null,
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('gameService.start', () => {
  it('should start a new game, fetch tasks and provisions, and save', async () => {
    vi.mocked(external.startGame).mockResolvedValue({
      gameId: 'g1',
      player: mockGame.player,
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(external.getShop).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.start(null)

    expect(result.gameId).toBe('g1')
    expect(result.gameOver).toBe(false)
    expect(result.oracle).toBeNull()
    expect(result.suggestion).toBeNull()
    expect(external.startGame).toHaveBeenCalledOnce()
    expect(external.getMessages).toHaveBeenCalledWith('g1')
    expect(external.getShop).toHaveBeenCalledWith('g1')
    expect(gameRepository.save).toHaveBeenCalledOnce()
  })

  it('should start a new game with oracle and store oracle value', async () => {
    vi.mocked(external.startGame).mockResolvedValue({
      gameId: 'g1',
      player: mockGame.player,
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(external.getShop).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.start('greedy')

    expect(result.oracle).toBe('greedy')
    expect(result.suggestion).toEqual({
      action: 'investigate',
      reason: 'Nothing to do',
    })
  })

  it('should fail fast when fetching tasks errors', async () => {
    vi.mocked(external.startGame).mockResolvedValue({
      gameId: 'g1',
      player: mockGame.player,
    })
    vi.mocked(external.getMessages).mockRejectedValue(new Error('boom'))

    await expect(gameService.start(null)).rejects.toThrow('boom')
    expect(gameRepository.save).not.toHaveBeenCalled()
  })

  it('should fail fast when fetching the shop errors', async () => {
    vi.mocked(external.startGame).mockResolvedValue({
      gameId: 'g1',
      player: mockGame.player,
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(external.getShop).mockRejectedValue(new Error('boom'))

    await expect(gameService.start(null)).rejects.toThrow('boom')
    expect(gameRepository.save).not.toHaveBeenCalled()
  })
})

describe('gameService.getState', () => {
  it('should return game state when found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(mockGame)

    const result = await gameService.getState('g1')
    expect(result).toEqual(mockGame)
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(null)

    await expect(gameService.getState('missing')).rejects.toThrow(GameNotFoundError)
  })
})

describe('gameService.getTasks', () => {
  it('should return game state when found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(mockGame)

    const result = await gameService.getTasks('g1')
    expect(result).toEqual(mockGame)
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(null)

    await expect(gameService.getTasks('missing')).rejects.toThrow(GameNotFoundError)
  })
})

describe('gameService.solve', () => {
  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(null)

    await expect(gameService.solve('g1', 't1')).rejects.toThrow(GameNotFoundError)
  })

  it('should throw GameIsOverError when game is over', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({
      ...mockGame,
      gameOver: true,
    })

    await expect(gameService.solve('g1', 't1')).rejects.toThrow(GameIsOverError)
  })

  it('should solve a task and update game state', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.solveTask).mockResolvedValue({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 20, level: 1, score: 100 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.solve('g1', 't1')

    expect(result).not.toBeNull()
    expect(result.success).toBe(true)
    expect(result.message).toBe('Done')
    expect(result.game.player.gold).toBe(20)
    expect(result.game.player.level).toBe(1)
    expect(result.game.suggestion).toBeNull()
    expect(gameRepository.save).toHaveBeenCalledOnce()
  })

  it('should not crash when the solved task is missing from the persisted task list', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.solveTask).mockResolvedValue({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 20, level: 1, score: 100 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.solve('g1', 'stale-task')

    expect(result.success).toBe(true)
    expect(result.game.lastAction).toEqual({
      action: 'solve',
      taskId: 'stale-task',
      success: true,
      message: 'Done',
      taskDescription: null,
    })
    expect(gameRepository.save).toHaveBeenCalledOnce()
  })

  it('should preserve local level when external API returns different level', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.solveTask).mockResolvedValue({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 20, level: 99, score: 100 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.solve('g1', 't1')

    expect(result.game.player.level).toBe(1)
  })

  it('should compute a suggestion when oracle is set', async () => {
    const gameWithOracle: GameState = {
      ...mockGame,
      oracle: 'greedy',
      tasks: [
        {
          id: 't1',
          description: 'Solve the mystery',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 5,
          encrypted: null,
        },
      ],
    }
    vi.mocked(gameRepository.findById).mockResolvedValue(gameWithOracle)
    vi.mocked(external.solveTask).mockResolvedValue({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 20, level: 1, score: 100 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.solve('g1', 't1')

    expect(result.game.suggestion).not.toBeNull()
    expect(Suggestion.safeParse(result.game.suggestion).success).toBe(true)
  })

  it('should compute suggestion with safe oracle', async () => {
    const gameWithOracle: GameState = {
      ...mockGame,
      oracle: 'safe',
      tasks: [
        {
          id: 't1',
          description: 'Help them',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 5,
          encrypted: null,
        },
      ],
    }
    vi.mocked(gameRepository.findById).mockResolvedValue(gameWithOracle)
    vi.mocked(external.solveTask).mockResolvedValue({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 20, level: 1, score: 100 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.solve('g1', 't1')

    expect(result.game.suggestion).not.toBeNull()
    expect(Suggestion.safeParse(result.game.suggestion).success).toBe(true)
  })

  it('should set suggestion to null on game over', async () => {
    const gameWithOracle: GameState = { ...mockGame, oracle: 'greedy' }
    vi.mocked(gameRepository.findById).mockResolvedValue(gameWithOracle)
    vi.mocked(external.solveTask).mockResolvedValue({
      success: false,
      message: 'Died',
      player: { turn: 1, lives: 0, gold: 0, level: 1, score: 0 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.solve('g1', 't1')

    expect(result.game.gameOver).toBe(true)
    expect(result.game.suggestion).toBeNull()
  })
})

describe('gameService.getProvisions', () => {
  it('should return game state when found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(mockGame)

    const result = await gameService.getProvisions('g1')
    expect(result).toEqual(mockGame)
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(null)

    await expect(gameService.getProvisions('missing')).rejects.toThrow(GameNotFoundError)
  })
})

describe('gameService.buy', () => {
  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(null)

    await expect(gameService.buy('g1', 'p1')).rejects.toThrow(GameNotFoundError)
  })

  it('should throw GameIsOverError when game is over', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({
      ...mockGame,
      gameOver: true,
    })

    await expect(gameService.buy('g1', 'p1')).rejects.toThrow(GameIsOverError)
  })

  it('should buy an item and update game state', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.buyItem).mockResolvedValue({
      success: true,
      player: { turn: 1, lives: 3, gold: 5, level: 1, score: 0 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.buy('g1', 'p1')

    expect(result).not.toBeNull()
    expect(result.success).toBe(true)
    expect(result.game.player.gold).toBe(5)
    expect(result.game.player.score).toBe(0)
    expect(result.game.suggestion).toBeNull()
    expect(gameRepository.save).toHaveBeenCalledOnce()
  })

  it('should return success false when external buy fails', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.buyItem).mockResolvedValue({
      success: false,
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.buy('g1', 'p1')

    expect(result.success).toBe(false)
  })

  it('uses the gold reported by the external API even when the buy fails', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.buyItem).mockResolvedValue({
      success: false,
      player: { turn: 1, lives: 3, gold: 70, level: 1, score: 0 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.buy('g1', 'p1')

    expect(result.success).toBe(false)
    expect(result.game.player.gold).toBe(70)
  })

  it('should preserve local score when external API returns different score', async () => {
    const gameWithScore: GameState = { ...mockGame, player: { ...mockGame.player, score: 500 } }
    vi.mocked(gameRepository.findById).mockResolvedValue(gameWithScore)
    vi.mocked(external.buyItem).mockResolvedValue({
      success: true,
      player: { turn: 1, lives: 3, gold: 5, level: 1, score: 999 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.buy('g1', 'p1')

    expect(result.game.player.score).toBe(500)
  })

  it('should compute a suggestion on buy when oracle is set', async () => {
    const gameWithOracle: GameState = {
      ...mockGame,
      oracle: 'greedy',
      provisions: [{ id: 'p1', name: 'Sword', cost: 5 }],
    }
    vi.mocked(gameRepository.findById).mockResolvedValue(gameWithOracle)
    vi.mocked(external.buyItem).mockResolvedValue({
      success: true,
      player: { turn: 1, lives: 3, gold: 5, level: 1, score: 0 },
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.buy('g1', 'p1')

    expect(result.game.suggestion).not.toBeNull()
    expect(Suggestion.safeParse(result.game.suggestion).success).toBe(true)
  })
})

describe('gameService.investigate', () => {
  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue(null)

    await expect(gameService.investigate('g1')).rejects.toThrow(GameNotFoundError)
  })

  it('should throw GameIsOverError when game is over', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({
      ...mockGame,
      gameOver: true,
    })

    await expect(gameService.investigate('g1')).rejects.toThrow(GameIsOverError)
  })

  it('should investigate and update game state', async () => {
    vi.mocked(gameRepository.findById).mockResolvedValue({ ...mockGame })
    vi.mocked(external.investigate).mockResolvedValue({
      people: 5,
      state: 3,
      underworld: -2,
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.investigate('g1')

    expect(result).not.toBeNull()
    expect(result.reputation).toEqual({ people: 5, state: 3, underworld: -2 })
    expect(result.game.player.turn).toBe(2)
    expect(result.game.reputation).toEqual({
      people: 5,
      state: 3,
      underworld: -2,
    })
    expect(result.game.suggestion).toBeNull()
    expect(gameRepository.save).toHaveBeenCalledOnce()
  })

  it('should compute a suggestion on investigate when oracle is set', async () => {
    const gameWithOracle: GameState = {
      ...mockGame,
      oracle: 'smart',
      tasks: [
        {
          id: 't1',
          description: 'Help them',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 5,
          encrypted: null,
        },
      ],
    }
    vi.mocked(gameRepository.findById).mockResolvedValue(gameWithOracle)
    vi.mocked(external.investigate).mockResolvedValue({
      people: 5,
      state: 3,
      underworld: -2,
    })
    vi.mocked(external.getMessages).mockResolvedValue([])
    vi.mocked(gameRepository.save).mockResolvedValue()

    const result = await gameService.investigate('g1')

    expect(result.game.suggestion).not.toBeNull()
    expect(Suggestion.safeParse(result.game.suggestion).success).toBe(true)
  })
})
