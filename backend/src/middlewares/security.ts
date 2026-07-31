import { randomBytes } from 'node:crypto'
import helmet from 'helmet'
import type { NextFunction, Request, Response } from 'express'

export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.locals.cspNonce = randomBytes(16).toString('base64')
  helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: [
          "'self'",
          'https://cdn.jsdelivr.net',
          (_req, res) => `'nonce-${(res as Response).locals.cspNonce}'`,
        ],
        connectSrc: ["'self'", 'https://cdn.jsdelivr.net'],
      },
    },
  })(req, res, next)
}
