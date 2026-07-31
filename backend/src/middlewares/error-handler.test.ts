import { describe, it, expect, vi, afterEach } from 'vitest'
import { z } from 'zod'
import { errorHandler } from './error-handler.js'
import { ValidationError } from './validate.js'
import { GameNotFoundError, GameIsOverError } from '../domain/game.domain.js'
import {
  ExternalGameNotFoundError,
  ExternalServiceError,
  ExternalTimeoutError,
} from '../infrastructure/errors.js'
import type { Request, Response, NextFunction } from 'express'

const mockLogger = vi.hoisted(() => ({
  warn: vi.fn(),
  info: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
}))

vi.mock('../utils/logger.js', () => ({
  createChildLogger: vi.fn().mockReturnValue(mockLogger),
}))

function mockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  }
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>
    json: ReturnType<typeof vi.fn>
  }
}

const req = {} as Request
const next = vi.fn() as NextFunction

describe('errorHandler', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('should return 400 for ValidationError', () => {
    const schema = z.object({ gameId: z.string().min(6) })
    const result = schema.safeParse({ gameId: 'ab' })
    const err = new ValidationError((result as { error: z.ZodError }).error)
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.warn).toHaveBeenCalledWith(
      { err, code: 'VALIDATION_FAILED' },
      'Validation failed',
    )
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      status: 400,
      title: 'Validation Failed',
      detail: err.message,
      code: 'VALIDATION_FAILED',
      errors: expect.any(Array),
    })
  })

  it('should return 404 for GameNotFoundError', () => {
    const err = new GameNotFoundError('g1')
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.info).toHaveBeenCalledWith({ err, code: 'GAME_NOT_FOUND' }, 'Not found')
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      status: 404,
      title: 'Not Found',
      detail: "No game exists with ID 'g1'",
      code: 'GAME_NOT_FOUND',
    })
  })

  it('should return 404 for GameIsOverError', () => {
    const err = new GameIsOverError('g1')
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.info).toHaveBeenCalledWith({ err, code: 'GAME_OVER' }, 'Not found')
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      status: 404,
      title: 'Not Found',
      detail: "Game 'g1' is over",
      code: 'GAME_OVER',
    })
  })

  it('should return 404 for ExternalGameNotFoundError', () => {
    const err = new ExternalGameNotFoundError('External API returned 404')
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.info).toHaveBeenCalledWith(
      { err, code: 'EXTERNAL_GAME_NOT_FOUND' },
      'External game not found',
    )
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      status: 404,
      title: 'Not Found',
      detail: 'Game has expired or does not exist',
      code: 'GAME_EXPIRED',
    })
  })

  it('should return 502 for ExternalServiceError', () => {
    const err = new ExternalServiceError('External API returned 503')
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.error).toHaveBeenCalledWith(
      { err, code: 'EXTERNAL_SERVICE_ERROR' },
      'External service error',
    )
    expect(res.status).toHaveBeenCalledWith(502)
    expect(res.json).toHaveBeenCalledWith({
      status: 502,
      title: 'External Service Error',
      detail: 'External API returned 503',
      code: 'EXTERNAL_SERVICE_ERROR',
    })
  })

  it('should return 400 for malformed JSON body', () => {
    const err = Object.assign(new SyntaxError('Unexpected token }'), {
      status: 400,
      type: 'entity.parse.failed',
    })
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      status: 400,
      title: 'Invalid JSON',
      detail: 'Malformed JSON in request body',
      code: 'INVALID_JSON',
    })
  })

  it('should return 413 when the request body is too large', () => {
    const err = Object.assign(new Error('request entity too large'), {
      status: 413,
      type: 'entity.too.large',
    })
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(res.status).toHaveBeenCalledWith(413)
    expect(res.json).toHaveBeenCalledWith({
      status: 413,
      title: 'Payload Too Large',
      detail: 'Request body exceeds the allowed size',
      code: 'PAYLOAD_TOO_LARGE',
    })
  })

  it('should return 504 for ExternalTimeoutError', () => {
    const err = new ExternalTimeoutError('External API timed out for POST /game/start')
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.error).toHaveBeenCalledWith(
      { err, code: 'EXTERNAL_TIMEOUT' },
      'External service timed out',
    )
    expect(res.status).toHaveBeenCalledWith(504)
    expect(res.json).toHaveBeenCalledWith({
      status: 504,
      title: 'Gateway Timeout',
      detail: 'External API timed out for POST /game/start',
      code: 'EXTERNAL_TIMEOUT',
    })
  })

  it('should return 500 for generic Error', () => {
    const err = new Error('something broke')
    const res = mockRes()

    errorHandler(err, req, res, next)

    expect(mockLogger.error).toHaveBeenCalledWith({ err }, 'Unhandled error')
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      status: 500,
      title: 'Internal Server Error',
      detail: 'An unexpected error occurred',
      code: 'INTERNAL_ERROR',
    })
  })

  it('should return 500 for non-Error throw', () => {
    const res = mockRes()

    errorHandler('string error' as unknown as Error, req, res, next)

    expect(mockLogger.error).toHaveBeenCalledWith({ err: 'string error' }, 'Unhandled error')
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      status: 500,
      title: 'Internal Server Error',
      detail: 'An unexpected error occurred',
      code: 'INTERNAL_ERROR',
    })
  })
})
