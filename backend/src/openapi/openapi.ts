import 'zod-openapi'
import { createDocument } from 'zod-openapi'
import { z } from 'zod'
import { gamePaths } from '../routes/game.route.ts'

const ProblemDetails = z
  .object({
    status: z.number().meta({ description: 'HTTP status code' }),
    title: z.string().meta({ description: 'Short error title' }),
    detail: z.string().meta({ description: 'Detailed error message' }),
    code: z.string().meta({ description: 'Machine-readable error code' }),
    errors: z
      .array(
        z.object({
          path: z.string(),
          message: z.string(),
        }),
      )
      .optional()
      .meta({ description: 'Validation error details' }),
  })
  .meta({ id: 'ProblemDetails' })

const errorResponses = {
  '400': {
    description: 'Validation error',
    content: { 'application/json': { schema: ProblemDetails } },
  },
  '404': {
    description: 'Resource not found',
    content: { 'application/json': { schema: ProblemDetails } },
  },
  '500': {
    description: 'Internal server error',
    content: { 'application/json': { schema: ProblemDetails } },
  },
  '502': {
    description: 'External service error',
    content: { 'application/json': { schema: ProblemDetails } },
  },
}

function withDefaultErrors(paths: typeof gamePaths): Record<string, Record<string, any>> {
  const result: Record<string, Record<string, any>> = {}
  for (const [path, methods] of Object.entries(paths)) {
    result[path] = {}
    for (const [method, definition] of Object.entries(methods)) {
      result[path][method] = {
        ...definition,
        responses: { ...errorResponses, ...definition.responses },
      }
    }
  }
  return result
}

export const openApiDocument = createDocument({
  openapi: '3.1.0',
  info: {
    title: 'Dragons of Mugloar API',
    version: '1.0.0',
  },
  paths: withDefaultErrors(gamePaths),
})
