import type { GameState } from '../../../domain/game.domain.js'
import type { TasksStrategy } from '../strategy.js'

export const highestReward: TasksStrategy = {
  name: 'Highest reward',

  pick(state: GameState) {
    if (state.tasks.length === 0) return null
    const best = state.tasks.reduce((prev, curr) => (curr.reward > prev.reward ? curr : prev))
    return {
      task: best,
      reason: `${best.reward}g`,
    }
  },
}
