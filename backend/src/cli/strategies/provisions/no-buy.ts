import type { ProvisionsStrategy } from '../strategy.js'

export const noBuy: ProvisionsStrategy = {
  name: 'No buy',

  pick() {
    return null
  },
}
