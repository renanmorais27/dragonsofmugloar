import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  NetworkError,
  TimeoutError,
  buyProvision,
  getGameStatus,
  investigate,
  isApiError,
  solveTask,
  startGame,
} from '@/services/api'

const fetchMock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>()

const player = { turn: 1, lives: 3, gold: 100, level: 1, score: 0 }
const tasks = [
  {
    id: 't1',
    description: 'Slay a mighty beast',
    reward: 50,
    expiresIn: 2,
    difficulty: 'Easy',
    difficultyOrder: 1,
    encrypted: null,
  },
]
const provisions = [{ id: 'hpot', name: 'Healing Potion', cost: 20 }]

function jsonResponse(body: unknown, init?: { status?: number; statusText?: string }) {
  return {
    ok: (init?.status ?? 200) >= 200 && (init?.status ?? 200) < 300,
    status: init?.status ?? 200,
    statusText: init?.statusText ?? '',
    json: vi.fn<() => Promise<unknown>>().mockResolvedValue(body),
  } as unknown as Response
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('startGame', () => {
  it('posts the oracle choice and returns the parsed response', async () => {
    const body = { gameId: 'g1', player, tasks, provisions, oracle: 'greedy', suggestion: null }
    fetchMock.mockResolvedValue(jsonResponse(body))

    await expect(startGame('greedy')).resolves.toEqual(body)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/game',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oracle: 'greedy' }),
        signal: expect.any(AbortSignal),
      }),
    )
  })

  it('sends a null oracle when none is chosen', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}))

    await startGame()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/game',
      expect.objectContaining({ body: JSON.stringify({ oracle: null }) }),
    )
  })
})

describe('getGameStatus', () => {
  it('requests the game status with a GET', async () => {
    const body = {
      gameId: 'g1',
      player,
      tasks,
      provisions,
      reputation: null,
      gameOver: false,
      oracle: null,
      suggestion: null,
    }
    fetchMock.mockResolvedValue(jsonResponse(body))

    await expect(getGameStatus('g1')).resolves.toEqual(body)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/game/g1',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
  })
})

describe('investigate', () => {
  it('posts to the reputation endpoint', async () => {
    const body = {
      reputation: { people: 4.2, state: 2.5, underworld: 1.1 },
      player,
      tasks,
      suggestion: null,
    }
    fetchMock.mockResolvedValue(jsonResponse(body))

    await expect(investigate('g1')).resolves.toEqual(body)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/game/g1/reputation',
      expect.objectContaining({ method: 'POST', signal: expect.any(AbortSignal) }),
    )
  })
})

describe('solveTask', () => {
  it('posts to the task solve endpoint', async () => {
    const body = { success: true, message: 'Well done', player, tasks, suggestion: null }
    fetchMock.mockResolvedValue(jsonResponse(body))

    await expect(solveTask('g1', 't1')).resolves.toEqual(body)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/game/g1/tasks/t1/solve',
      expect.objectContaining({ method: 'POST', signal: expect.any(AbortSignal) }),
    )
  })
})

describe('buyProvision', () => {
  it('posts to the provision buy endpoint', async () => {
    const body = { success: true, player, tasks, suggestion: null }
    fetchMock.mockResolvedValue(jsonResponse(body))

    await expect(buyProvision('g1', 'hpot')).resolves.toEqual(body)
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/game/g1/provisions/hpot/buy',
      expect.objectContaining({ method: 'POST', signal: expect.any(AbortSignal) }),
    )
  })
})

describe('error handling', () => {
  it('throws an ApiError parsed from the response body', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { status: 404, title: 'Expired', detail: 'Game expired', code: 'GAME_EXPIRED' },
        { status: 404, statusText: 'Not Found' },
      ),
    )

    await expect(startGame()).rejects.toEqual({
      status: 404,
      title: 'Expired',
      detail: 'Game expired',
      code: 'GAME_EXPIRED',
    })
  })

  it('falls back to the status text when the body is not json', async () => {
    const response = {
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      json: vi.fn<() => Promise<unknown>>().mockRejectedValue(new Error('not json')),
    } as unknown as Response
    fetchMock.mockResolvedValue(response)

    await expect(getGameStatus('g1')).rejects.toEqual({
      status: 500,
      title: 'Internal Server Error',
      detail: 'Internal Server Error',
      code: 'UNKNOWN_ERROR',
    })
  })

  it('throws NetworkError when fetch rejects', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(startGame()).rejects.toEqual(NetworkError)
  })

  it('throws TimeoutError when the request is aborted', async () => {
    fetchMock.mockRejectedValue(new DOMException('The operation was aborted', 'AbortError'))

    await expect(startGame()).rejects.toEqual(TimeoutError)
  })
})

describe('isApiError', () => {
  it('narrows objects with the expected shape', () => {
    expect(isApiError({ status: 404, title: 't', detail: 'd', code: 'c' })).toBe(true)
    expect(isApiError(new Error('boom'))).toBe(false)
    expect(isApiError(NetworkError)).toBe(true)
  })
})
