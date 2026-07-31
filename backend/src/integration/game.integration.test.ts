import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.restoreAllMocks()
})

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

const startGameData = {
  gameId: 'game01',
  lives: 3,
  gold: 10,
  level: 1,
  score: 0,
  highScore: 500,
  turn: 1,
}

const messagesData = [
  {
    adId: 'task01',
    message: 'Help the village',
    reward: 50,
    expiresIn: 10,
    encrypted: null,
    probability: 'Easy',
  },
]

const shopData = [{ id: 'prov01', name: 'Sword', cost: 50 }]

function mockStartGame() {
  mockFetch.mockResolvedValueOnce(jsonResponse(startGameData))
}

function mockMessages() {
  mockFetch.mockResolvedValueOnce(jsonResponse(messagesData))
}

function mockShop() {
  mockFetch.mockResolvedValueOnce(jsonResponse(shopData))
}

function mockStartGameWithDeps() {
  mockStartGame()
  mockMessages()
  mockShop()
}

describe('POST /api/game', () => {
  it('should start a new game and return 201', async () => {
    mockStartGameWithDeps()

    const res = await request(app).post('/api/game').send({ oracle: null })

    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({
      gameId: 'game01',
      player: { turn: 1, lives: 3, gold: 10, level: 1, score: 0 },
      tasks: expect.any(Array),
      provisions: expect.any(Array),
    })
  })

  it('should start a new game with an oracle and return 201', async () => {
    mockStartGameWithDeps()

    const res = await request(app).post('/api/game').send({ oracle: 'greedy' })

    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({
      gameId: 'game01',
      player: expect.any(Object),
      tasks: expect.any(Array),
      provisions: expect.any(Array),
      oracle: 'greedy',
    })
  })

  it('should start with safe oracle', async () => {
    mockStartGameWithDeps()

    const res = await request(app).post('/api/game').send({ oracle: 'safe' })

    expect(res.status).toBe(201)
    expect(res.body.oracle).toBe('safe')
  })

  it('should start with smart oracle', async () => {
    mockStartGameWithDeps()

    const res = await request(app).post('/api/game').send({ oracle: 'smart' })

    expect(res.status).toBe(201)
    expect(res.body.oracle).toBe('smart')
  })
})

describe('GET /api/game/:gameId', () => {
  it('should return game status', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    const res = await request(app).get('/api/game/game01')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      gameId: 'game01',
      player: expect.any(Object),
      gameOver: false,
    })
  })

  it('should return 404 for unknown game', async () => {
    const res = await request(app).get('/api/game/unknown')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_NOT_FOUND')
  })

  it('should return 400 for short gameId', async () => {
    const res = await request(app).get('/api/game/ab')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
    expect(res.body.errors).toBeDefined()
  })
})

describe('GET /api/game/:gameId/tasks', () => {
  it('should return tasks', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    const res = await request(app).get('/api/game/game01/tasks')

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('tasks')
    expect(res.body.tasks).toBeInstanceOf(Array)
  })

  it('should return 404 for unknown game', async () => {
    const res = await request(app).get('/api/game/unknown/tasks')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_NOT_FOUND')
  })

  it('should return 400 for short gameId', async () => {
    const res = await request(app).get('/api/game/ab/tasks')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })
})

describe('POST /api/game/:gameId/tasks/:taskId/solve', () => {
  it('should solve a task with oracle and return suggestion', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: 'greedy' })

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        success: true,
        lives: 3,
        gold: 20,
        score: 100,
        highScore: 500,
        turn: 1,
        message: 'Well done!',
      }),
    )
    mockMessages()

    const res = await request(app).post('/api/game/game01/tasks/task01/solve')

    expect(res.status).toBe(200)
    expect(res.body.oracle).toBe('greedy')
    expect(res.body.suggestion).not.toBeNull()
  })

  it('should preserve oracle after investigate', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: 'smart' })

    mockFetch.mockResolvedValueOnce(jsonResponse({ people: 5, state: 3, underworld: -2 }))
    mockMessages()

    const res = await request(app).post('/api/game/game01/reputation')

    expect(res.status).toBe(200)
    expect(res.body.oracle).toBe('smart')
    expect(res.body.suggestion).not.toBeNull()
  })

  it('should preserve oracle after buy', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: 'safe' })

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        shoppingSuccess: true,
        gold: 5,
        lives: 3,
        level: 1,
        turn: 1,
      }),
    )
    mockMessages()

    const res = await request(app).post('/api/game/game01/provisions/prov01/buy')

    expect(res.status).toBe(200)
    expect(res.body.oracle).toBe('safe')
    expect(res.body.suggestion).not.toBeNull()
  })

  it('should persist oracle through game lifecycle', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: 'greedy' })

    const getRes1 = await request(app).get('/api/game/game01')
    expect(getRes1.body.oracle).toBe('greedy')

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        success: true,
        lives: 3,
        gold: 20,
        score: 100,
        highScore: 500,
        turn: 1,
        message: 'Well done!',
      }),
    )
    mockMessages()
    await request(app).post('/api/game/game01/tasks/task01/solve')

    const getRes2 = await request(app).get('/api/game/game01')
    expect(getRes2.body.oracle).toBe('greedy')
  })

  it('should solve a task', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        success: true,
        lives: 3,
        gold: 20,
        score: 100,
        highScore: 500,
        turn: 1,
        message: 'Well done!',
      }),
    )
    mockMessages()

    const res = await request(app).post('/api/game/game01/tasks/task01/solve')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      success: true,
      message: 'Well done!',
      player: expect.any(Object),
      tasks: expect.any(Array),
      oracle: null,
      suggestion: null,
    })
  })

  it('should return 404 for unknown game', async () => {
    const res = await request(app).post('/api/game/unknown/tasks/task01/solve')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_NOT_FOUND')
  })

  it('should return 400 for short gameId', async () => {
    const res = await request(app).post('/api/game/ab/tasks/task01/solve')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })

  it('should return 400 for short taskId', async () => {
    const res = await request(app).post('/api/game/game01/tasks/ab/solve')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })

  it('should return 404 with GAME_OVER when game is over', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        success: false,
        lives: 0,
        gold: 0,
        score: 0,
        highScore: 500,
        turn: 1,
        message: 'You died!',
      }),
    )

    await request(app).post('/api/game/game01/tasks/task01/solve')

    const res = await request(app).post('/api/game/game01/tasks/task01/solve')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_OVER')
  })
})

