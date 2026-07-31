import type { GameState, Task, Provision } from '../../domain/game.domain.js'

export type Action =
  | { type: 'solve'; taskId: string; reason: string }
  | { type: 'buy'; provisionId: string; reason: string }
  | { type: 'investigate'; reason: string }

export interface TasksStrategy {
  name: string
  pick(state: GameState): { task: Task; reason: string } | null
}

export interface ProvisionsStrategy {
  name: string
  pick(state: GameState): { provision: Provision; reason: string } | null
}

export interface ReputationStrategy {
  name: string
  investigate(state: GameState): { reason: string } | null
}

export interface TieBreakerStrategy {
  name: string
  breakTie(
    state: GameState,
    task: Task & { reason: string },
    provision: Provision & { reason: string },
  ): Action
}

export interface Strategy {
  name: string
  decide(state: GameState): Action
}
