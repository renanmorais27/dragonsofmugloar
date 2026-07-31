import type { GameState, Task, Provision } from './game.domain.js'

export type Action =
  | { action: 'solve'; taskId: string; reason: string }
  | { action: 'buy'; provisionId: string; reason: string }
  | { action: 'investigate'; reason: string }

export interface TasksStrategy {
  name: string
  pick(state: GameState): { task: Task; reason: string } | null
}

export interface ProvisionsStrategy {
  name: string
  pick(state: GameState): { provision: Provision; reason: string } | null
}

export interface ReputationStrategy {
  name: string
  investigate(state: GameState): { reason: string } | null
}

export interface TieBreakerStrategy {
  name: string
  breakTie(
    state: GameState,
    task: Task & { reason: string },
    provision: Provision & { reason: string },
  ): Action
}

export interface Strategy {
  name: string
  decide(state: GameState): Action
}

export class CompositeStrategy implements Strategy {
  name: string
  private tasks: TasksStrategy
  private provisions: ProvisionsStrategy
  private reputation: ReputationStrategy
  private tieBreaker?: TieBreakerStrategy

  constructor(
    task: TasksStrategy,
    shop: ProvisionsStrategy,
    investigate: ReputationStrategy,
    tieBreaker?: TieBreakerStrategy,
  ) {
    this.tasks = task
    this.provisions = shop
    this.reputation = investigate
    this.tieBreaker = tieBreaker
    this.name = `${task.name} + ${shop.name} + ${investigate.name}`
  }

  static greedy() {
    return new CompositeStrategy(
      strategies.highestReward,
      strategies.greedy,
      strategies.neverInvestigate,
    )
  }

  decide(state: GameState): Action {
    const inv = this.reputation.investigate(state)
    if (inv) {
      return { action: 'investigate', reason: inv.reason }
    }

    const provision = this.provisions.pick(state)
    const task = this.tasks.pick(state)

    if (provision && task && this.tieBreaker) {
      const taskWithReason = { ...task.task, reason: task.reason }
      const provisionWithReason = { ...provision.provision, reason: provision.reason }
      return this.tieBreaker.breakTie(state, taskWithReason, provisionWithReason)
    }

    if (provision) {
      return { action: 'buy', provisionId: provision.provision.id, reason: provision.reason }
    }
    if (task) {
      return { action: 'solve', taskId: task.task.id, reason: task.reason }
    }

    return { action: 'investigate', reason: 'Nothing to do' }
  }
}

export const neverInvestigate: ReputationStrategy = {
  name: 'Never investigate',

  investigate(_state: GameState) {
    return null
  },
}

export const greedy: ProvisionsStrategy = {
  name: 'Greedy',

  pick(state: GameState) {
    const availableProvisions = state.provisions.filter((p) => p.cost <= state.player.gold)
    if (availableProvisions.length === 0) return null
    const expensiveProvisions = availableProvisions.sort((a, b) => b.cost - a.cost)
    const maxCost = expensiveProvisions[0].cost
    const bestProvisions = expensiveProvisions.filter((p) => p.cost === maxCost)
    const item = bestProvisions[Math.floor(Math.random() * bestProvisions.length)]
    return { provision: item, reason: `Greedy buy (cost: ${item.cost}g)` }
  },
}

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

export const picky: ProvisionsStrategy = {
  name: 'Picky item Optimal Life',

  pick(state: GameState) {
    // if (state.lastAction?.action === 'buy') return null // Avoid buying multiple provisions in a row
    const availableProvisions = state.provisions.filter((p) => p.cost <= state.player.gold)
    if (availableProvisions.length === 0) return null
    if (state.player.lives < 2) {
      const healthPotion = availableProvisions.find((p) => p.id === 'hpot')
      if (!healthPotion) return null
      return {
        provision: healthPotion,
        reason: 'Picky buy (life)',
      }
    }
    const expensiveProvisions = availableProvisions
      .filter((p) => p.cost >= 300)
      .filter((p) => p.id !== 'rf')
      .filter((p) => p.id !== 'hpot')
      ?.sort((a, b) => b.cost - a.cost)
      ?.filter((p) => state.player.gold - p.cost >= 50) // Ensure at least 50g remains after purchase
    if (expensiveProvisions.length === 0) return null
    const maxCost = expensiveProvisions[0].cost
    const bestProvisions = expensiveProvisions.filter((p) => p.cost === maxCost)
    const item = bestProvisions[Math.floor(Math.random() * bestProvisions.length)]
    return { provision: item, reason: `Picky buy (cost: ${item.cost}g)` }
  },
}

export const fund: ProvisionsStrategy = {
  name: 'Fund Optimal Life',

  pick(state: GameState) {
    if (state.lastAction?.action === 'buy') return null // Avoid buying multiple provisions in a row
    const availableProvisions = state.provisions.filter((p) => p.cost <= state.player.gold)
    if (availableProvisions.length === 0) return null
    if (state.player.lives < 2) {
      const healthPotion = availableProvisions.find((p) => p.id === 'hpot')
      if (!healthPotion) return null
      return {
        provision: healthPotion,
        reason: 'Fund buy (life)',
      }
    }
    const expensiveProvisions = availableProvisions
      .filter((p) => p.id !== 'hpot')
      ?.sort((a, b) => b.cost - a.cost)
      ?.filter((p) => state.player.gold - p.cost >= 50) // Ensure at least 50g remains after purchase
    if (expensiveProvisions.length === 0) return null
    const maxCost = expensiveProvisions[0].cost
    const bestProvisions = expensiveProvisions.filter((p) => p.cost === maxCost)
    const item = bestProvisions[Math.floor(Math.random() * bestProvisions.length)]
    return { provision: item, reason: `Fund buy (cost: ${item.cost}g)` }
  },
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
          const descScore = (verb === 'steal' ? 0.15 : 1) * ratios[2]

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
      return { action: 'buy', provisionId: provision.id, reason: provision.reason + ' (TB: life)' }
    }
    // 2. if task is easy enough, solve it
    if (task.difficultyOrder <= 2) {
      return { action: 'solve', taskId: task.id, reason: task.reason + ' (TB: easy)' }
    }
    // 3. if task is hard, buy provision
    return { action: 'buy', provisionId: provision.id, reason: provision.reason + ' (TB: hard)' }
  },
}

export const strategies = {
  neverInvestigate,
  greedy,
  highestReward,
}
