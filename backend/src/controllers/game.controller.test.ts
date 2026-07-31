import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Request, Response } from 'express'
import type { GameState } from '../domain/game.domain.js'

vi.mock('../services/game.service.js', () => ({
  gameService: {
    start: vi.fn(),
    getState: vi.fn(),
    getTasks: vi.fn(),
    solve: vi.fn(),
    getProvisions: vi.fn(),
    buy: vi.fn(),
    investigate: vi.fn(),
  },
}))

import { gameController } from '../controllers/game.controller.js'
import { gameService } from '../services/game.service.js'
import { GameNotFoundError, GameIsOverError } from '../domain/game.domain.js'

const mockGame: GameState = {
  gameId: 'game01',
  player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
  tasks: [
    {
      id: 'task01',
      description: 'Task',
      reward: 50,
      expiresIn: 10,
      difficulty: 'Crazy',
      difficultyOrder: 90,
      encrypted: null,
    },
  ],
  provisions: [{ id: 'prov01', name: 'Sword', cost: 50 }],
  reputation: null,
  gameOver: false,
  lastAction: null,
  oracle: null,
  suggestion: null,
}

const mockGameWithOracle: GameState = {
  ...mockGame,
  oracle: 'greedy',
  suggestion: { action: 'solve', taskId: 'task01' },
}

function mockReq(params: Record<string, string> = {}, body: Record<string, unknown> = {}): Request {
  return { params, query: {}, body } as unknown as Request
}

function mockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  }
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>
    json: ReturnType<typeof vi.fn>
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('gameController.start', () => {
  it('should return 201 with game data', async () => {
    vi.mocked(gameService.start).mockResolvedValue(mockGame)
    const res = mockRes()

    await gameController.start(mockReq({}, { oracle: null }), res)

    expect(gameService.start).toHaveBeenCalledWith(null)
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({
      gameId: 'game01',
      player: mockGame.player,
      tasks: mockGame.tasks,
      provisions: mockGame.provisions,
      oracle: null,
      suggestion: null,
    })
  })

  it('should pass oracle value to game service', async () => {
    vi.mocked(gameService.start).mockResolvedValue(mockGame)
    const res = mockRes()

    await gameController.start(mockReq({}, { oracle: 'greedy' }), res)

    expect(gameService.start).toHaveBeenCalledWith('greedy')
  })

  it('should return oracle in response when oracle is set', async () => {
    vi.mocked(gameService.start).mockResolvedValue(mockGameWithOracle)
    const res = mockRes()

    await gameController.start(mockReq({}, { oracle: 'greedy' }), res)

    expect(res.json).toHaveBeenCalledWith({
      gameId: 'game01',
      player: mockGame.player,
      tasks: mockGame.tasks,
      provisions: mockGame.provisions,
      oracle: 'greedy',
      suggestion: { action: 'solve', taskId: 'task01' },
    })
  })
})

describe('gameController.getState', () => {
  it('should return game status when found', async () => {
    vi.mocked(gameService.getState).mockResolvedValue(mockGame)
    const res = mockRes()

    await gameController.getState(mockReq({ gameId: 'game01' }), res)

    expect(res.json).toHaveBeenCalledWith({
      gameId: 'game01',
      player: mockGame.player,
      tasks: mockGame.tasks,
      provisions: mockGame.provisions,
      reputation: mockGame.reputation,
      oracle: null,
      suggestion: null,
      gameOver: false,
    })
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameService.getState).mockRejectedValue(new GameNotFoundError('missing'))
    const res = mockRes()

    await expect(gameController.getState(mockReq({ gameId: 'missing' }), res)).rejects.toThrow(
      GameNotFoundError,
    )
  })
})

describe('gameController.getTasks', () => {
  it('should return tasks when found', async () => {
    vi.mocked(gameService.getTasks).mockResolvedValue(mockGame)
    const res = mockRes()

    await gameController.getTasks(mockReq({ gameId: 'game01' }), res)

    expect(res.json).toHaveBeenCalledWith({ tasks: mockGame.tasks })
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameService.getTasks).mockRejectedValue(new GameNotFoundError('missing'))
    const res = mockRes()

    await expect(gameController.getTasks(mockReq({ gameId: 'missing' }), res)).rejects.toThrow(
      GameNotFoundError,
    )
  })
})

