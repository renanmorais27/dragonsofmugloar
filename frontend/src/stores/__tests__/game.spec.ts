import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useGameStore } from '@/stores/game'
import * as api from '@/services/api'
import { GAME_ID_KEY } from '@/constants/game'
import type {
  BuyProvisionResponse,
  GameStartResponse,
  GameStatusResponse,
  InvestigateResponse,
  SolveTaskResponse,
} from '@/types/game'

vi.mock('@/services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/api')>()
  return {
    ...actual,
    startGame: vi.fn<(oracle?: string) => Promise<GameStartResponse>>(),
    getGameStatus: vi.fn<(gameId: string) => Promise<GameStatusResponse>>(),
    investigate: vi.fn<(gameId: string) => Promise<InvestigateResponse>>(),
    solveTask: vi.fn<(gameId: string, taskId: string) => Promise<SolveTaskResponse>>(),
    buyProvision: vi.fn<(gameId: string, provisionId: string) => Promise<BuyProvisionResponse>>(),
  }
})

vi.mock('@/utils/time', () => ({
  withMinDuration: (fn: () => Promise<unknown>) => fn(),
}))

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

const startResponse: GameStartResponse = {
  gameId: 'g1',
  player,
  tasks,
  provisions,
  oracle: null,
  suggestion: null,
}

const statusResponse: GameStatusResponse = {
  gameId: 'g1',
  player,
  tasks,
  provisions,
  reputation: null,
  gameOver: false,
  oracle: null,
  suggestion: null,
}

const gameOverError = { status: 200, title: 'Over', detail: 'Game over', code: 'GAME_OVER' }
const expiredError = { status: 404, title: 'Expired', detail: 'Expired', code: 'GAME_EXPIRED' }
const notFoundError = {
  status: 404,
  title: 'Not Found',
  detail: 'Not Found',
  code: 'GAME_NOT_FOUND',
}

const mockedApi = vi.mocked(api)

