# Backend — Dragons of Mugloar

Express server and command-line bot that play the game at
[dragonsofmugloar.com](https://dragonsofmugloar.com/). The server exposes a REST API that the
Vue frontend consumes (see [`../frontend/README.md`](../frontend/README.md)) and persists games
in PostgreSQL. This project is the backend half of a fullstack home assignment.

## Getting started

The easiest way is the repo-wide Docker stack (database + API + web app) — see
[`../README.md`](../README.md).

To run the API locally instead (the database still runs in Docker, via the
`docker-compose.yml` in this folder, on `localhost:5433`), you need Node.js ≥ 22
and Docker:

```sh
cp .env.example .env
npm install
npm run dev                 # Postgres + schema + API on http://localhost:3000
```

The `dev` script starts the database, pushes the schema, and runs the server, so
`npm run dev` alone is enough after the first `npm install`.

Useful URLs once the server is up:

- `http://localhost:3000/api/docs` — interactive OpenAPI reference (Scalar)
- `http://localhost:3000/api/docs.json` — raw OpenAPI document
- `http://localhost:3000/health` — health check

## API

The internal REST API (documented live at `/api/docs`) proxies the external game:

| Method | Route                                           | Description            |
| ------ | ----------------------------------------------- | ---------------------- |
| POST   | `/api/game`                                     | Start a game           |
| GET    | `/api/game/:gameId`                             | Get game state         |
| GET    | `/api/game/:gameId/tasks`                       | Get active tasks       |
| POST   | `/api/game/:gameId/tasks/:taskId/solve`         | Solve a task           |
| GET    | `/api/game/:gameId/provisions`                  | Get shop provisions    |
| POST   | `/api/game/:gameId/provisions/:provisionId/buy` | Buy a provision        |
| POST   | `/api/game/:gameId/reputation`                  | Investigate reputation |

Errors use [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem+json with machine
readable codes, e.g. `GAME_NOT_FOUND`, `GAME_EXPIRED`, `GAME_OVER` and Zod validation errors.

The external Dragon of Mugloar contract is documented in [`CONTRACT.md`](CONTRACT.md).

## The bot

The backend also ships a CLI bot that plays whole games automatically using
composable strategies (`npm run play`). Its best recorded run reached
**110,763,059 points**, and the `trustable` strategy has never scored below
**1000** in 13 recorded runs. See [`docs/BOT.md`](docs/BOT.md) for the
strategies, run summary, and design.

## Scripts

| Script                     | Description                         |
| -------------------------- | ----------------------------------- |
| `npm run dev`              | Postgres + schema + dev server      |
| `npm run build`            | Compile TypeScript to `dist/`       |
| `npm run start`            | Run the compiled server             |
| `npm run type-check`       | TypeScript check                    |
| `npm run lint`             | `oxlint`                            |
| `npm run fmt`              | `oxfmt` format                      |
| `npm run fmt:check`        | `oxfmt` check                       |
| `npm run test:unit`        | Vitest unit tests                   |
| `npm run test:integration` | Vitest integration tests (Docker)   |
| `npm run coverage`         | Tests with coverage                 |
| `npm run db:push`          | Push Drizzle schema to the database |
| `npm run play`             | Bot CLI                             |

## Environment variables

| Variable          | Required | Default       | Description                  |
| ----------------- | -------- | ------------- | ---------------------------- |
| `DATABASE_URL`    | yes      | —             | PostgreSQL connection string |
| `PORT`            | no       | `3000`        | HTTP server port             |
| `LOG_LEVEL`       | no       | `info`        | Pino log level               |
| `NODE_ENV`        | no       | `development` | Runtime environment          |
| `CORS_ORIGIN`     | no       | `*`           | Allowed CORS origin          |
| `REQUEST_TIMEOUT` | no       | `10000`       | External API timeout (ms)    |

## Testing

Unit tests run with Vitest; integration tests spin up PostgreSQL via
Testcontainers and need Docker. All run in CI
([`.github/workflows/backend.yml`](../.github/workflows/backend.yml)). See
[`docs/TESTING.md`](docs/TESTING.md).

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — data flow and project structure
- [`docs/BOT.md`](docs/BOT.md) — the bot: strategies, run summary, and design
- [`docs/TESTING.md`](docs/TESTING.md) — unit, integration, and coverage
- [`../frontend/README.md`](../frontend/README.md) — the web app that consumes this API
- [`CONTRACT.md`](CONTRACT.md) — the external Dragon of Mugloar contract
- [`../LORE.md`](../LORE.md) — the kingdom of Mugloar
