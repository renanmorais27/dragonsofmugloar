# Testing

Testing is layered so that fast, focused tests catch logic bugs and slower,
browser-level tests catch integration issues:

1. **Unit and component tests** — Vitest + jsdom, `@vue/test-utils`.
2. **E2E tests** — Playwright: the real app against a mocked API across five
   browser projects.

Both layers run in CI ([`.github/workflows/frontend.yml`](../../.github/workflows/frontend.yml)).

## Unit and component tests

```sh
npm run test:unit
```

The Vitest config (`vitest.config.ts`) merges the Vite config, uses a `jsdom`
environment, and excludes the `e2e/` directory. Specs live next to the code
under `__tests__/`.

- **Logic and services** — the Pinia store (actions, deltas, game-over
  detection, resume flow), API client, error classification, `localStorage`,
  delta/time utilities, and constants (`src/stores`, `services`, `utils`,
  `constants`).
- **Components** — mounted with `@vue/test-utils` and asserted on rendered
  text, classes, emitted events, and disabled states: `ResourceChip`,
  `StatDiff`, `TaskItem`, `ShopItem`, and `ReputationStats` (formatting,
  `turn`/`turns` pluralization, `solve`/`buy` events, affordability).

## E2E tests

```sh
npm run test:e2e
```

Playwright serves the **production preview build** on `http://localhost:4173`
(the `pretest:e2e` script builds first) and runs the specs against all five
projects: Chromium, Firefox, WebKit, Mobile Chrome (Pixel 5), and Mobile Safari
(iPhone 12).

The backend is **not** needed: [`../e2e/mock-api.ts`](../e2e/mock-api.ts)
intercepts every `/api/game**`
request with `page.route()` and returns canned responses (or overrides per spec,
including problem+json errors), so the specs are deterministic and offline.

Specs: `home.spec.ts` (landing page, resume visibility), `new-game.spec.ts`
(oracle sent to the API), `resume.spec.ts` (resume + expired/not-found paths),
and `gameplay.spec.ts` (solve, buy, investigate, game over).

### Running subsets

```sh
npm run test:e2e -- --project=chromium            # single browser
npm run test:e2e -- e2e/gameplay.spec.ts          # single spec file
npm run test:e2e -- --debug                       # Playwright inspector
```

First run needs the browsers installed: `npx playwright install`.
