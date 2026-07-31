import type { GameState } from '../../domain/game.domain.js'
import type {
  Action,
  ReputationStrategy,
  ProvisionsStrategy,
  Strategy,
  TasksStrategy,
  TieBreakerStrategy,
} from './strategy.js'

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

  decide(state: GameState): Action {
    const inv = this.reputation.investigate(state)
    if (inv) {
      return { type: 'investigate', reason: inv.reason }
    }

    const provision = this.provisions.pick(state)
    const task = this.tasks.pick(state)

    if (provision && task && this.tieBreaker) {
      const taskWithReason = { ...task.task, reason: task.reason }
      const provisionWithReason = { ...provision.provision, reason: provision.reason }
      return this.tieBreaker.breakTie(state, taskWithReason, provisionWithReason)
    }

    if (provision) {
      return { type: 'buy', provisionId: provision.provision.id, reason: provision.reason }
    }
    if (task) {
      return { type: 'solve', taskId: task.task.id, reason: task.reason }
    }

    // const provision = this.provisions.pick(state)
    // if (provision) {
    //   if (this.name.includes('ev-rep')) {
    //     if (state.player.turn > 30 && provision.provision.id === 'hpot') {
    //       return { type: 'buy', provisionId: provision.provision.id, reason: provision.reason }
    //     }
    //     const task = this.tasks.pick(state)
    //     if (task && task.task.difficultyOrder <= 2) {
    //       return { type: 'solve', taskId: task.task.id, reason: task.reason }
    //     }
    //   }
    //   return { type: 'buy', provisionId: provision.provision.id, reason: provision.reason }
    // }

    // const task = this.tasks.pick(state)
    // if (task) {
    //   return { type: 'solve', taskId: task.task.id, reason: task.reason }
    // }

    return { type: 'investigate', reason: 'Nothing to do' }
  }
}
