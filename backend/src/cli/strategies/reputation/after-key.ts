import type { GameState } from '../../../domain/game.domain.ts'
import type { ReputationStrategy } from '../strategy.ts'

export const afterKey: ReputationStrategy = {
  name: 'After key task',

  investigate(state: GameState) {
    const action = state.lastAction
    if (
      action?.action === 'solve' &&
      action.success &&
      action.taskDescription != null &&
      !action.taskDescription.toLowerCase().startsWith('help') &&
      !action.taskDescription.toLowerCase().startsWith('escort') &&
      !action.taskDescription.toLowerCase().startsWith('create') &&
      !action.taskDescription.toLowerCase().startsWith('rescue')
    ) {
      return { reason: 'Investigating after key task' }
    }
    return null
  },
}
