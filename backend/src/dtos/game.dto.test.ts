import { describe, it, expect } from 'vitest'
import { schemas } from '../dtos/game.dto.js'

describe('GameIdParams schema', () => {
  it('should accept a valid gameId', () => {
    const result = schemas.params.gameId.safeParse({ gameId: 'abc123' })
    expect(result.success).toBe(true)
  })

  it('should reject an empty gameId', () => {
    const result = schemas.params.gameId.safeParse({ gameId: '' })
    expect(result.success).toBe(false)
  })

  it('should reject a gameId shorter than 6 characters', () => {
    const result = schemas.params.gameId.safeParse({ gameId: 'abcde' })
    expect(result.success).toBe(false)
  })

  it('should reject missing gameId', () => {
    const result = schemas.params.gameId.safeParse({})
    expect(result.success).toBe(false)
  })
})

describe('SolveTaskParams schema', () => {
  it('should accept valid params', () => {
    const result = schemas.params.solveTask.safeParse({
      gameId: 'game01',
      taskId: 'task01',
    })
    expect(result.success).toBe(true)
  })

  it('should reject empty taskId', () => {
    const result = schemas.params.solveTask.safeParse({
      gameId: 'game01',
      taskId: '',
    })
    expect(result.success).toBe(false)
  })

  it('should reject a taskId shorter than 6 characters', () => {
    const result = schemas.params.solveTask.safeParse({
      gameId: 'game01',
      taskId: 'abcde',
    })
    expect(result.success).toBe(false)
  })
})

describe('BuyProvisionParams schema', () => {
  it('should accept valid params', () => {
    const result = schemas.params.buyProvision.safeParse({
      gameId: 'game01',
      provisionId: 'prov01',
    })
    expect(result.success).toBe(true)
  })

  it('should reject empty provisionId', () => {
    const result = schemas.params.buyProvision.safeParse({
      gameId: 'game01',
      provisionId: '',
    })
    expect(result.success).toBe(false)
  })

  it('should reject a provisionId shorter than 2 characters', () => {
    const result = schemas.params.buyProvision.safeParse({
      gameId: 'game01',
      provisionId: 'p',
    })
    expect(result.success).toBe(false)
  })
})

describe('GameStartBody schema', () => {
  it('should accept greedy oracle', () => {
    const result = schemas.body.gameStart.safeParse({ oracle: 'greedy' })
    expect(result.success).toBe(true)
  })

  it('should accept safe oracle', () => {
    const result = schemas.body.gameStart.safeParse({ oracle: 'safe' })
    expect(result.success).toBe(true)
  })

  it('should accept smart oracle', () => {
    const result = schemas.body.gameStart.safeParse({ oracle: 'smart' })
    expect(result.success).toBe(true)
  })

  it('should accept null oracle', () => {
    const result = schemas.body.gameStart.safeParse({ oracle: null })
    expect(result.success).toBe(true)
  })

  it('should reject invalid oracle value', () => {
    const result = schemas.body.gameStart.safeParse({ oracle: 'invalid' })
    expect(result.success).toBe(false)
  })
})

describe('GameStartResponse schema', () => {
  it('should accept valid start response', () => {
    const result = schemas.response.gameStart.safeParse({
      gameId: 'g1',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      provisions: [],
      oracle: null,
      suggestion: null,
    })
    expect(result.success).toBe(true)
  })

  it('should accept start response with non-null oracle', () => {
    const result = schemas.response.gameStart.safeParse({
      gameId: 'g1',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      provisions: [],
      oracle: 'greedy',
      suggestion: null,
    })
    expect(result.success).toBe(true)
  })

  it('should reject when missing player', () => {
    const result = schemas.response.gameStart.safeParse({
      gameId: 'g1',
      tasks: [],
      provisions: [],
    })
    expect(result.success).toBe(false)
  })
})

describe('GameStatusResponse schema', () => {
  it('should accept valid status', () => {
    const result = schemas.response.gameStatus.safeParse({
      gameId: 'g1',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      provisions: [],
      reputation: { people: 5, state: 3, underworld: -2 },
      gameOver: false,
      oracle: null,
      suggestion: null,
    })
    expect(result.success).toBe(true)
  })

  it('should reject when gameOver is not a boolean', () => {
    const result = schemas.response.gameStatus.safeParse({
      gameId: 'g1',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      provisions: [],
      reputation: { people: 5, state: 3, underworld: -2 },
      gameOver: 'no',
      oracle: null,
      suggestion: null,
    })
    expect(result.success).toBe(false)
  })
})

describe('SolveTaskResponse schema', () => {
  it('should accept valid solve response', () => {
    const result = schemas.response.solveTask.safeParse({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      oracle: null,
      suggestion: null,
    })
    expect(result.success).toBe(true)
  })

  it('should accept solve response with suggestion', () => {
    const result = schemas.response.solveTask.safeParse({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      oracle: null,
      suggestion: { action: 'solve', taskId: 't1' },
    })
    expect(result.success).toBe(true)
  })

  it('should accept solve response with oracle and suggestion', () => {
    const result = schemas.response.solveTask.safeParse({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      oracle: 'safe',
      suggestion: { action: 'buy', provisionId: 'p1' },
    })
    expect(result.success).toBe(true)
  })

  it('should reject when tasks is not an array', () => {
    const result = schemas.response.solveTask.safeParse({
      success: true,
      message: 'Done',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: 'invalid',
    })
    expect(result.success).toBe(false)
  })
})

describe('BuyProvisionResponse schema', () => {
  it('should accept valid buy response', () => {
    const result = schemas.response.buyProvision.safeParse({
      success: true,
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      oracle: null,
      suggestion: null,
    })
    expect(result.success).toBe(true)
  })

  it('should reject when success is missing', () => {
    const result = schemas.response.buyProvision.safeParse({
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
    })
    expect(result.success).toBe(false)
  })
})

describe('ReputationResponse schema', () => {
  it('should accept valid reputation response', () => {
    const result = schemas.response.reputation.safeParse({
      reputation: { people: 5, state: 3, underworld: -2 },
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      oracle: null,
      suggestion: null,
    })
    expect(result.success).toBe(true)
  })

  it('should accept reputation response with oracle', () => {
    const result = schemas.response.reputation.safeParse({
      reputation: { people: 5, state: 3, underworld: -2 },
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
      oracle: 'smart',
      suggestion: { action: 'investigate' },
    })
    expect(result.success).toBe(true)
  })

  it('should reject when reputation has wrong type', () => {
    const result = schemas.response.reputation.safeParse({
      reputation: 'invalid',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: [],
    })
    expect(result.success).toBe(false)
  })
})
