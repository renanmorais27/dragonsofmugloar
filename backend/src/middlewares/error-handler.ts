import type { Request, Response, NextFunction } from 'express'
import { ValidationError } from './validate.js'
import { GameNotFoundError, GameIsOverError } from '../domain/game.domain.js'
import {
  ExternalGameNotFoundError,
  ExternalServiceError,
  ExternalTimeoutError,
} from '../infrastructure/errors.js'
import { createChildLogger } from '../utils/logger.ts'

const log = createChildLogger({ layer: 'error-handler' })

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  const bodyParserError = err as Error & { status?: number; type?: string }

  if (bodyParserError.type === 'entity.parse.failed') {
    log.warn({ err }, 'Malformed JSON body')
    res.status(400).json({
      status: 400,
      title: 'Invalid JSON',
      detail: 'Malformed JSON in request body',
      code: 'INVALID_JSON',
    })
    return
  }

  if (bodyParserError.type === 'entity.too.large') {
    log.warn({ err }, 'Request body too large')
    res.status(413).json({
      status: 413,
      title: 'Payload Too Large',
      detail: 'Request body exceeds the allowed size',
      code: 'PAYLOAD_TOO_LARGE',
    })
    return
  }

  if (err instanceof ValidationError) {
    log.warn({ err, code: err.code }, 'Validation failed')
    res.status(400).json({
      status: 400,
      title: 'Validation Failed',
      detail: err.message,
      code: err.code,
      errors: err.errors,
    })
    return
  }

  if (err instanceof GameNotFoundError || err instanceof GameIsOverError) {
    log.info({ err, code: err.code }, 'Not found')
    res.status(404).json({
      status: 404,
      title: 'Not Found',
      detail: err.message,
      code: err.code,
    })
    return
  }

  if (err instanceof ExternalGameNotFoundError) {
    log.info({ err, code: err.code }, 'External game not found')
    res.status(404).json({
      status: 404,
      title: 'Not Found',
      detail: 'Game has expired or does not exist',
      code: 'GAME_EXPIRED',
    })
    return
  }

  if (err instanceof ExternalServiceError) {
    log.error({ err, code: err.code }, 'External service error')
    res.status(502).json({
      status: 502,
      title: 'External Service Error',
      detail: err.message,
      code: err.code,
    })
    return
  }

  if (err instanceof ExternalTimeoutError) {
    log.error({ err, code: err.code }, 'External service timed out')
    res.status(504).json({
      status: 504,
      title: 'Gateway Timeout',
      detail: err.message,
      code: err.code,
    })
    return
  }

  log.error({ err }, 'Unhandled error')
  res.status(500).json({
    status: 500,
    title: 'Internal Server Error',
    detail: 'An unexpected error occurred',
    code: 'INTERNAL_ERROR',
  })
}
