import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts'],
          exclude: ['src/integration/**'],
          isolate: false,
          env: {
            DATABASE_URL: 'postgresql://mugloar:mugloar@localhost:5432/mugloar',
          },
        },
      },
      {
        test: {
          name: 'integration',
          include: ['src/integration/**/*.test.ts'],
          globalSetup: ['./src/integration/global-setup.ts'],
          setupFiles: ['./src/integration/setup.ts'],
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
})
