import type { Strategy } from './strategy.js'
import { CompositeStrategy } from './composite.js'
import { evHybrid } from './tasks/ev-hybrid.js'
import { evNoSteal } from './tasks/ev-no-steal.js'
import { pickyOptLife } from './provisions/picky-opt-life.js'
import { neverInvestigate } from './reputation/never.js'

export const strategies = {
  highscore: new CompositeStrategy(evHybrid, pickyOptLife, neverInvestigate, evHybrid),
  trustable: new CompositeStrategy(evNoSteal, pickyOptLife, neverInvestigate),
} as const satisfies Record<string, Strategy>

export type StrategyName = keyof typeof strategies

export const strategyNames = Object.keys(strategies) as StrategyName[]
