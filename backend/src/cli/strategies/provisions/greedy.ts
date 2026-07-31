import type { GameState } from '../../../domain/game.domain.ts'
import type { ProvisionsStrategy } from '../strategy.ts'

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
