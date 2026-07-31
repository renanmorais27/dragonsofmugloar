# Dragons of Mugloar

Play the [Dragons of Mugloar](https://dragonsofmugloar.com/) adventure in your browser. A Vue 3
frontend talks to an Express API that proxies and persists the official game in PostgreSQL.

- [`frontend/`](frontend/) — Vue 3 SPA (Nuxt UI, Pinia, Vite)
- [`backend/`](backend/) — Express API + bot CLI

## Quick start with Docker

The only prerequisite is [Docker](https://www.docker.com/) (with Docker Compose included).

```sh
docker compose up --build
```

That starts everything — the database, the API, and the web app. Once the services are
healthy, open:

- **http://localhost:8080** — play the game

Other useful URLs:

- http://localhost:3000/api/docs — interactive API reference (Scalar)
- http://localhost:3000/health — backend health check

To stop the stack:

```sh
docker compose down
```

Add `-v` to also delete the saved game data (`docker compose down -v`).

## Troubleshooting

- **Port 8080 or 3000 already in use** — change the left-hand side of the ports mapping in
  [`docker-compose.yml`](docker-compose.yml), e.g. `'8081:80'`, then run `docker compose up --build` again.
- **Want a clean slate?** `docker compose down -v && docker compose up --build`.

## Running without Docker

See the per-app guides: [`backend/README.md`](backend/README.md) and
[`frontend/README.md`](frontend/README.md).

## Solving the game

The backend ships a CLI bot that plays whole games automatically. It achieved a
top-5 highscore on the public leaderboard, scoring **110,763,059** points. See
[`backend/docs/BOT.md`](backend/docs/BOT.md) for the strategies and run summary.
