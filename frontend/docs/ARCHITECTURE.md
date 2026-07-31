# Frontend Architecture

## Overview

The app is a Vue 3 single-page application. Components render state owned by a
single Pinia store; user actions go through the store, which calls the API
service and persists the game id to `localStorage` for the resume flow.

```mermaid
flowchart LR
    Pages["pages/\nHome, Game, 404"] --> Components["components/"]
    Components --> Store["Pinia store\nstores/game.ts"]
    Store --> API["services/api.ts"]
    API -->|"/api/* via Vite proxy or nginx"| Backend["Express API\n../backend"]
    Store --> Storage["localStorage\nmugloar-game-id"]
```

In development, Vite proxies `/api/*` to the backend (`VITE_API_URL`, default
`http://localhost:3000`); in the Docker setup, nginx does the same. The API
client therefore uses a single relative base path and never needs to know the
backend origin.

## Project structure

```
src/
├── assets/          Theme styles and animations
├── components/      Game panels and reusable UI primitives
├── composables/     Page-level orchestration and toasts
├── constants/       Field metadata, icons, error codes
├── pages/           Home, Game, 404
├── router/          Routes + resume guard
├── services/        API client, error classification, storage
├── stores/          The single Pinia game store
├── types/           Shared DTO types
└── utils/           Stat diffs, time helpers
```

Tests live next to the code they cover: `src/**/__tests__/*.spec.ts` for unit
and component tests, and the top-level `e2e/` directory for Playwright specs.

## State management

All game state lives in one Pinia store (`src/stores/game.ts`): the player,
reputation, tasks, provisions, oracle suggestion, and per-action loading flags.
Every action follows the same pattern — it wraps the API call in
`withMinDuration()` so the UI never flashes, snapshots state before and
computes deltas after so components can show `+gold`, `−lives`, etc., applies
the response, detects game over (`lives <= 0`), and classifies failures via
`handleActionError()`. The store saves the game id to `localStorage` and clears
it once the game ends or expires.

## Error handling

- **Transport** — `services/api.ts` wraps `fetch` in a typed `request<T>()`:
  network failures throw a frozen `NetworkError`; HTTP failures become RFC 9457
  problem+json `ApiError` objects (`status`, `title`, `detail`, `code`).
- **Classification** — `services/gameErrors.ts` maps `GAME_EXPIRED`,
  `GAME_NOT_FOUND`, and `GAME_OVER` to `gameLoadError` / `gameOver` state, which
  `useGameInit` turns into toasts with friendly copy.
- **UI** — `App.vue` registers a global `onErrorCaptured` handler that surfaces
  any uncaught render error as a toast; `GamePage.vue` shows the game-over modal
  with themed copy per failure mode.

## Theming and responsiveness

Built on @nuxt/ui v4 (primary `amber`, neutral `stone`) with custom parchment
styles in `src/assets/css/`. `GamePage` switches from stacked panels on mobile
to a two-column layout on `lg` screens, and the page stays scroll-free on every
viewport. Dark/light mode is handled by @nuxt/ui's color-mode button.
