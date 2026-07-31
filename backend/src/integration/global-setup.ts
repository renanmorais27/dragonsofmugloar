import type { TestProject } from 'vitest/node'
import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { execSync } from 'node:child_process'

let container: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined

export default async function setup(project: TestProject) {
  container = await new PostgreSqlContainer('postgres:17-alpine').start()

  const dbUrl = container.getConnectionUri()

  execSync(`DATABASE_URL=${dbUrl} npx drizzle-kit push --config=drizzle.config.ts`, {
    stdio: 'inherit',
    cwd: import.meta.dirname + '/../..',
  })

  project.provide('DATABASE_URL', dbUrl)

  return async () => {
    await container?.stop()
  }
}

declare module 'vitest' {
  export interface ProvidedContext {
    DATABASE_URL: string
  }
}
