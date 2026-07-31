import type { GameState } from '../../../domain/game.domain.ts'
import type { ProvisionsStrategy } from '../strategy.ts'

const PROBABILITY = 0.3

export const random: ProvisionsStrategy = {
  name: 'Random',

  pick(state: GameState) {
    const availableProvisions = state.provisions.filter((p) => p.cost <= state.player.gold)
    if (availableProvisions.length === 0) return null
    if (Math.random() > PROBABILITY) return null
    const item = availableProvisions[Math.floor(Math.random() * availableProvisions.length)]
    return { provision: item, reason: `Random buy (${Math.round(PROBABILITY * 100)}% chance)` }
  },
}
