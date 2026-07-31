import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Player, Reputation, Task, Provision, Suggestion } from '@/types/game'
import type { StatDelta } from '@/types/stats'
import * as api from '@/services/api'
import { clearSavedGameId, getSavedGameId, saveGameId } from '@/services/storage'
import {
  isGameOverError,
  isExpiredOrNotFoundError,
  resolveGameLoadError,
  type GameLoadError,
} from '@/services/gameErrors'
import { computeDeltas } from '@/utils/deltas'
import { withMinDuration } from '@/utils/time'
import { PLAYER_FIELDS, REPUTATION_FIELDS } from '@/constants/fields'

export interface SolveTaskResult {
  message: string
  success: boolean
  deltas: StatDelta[]
}

export interface BuyProvisionResult {
  success: boolean
  deltas: StatDelta[]
  provision: Provision | undefined
}

export const useGameStore = defineStore('game', () => {
  const gameId = ref<string | null>(null)
  const player = ref<Player>({ turn: 0, lives: 0, gold: 0, level: 0, score: 0 })
  const reputation = ref<Reputation | null>(null)
  const tasks = ref<Task[]>([])
  const provisions = ref<Provision[]>([])
  const startingGame = ref(false)
  const buyingProvision = ref(false)
  const solvingTask = ref(false)
  const investigating = ref(false)
  const oracle = ref<string | null>(null)
  const suggestion = ref<Suggestion | null>(null)
  const lastMessage = ref<string | null>(null)
  const gameOver = ref(false)
  const gameLoadError = ref<GameLoadError | null>(null)

  const isGameOver = computed(() => gameOver.value)
  const isStarted = computed(() => gameId.value !== null)
  const isLoading = computed(
    () => startingGame.value || buyingProvision.value || solvingTask.value || investigating.value,
  )

  watch(isGameOver, (val) => {
    if (val) clearSavedGameId()
  })

  function ensureGameId(): string {
    if (!gameId.value) throw new Error('No active game')
    return gameId.value
  }

  function handleActionError(err: unknown): boolean {
    if (isGameOverError(err)) {
      gameLoadError.value = null
      gameOver.value = true
      return true
    }
    if (isExpiredOrNotFoundError(err)) {
      gameOver.value = false
      gameLoadError.value = resolveGameLoadError(err)
      return true
    }
    return false
  }

  async function startGame(oracleChoice?: string) {
    startingGame.value = true
    try {
      return await withMinDuration(async () => {
        const res = await api.startGame(oracleChoice)
        clearSavedGameId()
        gameId.value = res.gameId
        player.value = res.player
        tasks.value = res.tasks
        provisions.value = res.provisions
        reputation.value = null
        oracle.value = res.oracle
        suggestion.value = res.suggestion
        lastMessage.value = null
        gameOver.value = false
        saveGameId(res.gameId)
        return true
      })
    } catch {
      return false
    } finally {
      startingGame.value = false
    }
  }

  async function resumeGame() {
    const savedId = getSavedGameId()
    if (!savedId) return 'no_game'

    startingGame.value = true
    try {
      return await withMinDuration(async () => {
        const status = await api.getGameStatus(savedId)
        if (status.gameOver) {
          clearSavedGameId()
          return 'no_game'
        }

        gameId.value = status.gameId
        player.value = status.player
        tasks.value = status.tasks
        provisions.value = status.provisions
        reputation.value = status.reputation
        oracle.value = status.oracle
        suggestion.value = status.suggestion
        lastMessage.value = null
        gameOver.value = false
        return 'ok'
      })
    } catch (err) {
      if (isExpiredOrNotFoundError(err)) {
        clearSavedGameId()
        return resolveGameLoadError(err)
      }
      return 'error'
    } finally {
      startingGame.value = false
    }
  }

  async function investigate(): Promise<StatDelta[] | undefined> {
    if (investigating.value) return
    investigating.value = true
    try {
      return await withMinDuration(async () => {
        const oldPlayer = { ...player.value }
        const oldReputation = { ...reputation.value }
        const id = ensureGameId()
        const res = await api.investigate(id)
        reputation.value = res.reputation
        player.value = res.player
        tasks.value = res.tasks
        suggestion.value = res.suggestion

        const repDeltas = computeDeltas(oldReputation, reputation.value, REPUTATION_FIELDS)
        const playerDeltas = computeDeltas(oldPlayer, player.value, PLAYER_FIELDS)

        return [...playerDeltas, ...repDeltas]
      })
    } catch (err: unknown) {
      if (handleActionError(err)) return
      throw err
    } finally {
      investigating.value = false
    }
  }

  async function solveTask(taskId: string): Promise<SolveTaskResult | undefined> {
    if (solvingTask.value) return
    solvingTask.value = true
    try {
      return await withMinDuration(async () => {
        const oldPlayer = { ...player.value }
        const id = ensureGameId()
        const res = await api.solveTask(id, taskId)
        lastMessage.value = res.message
        player.value = res.player
        tasks.value = res.tasks
        suggestion.value = res.suggestion

        const deltas = computeDeltas(oldPlayer, player.value, PLAYER_FIELDS)

        if (res.player.lives <= 0) {
          gameLoadError.value = null
          gameOver.value = true
        }

        return { message: res.message, success: res.success, deltas }
      })
    } catch (err: unknown) {
      if (handleActionError(err)) return
      throw err
    } finally {
      solvingTask.value = false
    }
  }

  async function buyProvision(provisionId: string): Promise<BuyProvisionResult | undefined> {
    if (buyingProvision.value) return
    buyingProvision.value = true
    try {
      return await withMinDuration(async () => {
        const oldPlayer = { ...player.value }
        const provision = provisions.value.find((p) => p.id === provisionId)
        const id = ensureGameId()
        const res = await api.buyProvision(id, provisionId)
        player.value = res.player
        tasks.value = res.tasks
        suggestion.value = res.suggestion

        const deltas = computeDeltas(oldPlayer, player.value, PLAYER_FIELDS)

        if (res.player.lives <= 0) {
          gameLoadError.value = null
          gameOver.value = true
        }

        return { success: res.success, deltas, provision }
      })
    } catch (err: unknown) {
      if (handleActionError(err)) return
      throw err
    } finally {
      buyingProvision.value = false
    }
  }

  function clearGameLoadError() {
    gameLoadError.value = null
  }

  return {
    gameId,
    player,
    reputation,
    tasks,
    provisions,
    oracle,
    suggestion,
    startingGame,
    buyingProvision,
    solvingTask,
    investigating,
    isLoading,
    lastMessage,
    isGameOver,
    isStarted,
    gameLoadError,
    clearGameLoadError,
    startGame,
    resumeGame,
    investigate,
    solveTask,
    buyProvision,
  }
})
