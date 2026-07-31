import { describe, it, expect } from 'vitest'
import {
  Player,
  Task,
  Provision,
  Reputation,
  GameState,
  Suggestion,
} from '../domain/game.domain.js'

describe('Player schema', () => {
  it('should accept valid player', () => {
    const result = Player.safeParse({
      turn: 1,
      lives: 3,
      gold: 10,
      level: 1,
      score: 0,
    })
    expect(result.success).toBe(true)
  })

  it('should reject when lives is missing', () => {
    const result = Player.safeParse({ turn: 1, gold: 10, level: 1, score: 0 })
    expect(result.success).toBe(false)
  })

  it('should reject when lives is a string', () => {
    const result = Player.safeParse({
      turn: 1,
      lives: 'three',
      gold: 10,
      level: 1,
      score: 0,
    })
    expect(result.success).toBe(false)
  })
})

describe('Task schema', () => {
  it('should accept valid task', () => {
    const result = Task.safeParse({
      id: 't1',
      description: 'Do something',
      reward: 50,
      expiresIn: 10,
      difficulty: 'Sure thing',
      difficultyOrder: 1,
      encrypted: null,
    })
    expect(result.success).toBe(true)
  })

  it('should accept task with encrypted value', () => {
    const result = Task.safeParse({
      id: 't1',
      description: 'Secret',
      reward: 100,
      expiresIn: 5,
      difficulty: 'Sure thing',
      difficultyOrder: 1,
      encrypted: {
        type: 1,
        id: 'encryptedId',
        description: 'Encrypted description',
        difficulty: 'Hard',
      },
    })
    expect(result.success).toBe(true)
  })

  it('should reject when description is not a string', () => {
    const result = Task.safeParse({
      id: 't1',
      description: 123,
      reward: 50,
      expiresIn: 10,
      difficulty: 'Easy',
      encrypted: null,
    })
    expect(result.success).toBe(false)
  })
})

describe('Provision schema', () => {
  it('should accept valid provision', () => {
    const result = Provision.safeParse({
      id: 'p1',
      name: 'Sword',
      cost: 50,
    })
    expect(result.success).toBe(true)
  })

  it('should reject when cost is a string', () => {
    const result = Provision.safeParse({
      id: 'p1',
      name: 'Sword',
      cost: 'fifty',
    })
    expect(result.success).toBe(false)
  })
})

describe('Reputation schema', () => {
  it('should accept valid reputation', () => {
    const result = Reputation.safeParse({
      people: 5,
      state: 3,
      underworld: -2,
    })
    expect(result.success).toBe(true)
  })

  it('should reject when missing underworld', () => {
    const result = Reputation.safeParse({ people: 5, state: 3 })
    expect(result.success).toBe(false)
  })
})

describe('GameState schema', () => {
  const validGame = {
    gameId: 'g1',
    player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
    tasks: [],
    provisions: [],
    reputation: null,
    gameOver: false,
    lastAction: null,
    oracle: null,
    suggestion: null,
  }

  it('should accept valid game state', () => {
    const result = GameState.safeParse(validGame)
    expect(result.success).toBe(true)
  })

  it('should accept game state with reputation', () => {
    const result = GameState.safeParse({
      ...validGame,
      reputation: { people: 5, state: 3, underworld: -2 },
    })
    expect(result.success).toBe(true)
  })

  it('should reject when gameOver is not boolean', () => {
    const result = GameState.safeParse({
      ...validGame,
      gameOver: 'no',
    })
    expect(result.success).toBe(false)
  })

  it('should reject when reputation is not null and not valid', () => {
    const result = GameState.safeParse({
      ...validGame,
      reputation: { people: 'a', state: 3, underworld: -2 },
    })
    expect(result.success).toBe(false)
  })
})

describe('Suggestion schema', () => {
  it('should accept a solve suggestion', () => {
    const result = Suggestion.safeParse({ action: 'solve', taskId: 't1' })
    expect(result.success).toBe(true)
  })

  it('should accept a buy suggestion', () => {
    const result = Suggestion.safeParse({ action: 'buy', provisionId: 'p1' })
    expect(result.success).toBe(true)
  })

  it('should accept an investigate suggestion', () => {
    const result = Suggestion.safeParse({ action: 'investigate' })
    expect(result.success).toBe(true)
  })

  it('should reject an unknown action', () => {
    const result = Suggestion.safeParse({ action: 'unknown' })
    expect(result.success).toBe(false)
  })

  it('should reject a solve suggestion missing taskId', () => {
    const result = Suggestion.safeParse({ action: 'solve' })
    expect(result.success).toBe(false)
  })

  it('should reject a buy suggestion missing provisionId', () => {
    const result = Suggestion.safeParse({ action: 'buy' })
    expect(result.success).toBe(false)
  })
})