describe('GET /api/game/:gameId/provisions', () => {
  it('should return provisions', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    const res = await request(app).get('/api/game/game01/provisions')

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('provisions')
    expect(res.body.provisions).toBeInstanceOf(Array)
  })

  it('should return 404 for unknown game', async () => {
    const res = await request(app).get('/api/game/unknown/provisions')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_NOT_FOUND')
  })

  it('should return 400 for short gameId', async () => {
    const res = await request(app).get('/api/game/ab/provisions')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })
})

describe('POST /api/game/:gameId/provisions/:provisionId/buy', () => {
  it('should buy a provision', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        shoppingSuccess: true,
        gold: 5,
        lives: 3,
        level: 1,
        turn: 1,
      }),
    )
    mockMessages()

    const res = await request(app).post('/api/game/game01/provisions/prov01/buy')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      success: true,
      player: expect.any(Object),
      tasks: expect.any(Array),
      oracle: null,
      suggestion: null,
    })
  })

  it('should return 404 for unknown game', async () => {
    const res = await request(app).post('/api/game/unknown/provisions/prov01/buy')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_NOT_FOUND')
  })

  it('should return 400 for short gameId', async () => {
    const res = await request(app).post('/api/game/ab/provisions/prov01/buy')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })

  it('should return 400 for short provisionId', async () => {
    const res = await request(app).post('/api/game/game01/provisions/a/buy')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })
})

describe('POST /api/game/:gameId/reputation', () => {
  it('should return reputation', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockResolvedValueOnce(jsonResponse({ people: 5, state: 3, underworld: -2 }))
    mockMessages()

    const res = await request(app).post('/api/game/game01/reputation')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      reputation: { people: 5, state: 3, underworld: -2 },
      player: expect.any(Object),
      tasks: expect.any(Array),
      oracle: null,
      suggestion: null,
    })
  })

  it('should return 404 for unknown game', async () => {
    const res = await request(app).post('/api/game/unknown/reputation')
    expect(res.status).toBe(404)
    expect(res.body.code).toBe('GAME_NOT_FOUND')
  })

  it('should return 400 for short gameId', async () => {
    const res = await request(app).post('/api/game/ab/reputation')
    expect(res.status).toBe(400)
    expect(res.body.code).toBe('VALIDATION_FAILED')
  })
})

describe('Error handler', () => {
  it('should return 502 when the external API request fails', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockRejectedValueOnce(new Error('DB down'))

    const res = await request(app).post('/api/game/game01/reputation')
    expect(res.status).toBe(502)
    expect(res.body).toMatchObject({
      status: 502,
      title: 'External Service Error',
      code: 'EXTERNAL_SERVICE_ERROR',
    })
  })

  it('should return 502 for external service errors', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockResolvedValueOnce(
      new Response(null, { status: 503, statusText: 'Service Unavailable' }),
    )

    const res = await request(app).post('/api/game/game01/reputation')
    expect(res.status).toBe(502)
    expect(res.body).toMatchObject({
      status: 502,
      title: 'External Service Error',
      code: 'EXTERNAL_SERVICE_ERROR',
    })
  })

  it('should return 504 when the external API times out', async () => {
    mockStartGameWithDeps()
    await request(app).post('/api/game').send({ oracle: null })

    mockFetch.mockRejectedValueOnce(
      new DOMException('The operation was aborted due to timeout', 'TimeoutError'),
    )

    const res = await request(app).post('/api/game/game01/reputation')
    expect(res.status).toBe(504)
    expect(res.body).toMatchObject({
      status: 504,
      title: 'Gateway Timeout',
      code: 'EXTERNAL_TIMEOUT',
    })
  })

  it('should return 400 for a malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/game')
      .set('Content-Type', 'application/json')
      .send('{"oracle":')

    expect(res.status).toBe(400)
    expect(res.body).toMatchObject({
      status: 400,
      title: 'Invalid JSON',
      code: 'INVALID_JSON',
    })
  })

  it('should return a problem+json 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope')

    expect(res.status).toBe(404)
    expect(res.body).toMatchObject({
      status: 404,
      title: 'Not Found',
      code: 'ROUTE_NOT_FOUND',
    })
  })
})

describe('GET /api/docs', () => {
  it('should serve Scalar UI', async () => {
    const res = await request(app).get('/api/docs')
    expect(res.status).toBe(200)
    expect(res.text).toContain('scalar')
  })

  it('should serve OpenAPI JSON at /api/docs.json', async () => {
    const res = await request(app).get('/api/docs.json')
    expect(res.status).toBe(200)
    expect(res.body.openapi).toBe('3.1.0')
    expect(Object.keys(res.body.paths)).toHaveLength(7)
  })
})
