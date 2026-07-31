import { createWriteStream } from 'node:fs'
import { join } from 'node:path'
import type { GameState } from '../domain/game.domain.js'
import type { Action } from './strategies/strategy.js'

const LOG_FILE = join(process.cwd(), 'game.log.jsonl')

let stream: ReturnType<typeof createWriteStream> | null = null

function getStream(): ReturnType<typeof createWriteStream> {
  if (!stream) {
    stream = createWriteStream(LOG_FILE, { flags: 'a' })
  }
  return stream
}

function writeJson(data: unknown): void {
  getStream().write(JSON.stringify(data) + '\n')
}

export interface TurnLogEntry {
  strategy: string
  gameId: string
  turn: number
  action: Action
  stateBefore: GameState
  stateAfter: GameState
  success: boolean
  message?: string
}

export function writeGameStart(strategy: string, state: GameState): void {
  writeJson({
    event: 'game_start',
    timestamp: new Date().toISOString(),
    strategy,
    gameId: state.gameId,
    state,
  })
}

export function writeTurn(entry: TurnLogEntry): void {
  writeJson({
    event: 'turn',
    timestamp: new Date().toISOString(),
    strategy: entry.strategy,
    gameId: entry.gameId,
    turn: entry.turn,
    action: entry.action,
    stateBefore: entry.stateBefore,
    stateAfter: entry.stateAfter,
    success: entry.success,
    message: entry.message,
  })
}

function writeGameEnd(
  event: string,
  strategy: string,
  state: GameState,
  stats: {
    turnsPlayed: number
    finalScore: number
    tasksSolved: number
    tasksFailed: number
    goldSpent: number
  },
): void {
  writeJson({
    event,
    timestamp: new Date().toISOString(),
    strategy,
    gameId: state.gameId,
    state,
    ...stats,
  })
}

export function writeGameOver(
  strategy: string,
  state: GameState,
  stats: {
    turnsPlayed: number
    finalScore: number
    tasksSolved: number
    tasksFailed: number
    goldSpent: number
  },
): void {
  writeGameEnd('game_over', strategy, state, stats)
}

export function writeGameInterrupted(
  strategy: string,
  state: GameState,
  stats: {
    turnsPlayed: number
    finalScore: number
    tasksSolved: number
    tasksFailed: number
    goldSpent: number
  },
): void {
  writeGameEnd('game_interrupted', strategy, state, stats)
}

export function writeGameTargetReached(
  strategy: string,
  state: GameState,
  stats: {
    turnsPlayed: number
    finalScore: number
    tasksSolved: number
    tasksFailed: number
    goldSpent: number
  },
): void {
  writeGameEnd('game_target_reached', strategy, state, stats)
}
