import type { GameState, Reputation } from '../domain/game.domain.js'
import { GameNotFoundError, GameIsOverError } from '../domain/game.domain.js'
import * as strategies from '../domain/strategy.domain.js'
import { gameRepository } from '../repositories/game.repository.js'
import * as external from '../infrastructure/external-api.js'
import { createChildLogger } from '../utils/logger.ts'
import { CompositeStrategy } from '../domain/strategy.domain.js'

const log = createChildLogger({ layer: 'service' })

function ensureGame(game: GameState | null, gameId: string): GameState {
  if (!game) throw new GameNotFoundError(gameId)
  return game
}

function ensureGameActive(game: GameState, gameId: string): void {
  if (game.gameOver) throw new GameIsOverError(gameId)
}

export const gameService = {
  async start(oracle: GameState['oracle']): Promise<GameState> {
    const { gameId, player } = await external.startGame()
    log.info({ gameId }, 'Game started')

    const [tasks, provisions] = await Promise.all([
      external.getMessages(gameId),
      external.getShop(gameId),
    ])
    const game: GameState = {
      gameId,
      player,
      tasks,
      provisions,
      reputation: null,
      gameOver: false,
      lastAction: null,
      oracle: oracle,
      suggestion: null,
    }
    game.suggestion = pickSuggestion(game)
    await gameRepository.save(game)
    return game
  },

  async getState(gameId: string): Promise<GameState> {
    const game = await gameRepository.findById(gameId)
    return ensureGame(game, gameId)
  },

  async getTasks(gameId: string): Promise<GameState> {
    const game = await gameRepository.findById(gameId)
    return ensureGame(game, gameId)
  },

  async solve(
    gameId: string,
    taskId: string,
  ): Promise<{ success: boolean; message: string; game: GameState }> {
    const game = ensureGame(await gameRepository.findById(gameId), gameId)
    ensureGameActive(game, gameId)

    const { success, message, player } = await external.solveTask(gameId, taskId)
    game.player = { ...player, level: game.player.level }
    game.lastAction = {
      action: 'solve',
      taskId,
      success,
      message,
      taskDescription: game.tasks.find((t) => t.id === taskId)?.description ?? null,
    }

    if (game.player.lives <= 0) {
      game.gameOver = true
      game.tasks = []
      game.suggestion = null
      log.info({ gameId, taskId }, 'Game over: lives depleted')
    } else {
      game.tasks = await external.getMessages(gameId)
      game.suggestion = pickSuggestion(game)
    }

    await gameRepository.save(game)
    return { success, message, game }
  },

  async getProvisions(gameId: string): Promise<GameState> {
    const game = await gameRepository.findById(gameId)
    return ensureGame(game, gameId)
  },

  async buy(gameId: string, provisionId: string): Promise<{ success: boolean; game: GameState }> {
    const game = ensureGame(await gameRepository.findById(gameId), gameId)
    ensureGameActive(game, gameId)

    const { success, player } = await external.buyItem(gameId, provisionId)
    game.player = { ...player, score: game.player.score }
    game.lastAction = { action: 'buy', provisionId, success }

    game.tasks = await external.getMessages(gameId)
    game.suggestion = pickSuggestion(game)

    await gameRepository.save(game)
    return { success, game }
  },

  async investigate(gameId: string): Promise<{ reputation: Reputation; game: GameState }> {
    const game = ensureGame(await gameRepository.findById(gameId), gameId)
    ensureGameActive(game, gameId)

    const reputation = await external.investigate(gameId)
    game.reputation = reputation
    game.lastAction = { action: 'investigate', success: true }

    game.player.turn += 1
    game.tasks = await external.getMessages(gameId)
    game.suggestion = pickSuggestion(game)

    await gameRepository.save(game)
    return { reputation, game }
  },
}
function pickSuggestion(game: GameState): GameState['suggestion'] {
  const { oracle } = game
  if (!oracle) return null
  if (oracle === 'greedy') {
    return new CompositeStrategy(
      strategies.highestReward,
      strategies.greedy,
      strategies.neverInvestigate,
    ).decide(game)
  }
  if (oracle === 'safe') {
    return new CompositeStrategy(
      strategies.easiest,
      strategies.fund,
      strategies.neverInvestigate,
    ).decide(game)
  }
  if (oracle === 'smart') {
    return new CompositeStrategy(
      strategies.evHybrid,
      strategies.picky,
      strategies.neverInvestigate,
    ).decide(game)
  }
  return null
}
