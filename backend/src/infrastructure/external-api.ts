import type { Player, Task, Provision, Reputation } from '../domain/game.domain.js'
import { ExternalGameNotFoundError, ExternalServiceError, ExternalTimeoutError } from './errors.js'
import { createChildLogger } from '../utils/logger.ts'
import { env } from '../utils/env.ts'

const BASE_URL = 'https://dragonsofmugloar.com/api/v2'

const log = createChildLogger({ layer: 'external-api' })

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const method = options.method
  const start = performance.now()

  log.info({ method, path }, 'Outgoing request to external API')

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      signal: AbortSignal.timeout(env.REQUEST_TIMEOUT),
    })
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new ExternalTimeoutError(`External API timed out for ${method} ${path}`)
    }
    throw new ExternalServiceError(`External API request failed for ${method} ${path}`)
  }
  const durationMs = Math.round(performance.now() - start)

  if (!res.ok) {
    const raw = await res.clone().text()
    let body: unknown
    try {
      body = JSON.parse(raw)
    } catch {
      body = raw || undefined
    }
    log.error({ method, path, status: res.status, durationMs, body }, 'External API error')
    if (res.status === 404) {
      throw new ExternalGameNotFoundError(
        `External API returned 404 Not Found for ${method} ${path}`,
      )
    }
    throw new ExternalServiceError(`External API returned ${res.status} for ${method} ${path}`)
  }

  log.info({ method, path, status: res.status, durationMs }, 'External API response')

  const raw = await res.clone().text()
  try {
    log.debug({ method, path, body: JSON.parse(raw) }, 'External API response body')
  } catch {
    log.debug({ method, path, body: raw || undefined }, 'External API response body')
  }

  return res.json() as Promise<T>
}

function decodeRot13(str: string): string {
  return str
    .split('')
    .map((c) => {
      const code = c.charCodeAt(0)
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + 13) % 26) + 65)
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + 13) % 26) + 97)
      }
      return c
    })
    .join('')
}

function mapTask(msg: {
  adId: string
  message: string
  reward: number
  expiresIn: number
  encrypted: number | null
  probability: string
}): Task {
  let id = msg.adId
  let description = msg.message
  let difficulty = msg.probability
  if (msg.encrypted === 1) {
    id = atob(id)
    description = atob(description)
    difficulty = atob(difficulty)
  } else if (msg.encrypted === 2) {
    id = decodeRot13(id)
    description = decodeRot13(description)
    difficulty = decodeRot13(difficulty)
  }
  const probabilityOrder = [
    'sure thing',
    'piece of cake',
    'walk in the park',
    'quite likely',
    'hmmm....',
    'gamble',
    'risky',
    'playing with fire',
    'rather detrimental',
    'suicide mission',
    'impossible',
  ]
  const difficultyOrder = probabilityOrder.indexOf(difficulty.toLowerCase()) + 1
  return {
    id,
    description,
    reward: msg.reward,
    expiresIn: msg.expiresIn,
    difficulty,
    difficultyOrder,
    encrypted: msg.encrypted
      ? {
          type: msg.encrypted,
          id: msg.adId,
          description: msg.message,
          difficulty: msg.probability,
        }
      : null,
  }
}

function mapPlayer(data: {
  lives: number
  gold: number
  level?: number
  score: number
  turn: number
}): Player {
  return {
    turn: data.turn,
    lives: data.lives,
    gold: data.gold,
    level: data.level ?? 0,
    score: data.score,
  }
}

export async function startGame(): Promise<{
  gameId: string
  player: Player
}> {
  const data = await request<{
    gameId: string
    lives: number
    gold: number
    level: number
    score: number
    highScore: number
    turn: number
  }>('/game/start', { method: 'POST' })
  return {
    gameId: data.gameId,
    player: mapPlayer(data),
  }
}

export async function getMessages(gameId: string): Promise<Task[]> {
  const data = await request<
    {
      adId: string
      message: string
      reward: number
      expiresIn: number
      encrypted: number | null
      probability: string
    }[]
  >(`/${gameId}/messages`, { method: 'GET' })
  return data.map(mapTask)
}

export async function solveTask(
  gameId: string,
  adId: string,
): Promise<{ success: boolean; message: string; player: Player }> {
  const data = await request<{
    success: boolean
    lives: number
    gold: number
    score: number
    highScore: number
    turn: number
    message: string
  }>(`/${gameId}/solve/${adId}`, { method: 'POST' })
  return {
    success: data.success,
    message: data.message,
    player: mapPlayer(data),
  }
}

export async function getShop(gameId: string): Promise<Provision[]> {
  const data = await request<{ id: string; name: string; cost: number }[]>(`/${gameId}/shop`, {
    method: 'GET',
  })
  return data.map((item) => ({
    id: item.id,
    name: item.name,
    cost: item.cost,
  }))
}

export async function buyItem(
  gameId: string,
  itemId: string,
): Promise<{ success: boolean; player: Player }> {
  const data = await request<{
    shoppingSuccess: boolean
    gold: number
    lives: number
    level: number
    turn: number
  }>(`/${gameId}/shop/buy/${itemId}`, { method: 'POST' })
  return {
    success: data.shoppingSuccess,
    player: mapPlayer({
      lives: data.lives,
      gold: data.gold,
      level: data.level,
      score: 0,
      turn: data.turn,
    }),
  }
}

export async function investigate(gameId: string): Promise<Reputation> {
  const data = await request<{
    people: number
    state: number
    underworld: number
  }>(`/${gameId}/investigate/reputation`, { method: 'POST' })
  return {
    people: data.people,
    state: data.state,
    underworld: data.underworld,
  }
}
