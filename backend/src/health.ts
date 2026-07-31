import { Router } from 'express'
import { getClient } from './db/index.js'
import { logger } from './utils/logger.ts'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    await getClient()`SELECT 1`
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  } catch (err) {
    logger.error({ err }, 'Health check failed — database unreachable')
    res.status(503).json({ status: 'degraded', db: 'unreachable' })
  }
})

export { router as healthRouter }
