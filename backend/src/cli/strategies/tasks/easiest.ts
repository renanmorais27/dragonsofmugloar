import type { GameState } from '../../../domain/game.domain.js'
import type { TasksStrategy } from '../strategy.js'

export const easiest: TasksStrategy = {
  name: 'Easiest',

  pick(state: GameState) {
    if (state.tasks.length === 0) return null
    const best = state.tasks.reduce((prev, curr) =>
      curr.difficultyOrder < prev.difficultyOrder ? curr : prev,
    )
    return {
      task: best,
      reason: `${best.difficulty} (${best.difficultyOrder})`,
    }
  },
}
