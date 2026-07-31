import type { Page } from '@playwright/test'
import type {
  BuyProvisionResponse,
  GameStartResponse,
  GameStatusResponse,
  InvestigateResponse,
  SolveTaskResponse,
} from '../src/types/game'

export const mockPlayer = { turn: 1, lives: 3, gold: 100, level: 1, score: 0 }

export const mockTask = {
  id: 't1',
  description: 'Slay a mighty beast',
  reward: 50,
  expiresIn: 2,
  difficulty: 'Easy',
  difficultyOrder: 1,
  encrypted: null,
}

export const mockProvision = { id: 'hpot', name: 'Healing Potion', cost: 20 }

export const startResponse: GameStartResponse = {
  gameId: 'mock-game-1',
  player: mockPlayer,
  tasks: [mockTask],
  provisions: [mockProvision],
  oracle: null,
  suggestion: null,
}

export const statusResponse: GameStatusResponse = {
  gameId: 'mock-game-1',
  player: mockPlayer,
  tasks: [mockTask],
  provisions: [mockProvision],
  reputation: null,
  gameOver: false,
  oracle: null,
  suggestion: null,
}

export const investigateResponse: InvestigateResponse = {
  reputation: { people: 4.2, state: 2.5, underworld: 1.1 },
  player: { ...mockPlayer, turn: 2 },
  tasks: [mockTask],
  suggestion: null,
}

export const solveResponse: SolveTaskResponse = {
  success: true,
  message: 'You slay the beast!',
  player: { ...mockPlayer, turn: 2, gold: 150, score: 50 },
  tasks: [],
  suggestion: null,
}

export const buyResponse: BuyProvisionResponse = {
  success: true,
  player: { ...mockPlayer, turn: 2, gold: 80, lives: 4 },
  tasks: [mockTask],
  suggestion: null,
}

export interface MockedResponse {
  status: number
  body: unknown
}

export function gameError(status: number, code: string): MockedResponse {
  return { status, body: { status, title: code, detail: code, code } }
}

export interface GameMockOptions {
  start?: GameStartResponse | MockedResponse
  status?: GameStatusResponse | MockedResponse
  investigate?: InvestigateResponse | MockedResponse
  solve?: SolveTaskResponse | MockedResponse
  buy?: BuyProvisionResponse | MockedResponse
}

export interface GameMockHandle {
  startBodies: Array<{ oracle: string | null }>
}

function resolve(value: unknown, fallback: unknown): MockedResponse {
  const candidate = value !== undefined ? value : fallback
  if (candidate !== null && typeof candidate === 'object' && 'body' in candidate) {
    return candidate as MockedResponse
  }
  return { status: 200, body: candidate }
}

export async function mockGameApi(page: Page, options: GameMockOptions = {}): Promise<GameMockHandle> {
  const startBodies: Array<{ oracle: string | null }> = []

  await page.route('**/api/game**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const path = url.pathname

    let response: MockedResponse
    if (method === 'POST' && path === '/api/game') {
      startBodies.push((await request.postDataJSON()) as { oracle: string | null })
      response = resolve(options.start, startResponse)
    } else if (path.endsWith('/reputation')) {
      response = resolve(options.investigate, investigateResponse)
    } else if (/\/tasks\/[^/]+\/solve$/.test(path)) {
      response = resolve(options.solve, solveResponse)
    } else if (/\/provisions\/[^/]+\/buy$/.test(path)) {
      response = resolve(options.buy, buyResponse)
    } else {
      response = resolve(options.status, statusResponse)
    }

    await route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    })
  })

  return { startBodies }
}
