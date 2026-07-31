# Frontend — Dragons of Mugloar

A Vue 3 single-page application that plays the
[Dragons of Mugloar](https://dragonsofmugloar.com/) adventure. It talks to the
repo's Express API (see [`../backend/README.md`](../backend/README.md)), which
proxies and persists the official game. This project is the frontend half of a
fullstack home assignment.

## Getting started

The easiest way is the repo-wide Docker stack (database + API + web app) — see
[`../README.md`](../README.md). The stack serves the built app on
`http://localhost:8080`, where nginx proxies `/api/*` to the backend.

To run the dev server locally instead, you need Node.js
`^22.18.0 || >=24.12.0` (see `engines` in `package.json`) and the backend
running on `http://localhost:3000` (see
[`../backend/README.md`](../backend/README.md)):

```sh
npm install
cp .env.example .env   # optional; defaults to http://localhost:3000
npm run dev
```

Open http://localhost:5173. Vite proxies `/api/*` requests to the backend, so
no CORS setup is needed during development.

## Features

- **New game & resume** — start a fresh adventure (optionally under an Oracle
  aspect) or continue an in-progress one after a refresh.
- **Live game board** — player stats, task board with difficulty and reward,
  provision shop, and reputation investigation for the three factions.
- **Oracle guidance** — the chosen aspect highlights the recommended task and
  purchase each turn.
- **Rich feedback** — stat deltas after every action, result toasts, and a
  themed game-over modal.
- **Error handling** — distinct states for expired, missing, and finished games,
  plus network failures; game id persisted in `localStorage`.
- **Responsive UI** — parchment-inspired dark/light themes, laid out from mobile
  to desktop.

## Tech stack

| Area           | Choice                                              |
| -------------- | --------------------------------------------------- |
| Framework      | Vue 3 (Composition API, `<script setup>`)           |
| Build tool     | Vite 8                                              |
| Language       | TypeScript                                          |
| State          | Pinia                                               |
| Routing        | Vue Router                                          |
| UI             | @nuxt/ui v4, Tailwind CSS v4, game-icons, lucide    |
| Unit tests     | Vitest, @vue/test-utils, jsdom                      |
| E2E tests      | Playwright (5 browser projects)                     |
| Lint / format  | ESLint, Oxlint, Oxfmt                               |

## Environment variables

| Variable       | Required | Default                 | Description                                                    |
| -------------- | -------- | ----------------------- | -------------------------------------------------------------- |
| `VITE_API_URL` | no       | `http://localhost:3000` | Backend origin used by Vite's dev proxy for `/api/*` (dev only) |

In the Docker setup the built app is served by nginx, which proxies `/api/*`
itself, so `VITE_API_URL` only matters for local development.

## Scripts

| Script            | Description                                             |
| ----------------- | ------------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server with hot reload               |
| `npm run build`   | Type-check, then build for production into `dist/`      |
| `npm run preview` | Serve the production build locally                      |
| `npm run type-check` | `vue-tsc` type check                                |
| `npm run lint`    | Oxlint + ESLint (with `--fix`)                          |
| `npm run format`  | Oxfmt source formatting                                 |
| `npm run test:unit` | Run unit and component tests (Vitest)               |
| `npm run test:e2e` | Run end-to-end tests (Playwright, on the preview build) |

## Testing and CI

Unit and component tests run with Vitest; end-to-end tests run with Playwright
across Chromium, Firefox, WebKit, and mobile viewports against a mocked API.
GitHub Actions ([`.github/workflows/frontend.yml`](../.github/workflows/frontend.yml))
runs lint, type-check, unit
tests, build, and e2e tests on every push/PR to `main`. See
[`docs/TESTING.md`](docs/TESTING.md) for the full strategy.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — data flow, state management,
  and error handling
- [`docs/TESTING.md`](docs/TESTING.md) — unit, component, and e2e testing
- [`../backend/README.md`](../backend/README.md) — the API this app consumes
- [`../LORE.md`](../LORE.md) and
  [`../backend/CONTRACT.md`](../backend/CONTRACT.md) — lore and the external
  API contract
