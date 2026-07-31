import type { GameState } from '../../../domain/game.domain.js'
import type { TasksStrategy } from '../strategy.js'

export const expiringSoon: TasksStrategy = {
  name: 'Expiring soon',

  pick(state: GameState) {
    if (state.tasks.length === 0) return null
    const best = state.tasks.reduce((prev, curr) => (curr.expiresIn < prev.expiresIn ? curr : prev))
    return {
      task: best,
      reason: `${best.expiresIn} turns left`,
    }
  },
}
