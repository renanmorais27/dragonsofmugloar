import type { GameState } from '../domain/game.domain.js'
import type { Strategy } from './strategies/strategy.js'
import type { RunResult } from './results.js'
import { gameService } from '../services/game.service.js'
import {
  logTurn,
  logGameStart,
  logGameOver,
  logGameInterrupted,
  logGameTargetReached,
} from './logger.js'
import {
  writeGameStart,
  writeTurn,
  writeGameOver,
  writeGameInterrupted,
  writeGameTargetReached,
} from './game-logger.js'

export async function playGame(
  strategy: Strategy,
  options?: { stopAt?: number },
): Promise<RunResult> {
  const stopAt = options?.stopAt
  const game = await gameService.start(null)
  logGameStart(strategy.name, game.gameId)
  writeGameStart(strategy.name, game)

  let current: GameState = game
  let tasksSolved = 0
  let tasksFailed = 0
  let goldSpent = 0
  const provisionsBought: Record<string, number> = {}
  let interrupted = false

  function onSigint(): void {
    if (interrupted) {
      process.exit(0)
    }
    interrupted = true
    console.log('\n\nInterrupting... (press Ctrl+C again to force exit)\n')
  }

  process.on('SIGINT', onSigint)

  while (!current.gameOver && !interrupted) {
    const action = strategy.decide(current)
    const stateBefore = current

    let result: { success: boolean; game: GameState; message?: string }

    switch (action.type) {
      case 'solve': {
        const r = await gameService.solve(current.gameId, action.taskId)
        result = { success: r.success, game: r.game, message: r.message }
        if (r.success) tasksSolved++
        else tasksFailed++
        break
      }
      case 'buy': {
        const r = await gameService.buy(current.gameId, action.provisionId)
        if (r.success) {
          const cost = stateBefore.provisions.find((p) => p.id === action.provisionId)?.cost ?? 0
          goldSpent += cost

          const name =
            stateBefore.provisions.find((p) => p.id === action.provisionId)?.name ??
            action.provisionId
          provisionsBought[name] = (provisionsBought[name] ?? 0) + 1
        }

        result = { success: r.success, game: r.game }
        break
      }
      case 'investigate': {
        const r = await gameService.investigate(current.gameId)
        result = { success: true, game: r.game }
        break
      }
    }

    logTurn({
      turn: current.player.turn,
      action,
      stateBefore,
      stateAfter: result.game,
      success: result.success,
      message: result.message,
    })

    writeTurn({
      strategy: strategy.name,
      gameId: current.gameId,
      turn: current.player.turn,
      action,
      stateBefore,
      stateAfter: result.game,
      success: result.success,
      message: result.message,
    })

    current = result.game

    if (stopAt !== undefined && current.player.score >= stopAt) {
      break
    }
  }

  process.off('SIGINT', onSigint)

  const targetReached = stopAt !== undefined && current.player.score >= stopAt

  if (interrupted) {
    logGameInterrupted(current)
    writeGameInterrupted(strategy.name, current, {
      turnsPlayed: current.player.turn,
      finalScore: current.player.score,
      tasksSolved,
      tasksFailed,
      goldSpent,
    })
  } else if (targetReached) {
    logGameTargetReached(current)
    writeGameTargetReached(strategy.name, current, {
      turnsPlayed: current.player.turn,
      finalScore: current.player.score,
      tasksSolved,
      tasksFailed,
      goldSpent,
    })
  } else {
    logGameOver(current)
    writeGameOver(strategy.name, current, {
      turnsPlayed: current.player.turn,
      finalScore: current.player.score,
      tasksSolved,
      tasksFailed,
      goldSpent,
    })
  }

  return {
    strategy: strategy.name,
    gameId: current.gameId,
    finalScore: current.player.score,
    turnsPlayed: current.player.turn,
    tasksSolved,
    tasksFailed,
    goldSpent,
    provisionsBought,
    timestamp: new Date().toISOString(),
  }
}
