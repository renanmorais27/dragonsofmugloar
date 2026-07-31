import { AppError } from '../utils/errors.ts'

export class ExternalServiceError extends AppError {
  constructor(detail: string) {
    super({ code: 'EXTERNAL_SERVICE_ERROR', message: detail })
  }
}
export class ExternalTimeoutError extends AppError {
  constructor(detail: string) {
    super({ code: 'EXTERNAL_TIMEOUT', message: detail })
  }
}
export class ExternalGameNotFoundError extends AppError {
  constructor(detail: string) {
    super({ code: 'EXTERNAL_GAME_NOT_FOUND', message: detail })
  }
}
