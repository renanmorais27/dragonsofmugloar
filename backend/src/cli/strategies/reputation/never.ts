import type { GameState } from '../../../domain/game.domain.ts'
import type { ReputationStrategy } from '../strategy.js'

export const neverInvestigate: ReputationStrategy = {
  name: 'Never investigate',

  investigate(_state: GameState) {
    return null
  },
}
