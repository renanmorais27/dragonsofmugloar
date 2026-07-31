import type { Request, Response } from 'express'

export interface TypedRequest<
  P extends Record<string, string> = Record<string, string>,
  Q extends Record<string, string> = Record<string, string>,
  B = unknown,
> extends Omit<Request, 'params' | 'query' | 'body'> {
  params: P
  query: Q
  body: B
}

export interface TypedResponse<T = unknown> extends Omit<Response, 'json'> {
  json(body: T): this
}
