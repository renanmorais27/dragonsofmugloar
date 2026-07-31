import { Router } from 'express'
import { apiReference } from '@scalar/express-api-reference'
import { openApiDocument } from '../openapi/openapi.ts'

const router = Router()

router.get('/docs.json', (_req, res) => res.json(openApiDocument))
router.get('/docs', (req, res, next) => {
  apiReference({ content: openApiDocument, nonce: res.locals.cspNonce })(req as never, res, next)
})

export { router as docsRouter }