describe('game store', () => {
  let store: ReturnType<typeof useGameStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
    store = useGameStore()
  })

  describe('startGame', () => {
    it('populates the game state and persists the game id', async () => {
      mockedApi.startGame.mockResolvedValue(startResponse)

      await expect(store.startGame()).resolves.toBe(true)
      expect(mockedApi.startGame).toHaveBeenCalledWith(undefined)
      expect(store.gameId).toBe('g1')
      expect(store.player).toEqual(player)
      expect(store.tasks).toEqual(tasks)
      expect(store.provisions).toEqual(provisions)
      expect(store.reputation).toBeNull()
      expect(store.isGameOver).toBe(false)
      expect(localStorage.getItem(GAME_ID_KEY)).toBe('g1')
    })

    it('forwards the oracle choice to the api', async () => {
      mockedApi.startGame.mockResolvedValue(startResponse)

      await store.startGame('greedy')

      expect(mockedApi.startGame).toHaveBeenCalledWith('greedy')
    })

    it('returns false when the request fails', async () => {
      mockedApi.startGame.mockRejectedValue(new Error('boom'))

      await expect(store.startGame()).resolves.toBe(false)
      expect(store.gameId).toBeNull()
    })
  })

  describe('resumeGame', () => {
    it('returns no_game when nothing is saved', async () => {
      await expect(store.resumeGame()).resolves.toBe('no_game')
      expect(mockedApi.getGameStatus).not.toHaveBeenCalled()
    })

    it('returns ok and populates the state', async () => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      mockedApi.getGameStatus.mockResolvedValue(statusResponse)

      await expect(store.resumeGame()).resolves.toBe('ok')
      expect(mockedApi.getGameStatus).toHaveBeenCalledWith('g1')
      expect(store.gameId).toBe('g1')
      expect(store.player).toEqual(player)
      expect(store.tasks).toEqual(tasks)
    })

    it('returns no_game and clears the saved id when the game is over', async () => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      mockedApi.getGameStatus.mockResolvedValue({ ...statusResponse, gameOver: true })

      await expect(store.resumeGame()).resolves.toBe('no_game')
      expect(localStorage.getItem(GAME_ID_KEY)).toBeNull()
      expect(store.isStarted).toBe(false)
    })

    it('returns expired and clears the saved id', async () => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      mockedApi.getGameStatus.mockRejectedValue(expiredError)

      await expect(store.resumeGame()).resolves.toBe('expired')
      expect(localStorage.getItem(GAME_ID_KEY)).toBeNull()
    })

    it('returns not_found and clears the saved id', async () => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      mockedApi.getGameStatus.mockRejectedValue(notFoundError)

      await expect(store.resumeGame()).resolves.toBe('not_found')
      expect(localStorage.getItem(GAME_ID_KEY)).toBeNull()
    })

    it('returns error for other failures', async () => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      mockedApi.getGameStatus.mockRejectedValue(new Error('network'))

      await expect(store.resumeGame()).resolves.toBe('error')
      expect(localStorage.getItem(GAME_ID_KEY)).toBe('g1')
    })
  })

  describe('investigate', () => {
    beforeEach(() => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      store.$patch({ gameId: 'g1', player, tasks })
    })

    it('updates reputation and returns player and reputation deltas', async () => {
      const response: InvestigateResponse = {
        reputation: { people: 4.2, state: 2.5, underworld: 1.1 },
        player: { ...player, turn: 2, gold: 90 },
        tasks,
        suggestion: null,
      }
      mockedApi.investigate.mockResolvedValue(response)

      const deltas = await store.investigate()

      expect(mockedApi.investigate).toHaveBeenCalledWith('g1')
      expect(store.reputation).toEqual(response.reputation)
      expect(store.player).toEqual(response.player)
      expect(deltas?.map((d) => d.key)).toEqual(
        expect.arrayContaining(['turn', 'gold', 'people', 'state', 'underworld']),
      )
    })

    it('marks the game as over on a game over error', async () => {
      mockedApi.investigate.mockRejectedValue(gameOverError)

      await store.investigate()

      expect(store.isGameOver).toBe(true)
    })

    it('sets the game load error when the game expired', async () => {
      mockedApi.investigate.mockRejectedValue(expiredError)

      await store.investigate()

      expect(store.gameLoadError).toBe('expired')
    })
  })

  describe('solveTask', () => {
    beforeEach(() => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      store.$patch({ gameId: 'g1', player, tasks })
    })

    it('ignores a second call while a solve is already in flight', async () => {
      let resolveFirst: (value: SolveTaskResponse) => void = () => {}
      mockedApi.solveTask.mockReturnValue(
        new Promise<SolveTaskResponse>((resolve) => {
          resolveFirst = resolve
        }),
      )

      const first = store.solveTask('t1')
      const second = await store.solveTask('t1')

      expect(second).toBeUndefined()
      resolveFirst({
        success: true,
        message: 'Done',
        player: { ...player, turn: 2, gold: 150, score: 50 },
        tasks: [],
        suggestion: null,
      })
      await first
      expect(mockedApi.solveTask).toHaveBeenCalledTimes(1)
    })

    it('updates state and returns the message, success flag and deltas', async () => {
      const response: SolveTaskResponse = {
        success: true,
        message: 'You slay the beast!',
        player: { ...player, turn: 2, gold: 150, score: 50 },
        tasks: [],
        suggestion: null,
      }
      mockedApi.solveTask.mockResolvedValue(response)

      const result = await store.solveTask('t1')

      expect(mockedApi.solveTask).toHaveBeenCalledWith('g1', 't1')
      expect(result).toMatchObject({ message: 'You slay the beast!', success: true })
      expect(result?.deltas.map((d) => d.key)).toEqual(['turn', 'gold', 'score'])
      expect(store.lastMessage).toBe('You slay the beast!')
      expect(store.player.gold).toBe(150)
    })

    it('marks the game as over when lives reach zero', async () => {
      mockedApi.solveTask.mockResolvedValue({
        success: false,
        message: 'You have fallen',
        player: { ...player, turn: 2, lives: 0 },
        tasks: [],
        suggestion: null,
      })

      await store.solveTask('t1')

      expect(store.isGameOver).toBe(true)
      await nextTick()
      expect(localStorage.getItem(GAME_ID_KEY)).toBeNull()
    })

    it('handles a game over error', async () => {
      mockedApi.solveTask.mockRejectedValue(gameOverError)

      await store.solveTask('t1')

      expect(store.isGameOver).toBe(true)
    })
  })

  describe('buyProvision', () => {
    beforeEach(() => {
      localStorage.setItem(GAME_ID_KEY, 'g1')
      store.$patch({ gameId: 'g1', player, tasks, provisions })
    })

    it('ignores a second call while a buy is already in flight', async () => {
      let resolveFirst: (value: BuyProvisionResponse) => void = () => {}
      mockedApi.buyProvision.mockReturnValue(
        new Promise<BuyProvisionResponse>((resolve) => {
          resolveFirst = resolve
        }),
      )

      const first = store.buyProvision('hpot')
      const second = await store.buyProvision('hpot')

      expect(second).toBeUndefined()
      resolveFirst({
        success: true,
        player: { ...player, turn: 2, gold: 80, lives: 4 },
        tasks,
        suggestion: null,
      })
      await first
      expect(mockedApi.buyProvision).toHaveBeenCalledTimes(1)
    })

    it('updates gold and returns the bought provision', async () => {
      const response: BuyProvisionResponse = {
        success: true,
        player: { ...player, turn: 2, gold: 80, lives: 4 },
        tasks,
        suggestion: null,
      }
      mockedApi.buyProvision.mockResolvedValue(response)

      const result = await store.buyProvision('hpot')

      expect(mockedApi.buyProvision).toHaveBeenCalledWith('g1', 'hpot')
      expect(result?.success).toBe(true)
      expect(result?.provision).toEqual(provisions[0])
      expect(store.player.gold).toBe(80)
      expect(store.player.lives).toBe(4)
    })

    it('reports a failed purchase', async () => {
      mockedApi.buyProvision.mockResolvedValue({
        success: false,
        player,
        tasks,
        suggestion: null,
      })

      const result = await store.buyProvision('hpot')

      expect(result?.success).toBe(false)
    })
  })
})
