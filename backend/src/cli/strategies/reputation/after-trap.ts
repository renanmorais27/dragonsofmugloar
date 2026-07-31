import type { GameState } from '../../../domain/game.domain.ts'
import type { ReputationStrategy } from '../strategy.ts'

export const afterTrap: ReputationStrategy = {
  name: 'After trap',

  investigate(state: GameState) {
    if (
      state.lastAction?.action === 'solve' &&
      state.lastAction?.message.includes('fell into a trap')
    ) {
      return { reason: 'Investigating after trap' }
    }
    return null
  },
}
