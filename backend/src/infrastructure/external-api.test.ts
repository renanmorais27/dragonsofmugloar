import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const mockAtob = vi.fn()
vi.stubGlobal('atob', mockAtob)

import * as external from '../infrastructure/external-api.js'

beforeEach(() => {
  vi.clearAllMocks()
  mockAtob.mockImplementation((str: string) => Buffer.from(str, 'base64').toString('binary'))
})

afterEach(() => {
  vi.restoreAllMocks()
})

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('startGame', () => {
  it('should return gameId and mapped player', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({
        gameId: 'g1',
        lives: 3,
        gold: 10,
        level: 2,
        score: 100,
        highScore: 500,
        turn: 1,
      }),
    )

    const result = await external.startGame()

    expect(result).toEqual({
      gameId: 'g1',
      player: { turn: 1, lives: 3, gold: 10, level: 2, score: 100 },
    })
  })

  it('should default level to 0 when not provided', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({
        gameId: 'g2',
        lives: 3,
        gold: 10,
        score: 0,
        turn: 1,
      }),
    )

    const result = await external.startGame()
    expect(result.player.level).toBe(0)
  })

  it('should throw on non-ok response', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 500 }))

    await expect(external.startGame()).rejects.toThrow('External API returned 500')
  })

  it('should throw ExternalTimeoutError when the request times out', async () => {
    mockFetch.mockRejectedValue(
      new DOMException('The operation was aborted due to timeout', 'TimeoutError'),
    )

    await expect(external.startGame()).rejects.toThrow('External API timed out')
  })

  it('should throw ExternalServiceError when fetch rejects', async () => {
    mockFetch.mockRejectedValue(new TypeError('fetch failed'))

    await expect(external.startGame()).rejects.toThrow('External API request failed')
  })
})

describe('getMessages', () => {
  it('should return mapped tasks', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse([
        {
          adId: 't1',
          message: 'Hello',
          reward: 50,
          expiresIn: 10,
          encrypted: null,
          probability: 'Piece of cake',
        },
      ]),
    )

    const result = await external.getMessages('g1')

    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({
      id: 't1',
      description: 'Hello',
      reward: 50,
      expiresIn: 10,
      difficulty: 'Piece of cake',
      difficultyOrder: 2,
      encrypted: null,
    })
  })

  it('should decode Base64 encrypted messages (encrypted === 1)', async () => {
    mockAtob.mockReturnValue('decoded message')
    mockFetch.mockResolvedValue(
      jsonResponse([
        {
          adId: 't2',
          message: 'ZWNvZGVk',
          reward: 100,
          expiresIn: 5,
          encrypted: 1,
          probability: 'Medium',
        },
      ]),
    )

    const result = await external.getMessages('g1')

    expect(result[0].description).toBe('decoded message')
    expect(mockAtob).toHaveBeenCalledWith('ZWNvZGVk')
  })

  it('should decode Rot13 encrypted messages (encrypted === 2)', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse([
        {
          adId: 't3',
          message: 'Uryyb',
          reward: 75,
          expiresIn: 8,
          encrypted: 2,
          probability: 'Hard',
        },
      ]),
    )

    const result = await external.getMessages('g1')

    expect(result[0].description).toBe('Hello')
  })

  it('should throw on non-ok response', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 500 }))

    await expect(external.getMessages('g1')).rejects.toThrow('External API returned 500')
  })
})

describe('solveTask', () => {
  it('should return success result with mapped player', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({
        success: true,
        lives: 3,
        gold: 20,
        score: 100,
        highScore: 200,
        turn: 1,
        message: 'Well done!',
      }),
    )

    const result = await external.solveTask('g1', 't1')

    expect(result).toEqual({
      success: true,
      message: 'Well done!',
      player: { turn: 1, lives: 3, gold: 20, level: 0, score: 100 },
    })
  })

  it('should throw on non-ok response', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 503 }))

    await expect(external.solveTask('g1', 't1')).rejects.toThrow('External API returned 503')
  })
})

describe('getShop', () => {
  it('should return mapped provisions', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse([
        { id: 'p1', name: 'Sword', cost: 50 },
        { id: 'p2', name: 'Shield', cost: 30 },
      ]),
    )

    const result = await external.getShop('g1')

    expect(result).toEqual([
      { id: 'p1', name: 'Sword', cost: 50 },
      { id: 'p2', name: 'Shield', cost: 30 },
    ])
  })

  it('should throw on non-ok response', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 500 }))

    await expect(external.getShop('g1')).rejects.toThrow('External API returned 500')
  })
})

describe('buyItem', () => {
  it('should return success and mapped player', async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({
        shoppingSuccess: true,
        gold: 5,
        lives: 3,
        level: 2,
        turn: 1,
      }),
    )

    const result = await external.buyItem('g1', 'p1')

    expect(result).toEqual({
      success: true,
      player: { turn: 1, lives: 3, gold: 5, level: 2, score: 0 },
    })
  })

  it('should throw on non-ok response', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 500 }))

    await expect(external.buyItem('g1', 'p1')).rejects.toThrow('External API returned 500')
  })
})

describe('investigate', () => {
  it('should return reputation', async () => {
    mockFetch.mockResolvedValue(jsonResponse({ people: 5, state: 3, underworld: -2 }))

    const result = await external.investigate('g1')

    expect(result).toEqual({ people: 5, state: 3, underworld: -2 })
  })

  it('should throw on non-ok response', async () => {
    mockFetch.mockResolvedValue(new Response(null, { status: 500 }))

    await expect(external.investigate('g1')).rejects.toThrow('External API returned 500')
  })
})
