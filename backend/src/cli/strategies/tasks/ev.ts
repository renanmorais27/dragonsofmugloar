import type { GameState } from '../../../domain/game.domain.ts'
import type { TasksStrategy } from '../strategy.ts'

export const ev: TasksStrategy = {
  name: 'Estimated Value',

  pick(state: GameState) {
    if (state.tasks.length === 0) return null

    const { minRew, maxRew } = state.tasks.reduce(
      (prev, curr) => ({
        minRew: Math.min(prev.minRew, curr.reward),
        maxRew: Math.max(prev.maxRew, curr.reward),
      }),
      { minRew: Infinity, maxRew: -Infinity },
    )

    let bestEV = 0
    const best = state.tasks.reduce((prev, curr) => {
      const prevEV = ((prev.reward - minRew) / (maxRew - minRew)) * (1 / prev.difficultyOrder ** 2)
      const currEV = ((curr.reward - minRew) / (maxRew - minRew)) * (1 / curr.difficultyOrder ** 2)
      if (currEV > prevEV) {
        bestEV = currEV
        return curr
      } else {
        bestEV = prevEV
        return prev
      }
    }, state.tasks[0])

    return {
      task: best,
      reason: `${bestEV?.toFixed(2)} (${best.reward}g, ${best.difficultyOrder})`,
    }
  },
}
