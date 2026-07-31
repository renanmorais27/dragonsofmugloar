import { isApiError } from '@/services/api'
import { API_ERROR_CODES } from '@/constants/game'

export type GameLoadError = 'expired' | 'not_found'

function getApiErrorCode(err: unknown): string | null {
  return isApiError(err) ? err.code : null
}

export function isGameOverError(err: unknown): boolean {
  return getApiErrorCode(err) === API_ERROR_CODES.GAME_OVER
}

export function isExpiredOrNotFoundError(err: unknown): boolean {
  const code = getApiErrorCode(err)
  return code === API_ERROR_CODES.GAME_EXPIRED || code === API_ERROR_CODES.GAME_NOT_FOUND
}

export function resolveGameLoadError(err: unknown): GameLoadError {
  const code = getApiErrorCode(err)
  return code === API_ERROR_CODES.GAME_EXPIRED ? 'expired' : 'not_found'
}
