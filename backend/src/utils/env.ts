const missing: string[] = []

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  missing.push('DATABASE_URL')
}

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
}

export const env = {
  DATABASE_URL: DATABASE_URL!,
  PORT: Number(process.env.PORT) || 3000,
  LOG_LEVEL: process.env.LOG_LEVEL ?? 'info',
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? '*',
  REQUEST_TIMEOUT: Number(process.env.REQUEST_TIMEOUT) || 10_000,
} as const

export type Env = typeof env
