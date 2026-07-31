import type { GameState } from '../../../domain/game.domain.ts'
import type { ReputationStrategy } from '../strategy.ts'

export const afterFail: ReputationStrategy = {
  name: 'After fail',

  investigate(state: GameState) {
    if (state.lastAction?.action === 'solve' && !state.lastAction?.success) {
      return { reason: 'Investigating after fail' }
    }
    return null
  },
}
