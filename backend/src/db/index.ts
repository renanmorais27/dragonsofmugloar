import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { env } from '../utils/env.ts'
import * as schema from './schema.js'

let _client: ReturnType<typeof postgres> | undefined
let _db: ReturnType<typeof drizzle> | undefined

export function getClient() {
  _client ??= postgres(env.DATABASE_URL)
  return _client
}

export function getDb() {
  _db ??= drizzle(getClient(), { schema })
  return _db
}
