import { describe, it, expect } from 'vitest'
import {
  isGameOverError,
  isExpiredOrNotFoundError,
  resolveGameLoadError,
} from '@/services/gameErrors'
import { NetworkError } from '@/services/api'

const expiredError = { status: 404, title: 'Expired', detail: 'Game expired', code: 'GAME_EXPIRED' }
const notFoundError = {
  status: 404,
  title: 'Not Found',
  detail: 'Game not found',
  code: 'GAME_NOT_FOUND',
}
const gameOverError = { status: 200, title: 'Over', detail: 'Game over', code: 'GAME_OVER' }
const unknownError = { status: 500, title: 'Oops', detail: 'Boom', code: 'UNKNOWN_ERROR' }

describe('isGameOverError', () => {
  it('returns true for a game over error', () => {
    expect(isGameOverError(gameOverError)).toBe(true)
  })

  it('returns false for other errors', () => {
    expect(isGameOverError(expiredError)).toBe(false)
    expect(isGameOverError(unknownError)).toBe(false)
    expect(isGameOverError(NetworkError)).toBe(false)
    expect(isGameOverError(new Error('boom'))).toBe(false)
  })
})

describe('isExpiredOrNotFoundError', () => {
  it('returns true for expired or not found errors', () => {
    expect(isExpiredOrNotFoundError(expiredError)).toBe(true)
    expect(isExpiredOrNotFoundError(notFoundError)).toBe(true)
  })

  it('returns false for other errors', () => {
    expect(isExpiredOrNotFoundError(gameOverError)).toBe(false)
    expect(isExpiredOrNotFoundError(unknownError)).toBe(false)
    expect(isExpiredOrNotFoundError(null)).toBe(false)
  })
})

describe('resolveGameLoadError', () => {
  it('resolves expired errors to "expired"', () => {
    expect(resolveGameLoadError(expiredError)).toBe('expired')
  })

  it('resolves not found errors to "not_found"', () => {
    expect(resolveGameLoadError(notFoundError)).toBe('not_found')
  })

  it('defaults unknown codes to "not_found"', () => {
    expect(resolveGameLoadError(unknownError)).toBe('not_found')
  })
})
