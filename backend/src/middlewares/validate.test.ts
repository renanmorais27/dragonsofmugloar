import { describe, it, expect, vi, beforeEach } from 'vitest'
import { z } from 'zod'
import { route, ValidationError } from '../middlewares/validate.js'
import { AppError } from '../utils/errors.ts'
import type { Request, Response } from 'express'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ValidationError', () => {
  it('should be an AppError with code VALIDATION_FAILED', () => {
    const schema = z.object({ name: z.string() })
    const result = schema.safeParse({ name: 123 })
    if (!result.success) {
      const err = new ValidationError(result.error)
      expect(err).toBeInstanceOf(AppError)
      expect(err.code).toBe('VALIDATION_FAILED')
      expect(err.message).toBe('Request validation failed')
      expect(err.errors).toHaveLength(1)
      expect(err.errors[0].path).toBe('name')
    }
  })

  it('should map multiple issues', () => {
    const schema = z.object({ a: z.string(), b: z.number() })
    const result = schema.safeParse({ a: 1, b: 'wrong' })
    if (!result.success) {
      const err = new ValidationError(result.error)
      expect(err.errors).toHaveLength(2)
    }
  })
})

describe('route', () => {
  function mockReq(overrides: Partial<Request> = {}): Request {
    return {
      params: {},
      query: {},
      body: {},
      ...overrides,
    } as unknown as Request
  }

  function mockRes(): Response {
    return { json: vi.fn() } as unknown as Response
  }

  it('should call handler with validated params', async () => {
    const handler = vi.fn().mockResolvedValue(undefined)
    const paramsSchema = z.object({ id: z.string().min(1) })
    const responseSchema = z.object({ ok: z.boolean() })

    const wrapped = route({ params: paramsSchema }, responseSchema, handler as any)

    await wrapped(mockReq({ params: { id: 'abc' } }), mockRes())

    expect(handler).toHaveBeenCalledOnce()
    expect(handler.mock.calls[0][0].params).toEqual({ id: 'abc' })
  })

  it('should throw ValidationError for invalid params', async () => {
    const handler = vi.fn()
    const paramsSchema = z.object({ id: z.string().min(1) })
    const responseSchema = z.object({})

    const wrapped = route({ params: paramsSchema }, responseSchema, handler as any)

    await expect(wrapped(mockReq({ params: { id: '' } }), mockRes())).rejects.toThrow(
      ValidationError,
    )
    expect(handler).not.toHaveBeenCalled()
  })

  it('should validate body when schema provided', async () => {
    const handler = vi.fn().mockResolvedValue(undefined)
    const bodySchema = z.object({ name: z.string() })
    const responseSchema = z.object({})

    const wrapped = route({ body: bodySchema }, responseSchema, handler as any)

    await wrapped(mockReq({ body: { name: 'test' } }), mockRes())

    expect(handler).toHaveBeenCalledOnce()
    expect(handler.mock.calls[0][0].body).toEqual({ name: 'test' })
  })

  it('should skip validation when no schema provided', async () => {
    const handler = vi.fn().mockResolvedValue(undefined)
    const responseSchema = z.object({})

    const wrapped = route({}, responseSchema, handler as any)

    await wrapped(mockReq(), mockRes())

    expect(handler).toHaveBeenCalledOnce()
  })
})
