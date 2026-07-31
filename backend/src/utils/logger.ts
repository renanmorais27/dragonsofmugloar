import pino from 'pino'
import { env } from './env.ts'

const transport =
  env.NODE_ENV !== 'production'
    ? { target: 'pino-http-print', options: { all: true, colorize: true, translateTime: true } }
    : undefined

export const logger = pino({ level: env.LOG_LEVEL, transport })

export function createChildLogger(bindings: Record<string, unknown>) {
  return logger.child(bindings)
}