describe('gameController.solve', () => {
  it('should return solved task result', async () => {
    vi.mocked(gameService.solve).mockResolvedValue({
      success: true,
      message: 'Done',
      game: mockGame,
    })
    const res = mockRes()

    await gameController.solve(mockReq({ gameId: 'game01', taskId: 'task01' }), res)

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Done',
      player: mockGame.player,
      tasks: mockGame.tasks,
      oracle: null,
      suggestion: null,
    })
  })

  it('should return oracle and suggestion in response when game has oracle', async () => {
    vi.mocked(gameService.solve).mockResolvedValue({
      success: true,
      message: 'Done',
      game: mockGameWithOracle,
    })
    const res = mockRes()

    await gameController.solve(mockReq({ gameId: 'game01', taskId: 'task01' }), res)

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Done',
      player: mockGame.player,
      tasks: mockGame.tasks,
      oracle: 'greedy',
      suggestion: { action: 'solve', taskId: 'task01' },
    })
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameService.solve).mockRejectedValue(new GameNotFoundError('game01'))
    const res = mockRes()

    await expect(
      gameController.solve(mockReq({ gameId: 'game01', taskId: 'task01' }), res),
    ).rejects.toThrow(GameNotFoundError)
  })

  it('should throw GameIsOverError when game is over', async () => {
    vi.mocked(gameService.solve).mockRejectedValue(new GameIsOverError('game01'))
    const res = mockRes()

    await expect(
      gameController.solve(mockReq({ gameId: 'game01', taskId: 'task01' }), res),
    ).rejects.toThrow(GameIsOverError)
  })
})

describe('gameController.getProvisions', () => {
  it('should return provisions when found', async () => {
    vi.mocked(gameService.getProvisions).mockResolvedValue(mockGame)
    const res = mockRes()

    await gameController.getProvisions(mockReq({ gameId: 'game01' }), res)

    expect(res.json).toHaveBeenCalledWith({ provisions: mockGame.provisions })
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameService.getProvisions).mockRejectedValue(new GameNotFoundError('missing'))
    const res = mockRes()

    await expect(gameController.getProvisions(mockReq({ gameId: 'missing' }), res)).rejects.toThrow(
      GameNotFoundError,
    )
  })
})

describe('gameController.buy', () => {
  it('should return bought item result', async () => {
    vi.mocked(gameService.buy).mockResolvedValue({
      success: true,
      game: mockGame,
    })
    const res = mockRes()

    await gameController.buy(mockReq({ gameId: 'game01', provisionId: 'prov01' }), res)

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      player: mockGame.player,
      tasks: mockGame.tasks,
      oracle: null,
      suggestion: null,
    })
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameService.buy).mockRejectedValue(new GameNotFoundError('game01'))
    const res = mockRes()

    await expect(
      gameController.buy(mockReq({ gameId: 'game01', provisionId: 'prov01' }), res),
    ).rejects.toThrow(GameNotFoundError)
  })

  it('should throw GameIsOverError when game is over', async () => {
    vi.mocked(gameService.buy).mockRejectedValue(new GameIsOverError('game01'))
    const res = mockRes()

    await expect(
      gameController.buy(mockReq({ gameId: 'game01', provisionId: 'prov01' }), res),
    ).rejects.toThrow(GameIsOverError)
  })
})

describe('gameController.investigate', () => {
  it('should return reputation result', async () => {
    vi.mocked(gameService.investigate).mockResolvedValue({
      reputation: { people: 5, state: 3, underworld: -2 },
      game: mockGame,
    })
    const res = mockRes()

    await gameController.investigate(mockReq({ gameId: 'game01' }), res)

    expect(res.json).toHaveBeenCalledWith({
      reputation: { people: 5, state: 3, underworld: -2 },
      player: mockGame.player,
      tasks: mockGame.tasks,
      oracle: null,
      suggestion: null,
    })
  })

  it('should throw GameNotFoundError when game not found', async () => {
    vi.mocked(gameService.investigate).mockRejectedValue(new GameNotFoundError('game01'))
    const res = mockRes()

    await expect(gameController.investigate(mockReq({ gameId: 'game01' }), res)).rejects.toThrow(
      GameNotFoundError,
    )
  })

  it('should throw GameIsOverError when game is over', async () => {
    vi.mocked(gameService.investigate).mockRejectedValue(new GameIsOverError('game01'))
    const res = mockRes()

    await expect(gameController.investigate(mockReq({ gameId: 'game01' }), res)).rejects.toThrow(
      GameIsOverError,
    )
  })
})
