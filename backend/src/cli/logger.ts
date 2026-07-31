import chalk from 'chalk'
import type { GameState } from '../domain/game.domain.js'
import type { Action } from './strategies/strategy.js'

interface TurnLog {
  turn: number
  action: Action
  stateBefore: GameState
  stateAfter: GameState
  success: boolean
  message?: string
}

function formatAction(action: Action): string {
  switch (action.type) {
    case 'solve':
      return `SOLVE [${action.taskId}]`
    case 'buy':
      return `BUY [${action.provisionId}]`
    case 'investigate':
      return 'INVESTIGATE'
  }
}

export function logTurn(entry: TurnLog): void {
  const { turn, action, stateBefore, stateAfter, success, message } = entry
  const p = stateBefore.player
  const pAfter = stateAfter.player

  const status = success ? chalk.green('✓') : chalk.red('✗')
  const actionStr = formatAction(action)

  // const repBefore = stateBefore.reputation
  // const repAfter = stateAfter.reputation
  // const repBeforeStr = repBefore
  //   ? `${chalk.cyan(repBefore.people.toFixed(1).padStart(5))}/${chalk.cyan(repBefore.state.toFixed(1).padStart(5))}/${chalk.cyan(repBefore.underworld.toFixed(1).padStart(5))}`
  //   : chalk.hidden('-00.0 -00.0 -00.0')
  // const repAfterStr = repAfter
  //   ? `${chalk.cyan(repAfter.people.toFixed(1).padStart(5))}/${chalk.cyan(repAfter.state.toFixed(1).padStart(5))}/${chalk.cyan(repAfter.underworld.toFixed(1).padStart(5))}`
  //   : chalk.hidden('-00.0 -00.0 -00.0')

  const parts = [
    `Turn ${String(turn).padStart(7)}`,
    status,
    actionStr.padEnd(28),
    `${chalk.yellow(String(p.gold).padStart(8))} → ${chalk.yellow(String(pAfter.gold).padStart(8))} G`,
    `${chalk.red(String(p.lives).padStart(3))} → ${chalk.red(String(pAfter.lives).padStart(3))} L`,
    `${chalk.blue(String(p.score).padStart(10))} → ${chalk.blue(String(pAfter.score).padStart(10))} S`,
    // `   ${repBeforeStr} → ${repAfterStr}`,
    chalk.grey(`[${action.reason}]`),
  ]

  if (message) {
    parts.push(`— ${message}`)
  }

  console.log(parts.join(' '))
}

export function logGameStart(strategyName: string, gameId: string): void {
  console.log(`\n${'='.repeat(80)}`)
  console.log(`Game started | Strategy: ${strategyName} | ID: ${gameId}`)
  console.log(`${'='.repeat(80)}`)
}

function logGameEnd(label: string, state: GameState): void {
  const { player } = state
  console.log(`${'─'.repeat(80)}`)
  console.log(
    `${label} | Turns: ${player.turn} | Score: ${player.score} | Gold: ${player.gold} | Lives: ${player.lives}`,
  )
  console.log(`${'─'.repeat(80)}\n`)
}

export function logGameOver(state: GameState): void {
  logGameEnd('GAME OVER', state)
}

export function logGameInterrupted(state: GameState): void {
  logGameEnd('GAME INTERRUPTED', state)
}

export function logGameTargetReached(state: GameState): void {
  logGameEnd('TARGET REACHED', state)
}
