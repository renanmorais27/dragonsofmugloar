import type { GameState } from '../../../domain/game.domain.ts'
import type { ProvisionsStrategy } from '../strategy.ts'

export const greedyOptLife: ProvisionsStrategy = {
  name: 'Greedy Optimal Life',

  pick(state: GameState) {
    const availableProvisions = state.provisions.filter((p) => p.cost <= state.player.gold)
    if (availableProvisions.length === 0) return null
    if (state.player.lives < 2) {
      return {
        provision: availableProvisions.find((p) => p.id === 'hpot')!,
        reason: 'Greedy buy (life)',
      }
    }
    const expensiveProvisions = availableProvisions
      .filter((p) => p.id !== 'hpot')
      ?.sort((a, b) => b.cost - a.cost)
    if (expensiveProvisions.length === 0) return null
    const maxCost = expensiveProvisions[0].cost
    const bestProvisions = expensiveProvisions.filter((p) => p.cost === maxCost)
    const item = bestProvisions[Math.floor(Math.random() * bestProvisions.length)]
    return { provision: item, reason: `Greedy buy (cost: ${item.cost}g)` }
  },
}
