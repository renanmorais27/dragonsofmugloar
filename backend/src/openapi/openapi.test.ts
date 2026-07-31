import { describe, it, expect } from 'vitest'
import { openApiDocument } from './openapi.js'

describe('OpenAPI document', () => {
  it('should have valid openapi version and info', () => {
    expect(openApiDocument.openapi).toBe('3.1.0')
    expect(openApiDocument.info.title).toBe('Dragons of Mugloar API')
    expect(openApiDocument.info.version).toBe('1.0.0')
  })

  it('should have all 7 paths', () => {
    expect(Object.keys(openApiDocument.paths!)).toHaveLength(7)
  })

  it('should include default error responses on every path', () => {
    for (const [, methods] of Object.entries(openApiDocument.paths!)) {
      for (const [, operation] of Object.entries(methods)) {
        expect(operation.responses).toHaveProperty('400')
        expect(operation.responses).toHaveProperty('404')
        expect(operation.responses).toHaveProperty('500')
        expect(operation.responses).toHaveProperty('502')
      }
    }
  })

  it('should include ProblemDetails in components', () => {
    expect(openApiDocument.components?.schemas).toHaveProperty('ProblemDetails')
  })
})
