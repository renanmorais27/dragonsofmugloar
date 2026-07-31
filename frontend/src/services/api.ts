import type {
  GameStartResponse,
  GameStatusResponse,
  InvestigateResponse,
  SolveTaskResponse,
  BuyProvisionResponse,
} from '@/types/game'

const BASE_URL = '/api/game'

const REQUEST_TIMEOUT_MS = 15_000

export interface ApiError {
  status: number
  title: string
  detail: string
  code: string
}

export const NetworkError = Object.freeze({
  status: 0,
  title: 'Network Error',
  detail: 'Unable to reach the server. Check your connection.',
  code: 'NETWORK_ERROR',
} satisfies ApiError)

export const TimeoutError = Object.freeze({
  status: 0,
  title: 'Request Timed Out',
  detail: 'The request took too long and was aborted.',
  code: 'REQUEST_TIMEOUT',
} satisfies ApiError)

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  let res: Response
  try {
    res = await fetch(url, { ...options, signal: controller.signal })
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') throw TimeoutError
    if (
      typeof err === 'object' &&
      err !== null &&
      (err as { name?: string }).name === 'AbortError'
    ) {
      throw TimeoutError
    }
    throw NetworkError
  } finally {
    clearTimeout(timeoutId)
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw {
      status: res.status,
      title: body?.title ?? res.statusText,
      detail: body?.detail ?? res.statusText,
      code: body?.code ?? 'UNKNOWN_ERROR',
    } satisfies ApiError
  }

  return res.json()
}

export async function startGame(oracle?: string): Promise<GameStartResponse> {
  return request<GameStartResponse>(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ oracle: oracle ?? null }),
  })
}

export async function getGameStatus(gameId: string): Promise<GameStatusResponse> {
  return request<GameStatusResponse>(`${BASE_URL}/${gameId}`)
}

export async function investigate(gameId: string): Promise<InvestigateResponse> {
  return request<InvestigateResponse>(`${BASE_URL}/${gameId}/reputation`, {
    method: 'POST',
  })
}

export async function solveTask(gameId: string, taskId: string): Promise<SolveTaskResponse> {
  return request<SolveTaskResponse>(`${BASE_URL}/${gameId}/tasks/${taskId}/solve`, {
    method: 'POST',
  })
}

export async function buyProvision(
  gameId: string,
  provisionId: string,
): Promise<BuyProvisionResponse> {
  return request<BuyProvisionResponse>(`${BASE_URL}/${gameId}/provisions/${provisionId}/buy`, {
    method: 'POST',
  })
}

export function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === 'object' && err !== null && 'status' in err && 'code' in err && 'detail' in err
  )
}
