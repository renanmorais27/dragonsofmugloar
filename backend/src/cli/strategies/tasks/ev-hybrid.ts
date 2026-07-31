import type { GameState, Provision, Task } from '../../../domain/game.domain.ts'
import type { TasksStrategy, TieBreakerStrategy } from '../strategy.ts'
const verbsRanking: Record<string, number> = {
  kill: 1,
  infiltrate: 1,
  investigate: 1,
  steal: 0.15,
  rescue: 1,
  escort: 1,
  create: 1,
  help: 1,
}

export const evHybrid: TasksStrategy & TieBreakerStrategy = {
  name: 'Estimated Value Hybrid',

  pick(state: GameState) {
    if (state.tasks.length === 0) return null
    let filteredTasks = state.tasks
    if ((state.reputation?.state ?? 0) < -8) {
      filteredTasks = state.tasks.filter(
        (task) => !task.description.toLowerCase().includes('steal'),
      )
    }
    if (filteredTasks.length === 0) {
      filteredTasks = state.tasks
    }
    const { minRew, maxRew } = filteredTasks.reduce(
      (prev, curr) => ({
        minRew: Math.min(prev.minRew, curr.reward),
        maxRew: Math.max(prev.maxRew, curr.reward),
      }),
      { minRew: Infinity, maxRew: -Infinity },
    )

    let bestEV = 0
    const best = [...filteredTasks]
      .sort((a, b) => a.expiresIn - b.expiresIn)
      .reduce((prev, curr) => {
        const calc = (task: GameState['tasks'][0]) => {
          const verb = task.description.split(' ')[0].toLowerCase()

          const earlyRatios = [50, 50, 0]
          const commonRatios = [50, 25, 25]
          const lateRatios = [75, 25, 0]

          let ratios =
            state.player.turn < 15 ? earlyRatios : task.reward < 300 ? commonRatios : lateRatios
          const difficultyScore = ((11 - task.difficultyOrder) / 10) * ratios[0]
          const rewardScore = ((task.reward - minRew) / (maxRew - minRew || 1)) * ratios[1]
          const descScore = (verbsRanking[verb] ?? 0) * ratios[2]

          return difficultyScore + rewardScore + descScore
        }
        const prevEV = calc(prev)
        const currEV = calc(curr)

        if (currEV > prevEV) {
          bestEV = currEV
          return curr
        } else {
          bestEV = prevEV
          return prev
        }
      }, filteredTasks[0])

    return {
      task: best,
      reason: `${bestEV?.toFixed(2)} (${best.reward}g, ${best.difficultyOrder})`,
    }
  },

  breakTie(
    state: GameState,
    task: Task & { reason: string },
    provision: Provision & { reason: string },
  ) {
    // 1. always prioritize life if needed after turn 30
    if (state.player.turn > 30 && provision.id === 'hpot') {
      return { type: 'buy', provisionId: provision.id, reason: provision.reason + ' (TB: life)' }
    }
    // 2. if task is easy enough, solve it
    if (task.difficultyOrder <= 2) {
      return { type: 'solve', taskId: task.id, reason: task.reason + ' (TB: easy)' }
    }
    // 3. if task is hard, buy provision
    return { type: 'buy', provisionId: provision.id, reason: provision.reason + ' (TB: hard)' }
  },
}
