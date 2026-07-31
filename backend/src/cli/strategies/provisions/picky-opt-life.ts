import type { GameState } from '../../../domain/game.domain.ts'
import type { ProvisionsStrategy } from '../strategy.ts'

export const pickyOptLife: ProvisionsStrategy = {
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
