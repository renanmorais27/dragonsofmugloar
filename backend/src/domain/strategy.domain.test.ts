import { describe, it, expect } from 'vitest'
import type { GameState } from '../domain/game.domain.js'
import {
  highestReward,
  easiest,
  greedy,
  fund,
  picky,
  neverInvestigate,
  evHybrid,
  CompositeStrategy,
} from '../domain/strategy.domain.js'

const baseGame: GameState = {
  gameId: 'g1',
  player: { turn: 1, lives: 3, gold: 100, level: 1, score: 0 },
  tasks: [],
  provisions: [],
  reputation: null,
  gameOver: false,
  lastAction: null,
  oracle: null,
  suggestion: null,
}

describe('highestReward', () => {
  it('should pick the task with highest reward', () => {
    const result = highestReward.pick({
      ...baseGame,
      tasks: [
        {
          id: 't1',
          description: 'Low',
          reward: 10,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 5,
          encrypted: null,
        },
        {
          id: 't2',
          description: 'High',
          reward: 100,
          difficulty: 'Suicide',
          difficultyOrder: 10,
          expiresIn: 5,
          encrypted: null,
        },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.task.id).toBe('t2')
  })

  it('should return null when no tasks', () => {
    expect(highestReward.pick(baseGame)).toBeNull()
  })
})

describe('easiest', () => {
  it('should pick the task with lowest difficultyOrder', () => {
    const result = easiest.pick({
      ...baseGame,
      tasks: [
        {
          id: 't1',
          description: 'Hard',
          reward: 100,
          difficulty: 'Suicide',
          difficultyOrder: 10,
          expiresIn: 5,
          encrypted: null,
        },
        {
          id: 't2',
          description: 'Easy',
          reward: 10,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 5,
          encrypted: null,
        },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.task.id).toBe('t2')
  })

  it('should return null when no tasks', () => {
    expect(easiest.pick(baseGame)).toBeNull()
  })
})

describe('greedy', () => {
  it('should pick the most expensive affordable provision', () => {
    const result = greedy.pick({
      ...baseGame,
      provisions: [
        { id: 'p1', name: 'Cheap', cost: 10 },
        { id: 'p2', name: 'Expensive', cost: 80 },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.provision.id).toBe('p2')
  })

  it('should skip provisions the player cannot afford', () => {
    const result = greedy.pick({
      ...baseGame,
      player: { ...baseGame.player, gold: 30 },
      provisions: [
        { id: 'p1', name: 'Cheap', cost: 10 },
        { id: 'p2', name: 'Too Expensive', cost: 80 },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.provision.id).toBe('p1')
  })

  it('should return null when no affordable provisions', () => {
    expect(greedy.pick(baseGame)).toBeNull()
  })
})

describe('fund', () => {
  it('should buy hpot when lives < 2', () => {
    const result = fund.pick({
      ...baseGame,
      player: { ...baseGame.player, lives: 1, gold: 100 },
      provisions: [
        { id: 'hpot', name: 'Health Potion', cost: 50 },
        { id: 'p2', name: 'Sword', cost: 80 },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.provision.id).toBe('hpot')
  })

  it('should return null when lives < 2 but hpot is not available', () => {
    const result = fund.pick({
      ...baseGame,
      player: { ...baseGame.player, lives: 1 },
      provisions: [{ id: 'p2', name: 'Sword', cost: 80 }],
    })
    expect(result).toBeNull()
  })

  it('should return null when lives < 2 but hpot is unaffordable', () => {
    const result = fund.pick({
      ...baseGame,
      player: { ...baseGame.player, lives: 1, gold: 30 },
      provisions: [
        { id: 'hpot', name: 'Health Potion', cost: 50 },
        { id: 'p2', name: 'Sword', cost: 80 },
      ],
    })
    expect(result).toBeNull()
  })

  it('should return null when last action was buy', () => {
    const result = fund.pick({
      ...baseGame,
      lastAction: { action: 'buy', provisionId: 'p1', success: true },
      provisions: [{ id: 'p1', name: 'Sword', cost: 10 }],
    })
    expect(result).toBeNull()
  })

  it('should return null when no provisions remain affordable', () => {
    const result = fund.pick({
      ...baseGame,
      player: { ...baseGame.player, gold: 5 },
      provisions: [{ id: 'p1', name: 'Sword', cost: 50 }],
    })
    expect(result).toBeNull()
  })
})

describe('picky', () => {
  it('should buy hpot when lives < 2', () => {
    const result = picky.pick({
      ...baseGame,
      player: { ...baseGame.player, lives: 1, gold: 100 },
      provisions: [
        { id: 'hpot', name: 'Health Potion', cost: 50 },
        { id: 'p2', name: 'Expensive', cost: 300 },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.provision.id).toBe('hpot')
  })

  it('should pick expensive provisions (>= 300g) excluding rf and hpot', () => {
    const result = picky.pick({
      ...baseGame,
      player: { ...baseGame.player, gold: 500 },
      provisions: [
        { id: 'hpot', name: 'Health Potion', cost: 50 },
        { id: 'rf', name: 'Ring of Fire', cost: 400 },
        { id: 'p3', name: 'Diamond Sword', cost: 350 },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.provision.id).toBe('p3')
  })

  it('should return null when no expensive provisions qualify', () => {
    const result = picky.pick({
      ...baseGame,
      provisions: [{ id: 'p1', name: 'Cheap', cost: 10 }],
    })
    expect(result).toBeNull()
  })

  it('should return null when lives < 2 but hpot is unaffordable', () => {
    const result = picky.pick({
      ...baseGame,
      player: { ...baseGame.player, lives: 1, gold: 30 },
      provisions: [
        { id: 'hpot', name: 'Health Potion', cost: 50 },
        { id: 'p3', name: 'Diamond Sword', cost: 350 },
      ],
    })
    expect(result).toBeNull()
  })
})

describe('neverInvestigate', () => {
  it('should always return null', () => {
    expect(neverInvestigate.investigate(baseGame)).toBeNull()
  })
})

describe('evHybrid', () => {
  it('should pick a task when tasks exist', () => {
    const result = evHybrid.pick({
      ...baseGame,
      tasks: [
        {
          id: 't1',
          description: 'Help the village',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 10,
          encrypted: null,
        },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.task.id).toBe('t1')
  })

  it('should return null when no tasks', () => {
    expect(evHybrid.pick(baseGame)).toBeNull()
  })

  it('should fall back to the full task list when reputation is low and all tasks are steal missions', () => {
    const result = evHybrid.pick({
      ...baseGame,
      reputation: { people: 0, state: -9, underworld: 0 },
      tasks: [
        {
          id: 't1',
          description: 'Steal the treasure',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 10,
          encrypted: null,
        },
      ],
    })
    expect(result).not.toBeNull()
    expect(result!.task.id).toBe('t1')
  })
})

describe('evHybrid.breakTie', () => {
  it('should buy hpot when turn > 30 and provision is hpot', () => {
    const result = evHybrid.breakTie(
      { ...baseGame, player: { ...baseGame.player, turn: 35 } },
      {
        id: 't1',
        description: 'Task',
        reward: 50,
        difficulty: 'Sure thing',
        difficultyOrder: 5,
        expiresIn: 10,
        encrypted: null,
        reason: '50g',
      },
      { id: 'hpot', name: 'Health Potion', cost: 50, reason: 'Life' },
    )
    const buyResult = result as { action: 'buy'; provisionId: string }
    expect(buyResult.action).toBe('buy')
    expect(buyResult.provisionId).toBe('hpot')
  })

  it('should solve when task difficultyOrder <= 2', () => {
    const result = evHybrid.breakTie(
      baseGame,
      {
        id: 't1',
        description: 'Task',
        reward: 50,
        difficulty: 'Sure thing',
        difficultyOrder: 1,
        expiresIn: 10,
        encrypted: null,
        reason: 'Easy',
      },
      { id: 'p1', name: 'Sword', cost: 50, reason: 'Cost' },
    )
    const solveResult = result as { action: 'solve'; taskId: string }
    expect(solveResult.action).toBe('solve')
    expect(solveResult.taskId).toBe('t1')
  })

  it('should buy when task is hard (difficultyOrder > 2)', () => {
    const result = evHybrid.breakTie(
      baseGame,
      {
        id: 't1',
        description: 'Task',
        reward: 50,
        difficulty: 'Suicide',
        difficultyOrder: 10,
        expiresIn: 10,
        encrypted: null,
        reason: 'Hard',
      },
      { id: 'p1', name: 'Sword', cost: 50, reason: 'Cost' },
    )
    const buyResult = result as { action: 'buy'; provisionId: string }
    expect(buyResult.action).toBe('buy')
    expect(buyResult.provisionId).toBe('p1')
  })
})

describe('CompositeStrategy', () => {
  it('should investigate when reputation strategy says so', () => {
    const investigate = { name: 'Always', investigate: () => ({ reason: 'Why not' }) }
    const strategy = new CompositeStrategy(highestReward, greedy, investigate)
    const result = strategy.decide(baseGame)
    expect(result.action).toBe('investigate')
    expect(result.reason).toBe('Why not')
  })

  it('should buy when provision is picked but task is not', () => {
    const strategy = new CompositeStrategy(
      { name: 'Never', pick: () => null },
      greedy,
      neverInvestigate,
    )
    const result = strategy.decide({
      ...baseGame,
      provisions: [{ id: 'p1', name: 'Sword', cost: 10 }],
    })
    const buyResult = result as { action: 'buy'; provisionId: string }
    expect(buyResult.action).toBe('buy')
    expect(buyResult.provisionId).toBe('p1')
  })

  it('should solve when task is picked but provision is not', () => {
    const strategy = new CompositeStrategy(
      highestReward,
      { name: 'Never', pick: () => null },
      neverInvestigate,
    )
    const result = strategy.decide({
      ...baseGame,
      tasks: [
        {
          id: 't1',
          description: 'Task',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 10,
          encrypted: null,
        },
      ],
    })
    const solveResult = result as { action: 'solve'; taskId: string }
    expect(solveResult.action).toBe('solve')
    expect(solveResult.taskId).toBe('t1')
  })

  it('should investigate when nothing to do', () => {
    const strategy = new CompositeStrategy(
      { name: 'Never', pick: () => null },
      { name: 'Never', pick: () => null },
      { name: 'Never', investigate: () => null },
    )
    const result = strategy.decide(baseGame)
    expect(result.action).toBe('investigate')
    expect(result.reason).toBe('Nothing to do')
  })

  it('should use tiebreaker when both task and provision are picked', () => {
    const tieBreaker = {
      name: 'Always solve',
      breakTie: () => ({ action: 'solve' as const, taskId: 't1', reason: 'Tie' }),
    }
    const strategy = new CompositeStrategy(highestReward, greedy, neverInvestigate, tieBreaker)
    const result = strategy.decide({
      ...baseGame,
      tasks: [
        {
          id: 't1',
          description: 'Task',
          reward: 50,
          difficulty: 'Sure thing',
          difficultyOrder: 1,
          expiresIn: 10,
          encrypted: null,
        },
      ],
      provisions: [{ id: 'p1', name: 'Sword', cost: 10 }],
    })
    expect(result.action).toBe('solve')
  })

  it('should expose a descriptive name', () => {
    const strategy = new CompositeStrategy(
      { name: 'A', pick: () => null },
      { name: 'B', pick: () => null },
      { name: 'C', investigate: () => null },
    )
    expect(strategy.name).toBe('A + B + C')
  })
})

describe('CompositeStrategy.greedy()', () => {
  it('should create a greedy composite', () => {
    const strategy = CompositeStrategy.greedy()
    expect(strategy.name).toContain('Highest reward')
  })
})
