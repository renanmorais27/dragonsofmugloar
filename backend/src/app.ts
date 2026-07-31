import express from 'express'
import cors from 'cors'
import { pinoHttp } from 'pino-http'
import { env } from './utils/env.ts'
import { securityHeaders } from './middlewares/security.js'
import { docsRouter } from './routes/docs.route.js'
import { gameRouter } from './routes/game.route.js'
import { errorHandler } from './middlewares/error-handler.js'
import { logger } from './utils/logger.ts'
import { healthRouter } from './health.js'

const app = express()

app.use(securityHeaders)
app.use(cors({ origin: env.CORS_ORIGIN }))
app.use(pinoHttp({ logger }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', docsRouter)
app.use('/health', healthRouter)
app.use('/api/game', gameRouter)
app.use((req, res) => {
  res.status(404).json({
    status: 404,
    title: 'Not Found',
    detail: `Route ${req.method} ${req.path} not found`,
    code: 'ROUTE_NOT_FOUND',
  })
})
app.use(errorHandler)

export { app }
