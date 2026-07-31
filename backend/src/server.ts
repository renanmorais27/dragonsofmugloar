import { app } from './app.js'
import { env } from './utils/env.ts'
import { logger } from './utils/logger.ts'
import { getClient } from './db/index.js'

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'Server started')
})

function shutdown(signal: string) {
  logger.info({ signal }, 'Shutdown signal received')
  server.close(async (err) => {
    if (err) {
      logger.error({ err }, 'Error closing HTTP server')
      process.exit(1)
    }
    await getClient().end()
    logger.info('Server shut down gracefully')
    process.exit(0)
  })

  setTimeout(() => {
    logger.error('Forced shutdown after timeout')
    process.exit(1)
  }, 10_000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
