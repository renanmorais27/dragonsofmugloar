# Testing

Testing is split into two layers:

1. **Unit tests** — Vitest, no external services.
2. **Integration tests** — Vitest + Testcontainers, against a real PostgreSQL.

Both run in CI ([`.github/workflows/backend.yml`](../../.github/workflows/backend.yml)).

## Unit tests

```sh
npm run test:unit
```

`src/**/*.test.ts` covers the domain models and oracle strategies, DTOs,
controllers, game service, external API client, middlewares, and OpenAPI
document assembly.

## Integration tests

```sh
npm run test:integration
```

These spin up PostgreSQL via Testcontainers, so they need Docker.
`src/integration/**/*.test.ts` exercises the HTTP API and the repository layer
against a real database. `vitest.config.ts` splits the two projects and wires up
the global setup/setup files.

## Coverage

```sh
npm run coverage
```

Runs the full suite with a V8 coverage report.
