# Backend Architecture

## Overview

```mermaid
flowchart LR
    UI["Vue 3 SPA\nfrontend/"] -->|"GET/POST /api/game/*"| API["Express API\nsrc/app.ts"]
    API --> SVC["Game Service\nsrc/services/game.service.ts"]
    SVC -->|"fetch"| EXT["Dragon of Mugloar\ndragonsofmugloar.com/api/v2"]
    SVC <--> DB[("PostgreSQL\ngames table")]
    BOT["Bot CLI\nsrc/cli/"] --> SVC
    API -->|"serves"| DOCS["OpenAPI docs\n/api/docs"]
```

The game service is the single entry point for game logic: it calls the external
Dragon of Mugloar API, maps and validates its payloads, and persists the resulting
game state. Both the HTTP API and the bot CLI go through this service, so the
strategies powering the bot are the same decisions a user would take in the UI.

## Project structure

```
src/
├── app.ts, server.ts       Express wiring and HTTP bootstrap
├── controllers/            HTTP handlers
├── dtos/                   Zod request/response schemas (OpenAPI source)
├── services/               Game service — single entry point for game logic
├── domain/                 Domain models (Zod) + server-side oracle strategies
├── repositories/           Drizzle persistence
├── infrastructure/         External Dragon of Mugloar client
├── routes/                 Route definitions
├── middlewares/            Validation + error handling
├── openapi/                OpenAPI document assembly
├── db/                     Drizzle schema
├── integration/            Integration tests (Testcontainers)
└── cli/                    Bot: play loop, loggers, strategy modules
```
