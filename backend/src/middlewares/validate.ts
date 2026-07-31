import { z, type ZodSchema } from 'zod'
import type { Request, Response } from 'express'
import type { TypedRequest, TypedResponse } from '../types/express.js'
import { AppError } from '../utils/errors.ts'

export class ValidationError extends AppError {
  public readonly errors: Array<{ path: string; message: string }>

  constructor(zodError: z.ZodError) {
    const errors = zodError.issues.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }))
    super({ code: 'VALIDATION_FAILED', message: 'Request validation failed' })
    this.errors = errors
  }
}

function validate<T>(schema: ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new ValidationError(result.error)
  }
  return result.data
}

export function route<P extends Record<string, string>, Q extends Record<string, string>, B, R>(
  request: {
    params?: ZodSchema<P>
    query?: ZodSchema<Q>
    body?: ZodSchema<B>
  },
  response: ZodSchema<R>,
  handler: (req: TypedRequest<P, Q, B>, res: TypedResponse<R>) => Promise<void>,
): (req: Request, res: Response) => Promise<void> {
  return async (req: Request, res: Response): Promise<void> => {
    const typedReq = req as unknown as TypedRequest<P, Q, B>
    const { params, query, body } = request

    if (params) {
      typedReq.params = validate(params, req.params) as P
    }
    if (query) {
      typedReq.query = validate(query, req.query) as Q
    }
    if (body) {
      typedReq.body = validate(body, req.body) as B
    }

    return handler(typedReq, res as TypedResponse<R>)
  }
}
