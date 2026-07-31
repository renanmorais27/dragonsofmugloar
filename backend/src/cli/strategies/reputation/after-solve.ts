import type { GameState } from '../../../domain/game.domain.ts'
import type { ReputationStrategy } from '../strategy.js'

export const afterSolve: ReputationStrategy = {
  name: 'After solve',

  investigate(state: GameState) {
    if (state.lastAction?.action === 'solve') {
      return { reason: 'Investigating after solve' }
    }
    return null
  },
}
