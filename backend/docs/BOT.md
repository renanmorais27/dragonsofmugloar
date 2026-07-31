# Bot — Dragons of Mugloar

The CLI plays whole games automatically and records the outcome of every run in
`results_game.log.json` (gitignored) and the JSONL turn log in `game.log.jsonl`
(gitignored).

## Running the bot

```sh
npm run play                 # pick a strategy interactively
npm run play -- --strategy trustable --games 10 --stop-at 1000
npm run play -- --strategy highscore
```

Flags:

| Flag         | Description                                           |
| ------------ | ----------------------------------------------------- |
| `--strategy` | `highscore` or `trustable` (interactive when omitted) |
| `--games`    | How many games to play (default 1)                    |
| `--stop-at`  | Stop early once the score reaches this value          |

## Strategies

Two strategies are shipped, both composed from the same building blocks
(`../src/cli/strategies/`):

| CLI name    | Task picker | Provisions     | Reputation         | Tie-breaker |
| ----------- | ----------- | -------------- | ------------------ | ----------- |
| `highscore` | `evHybrid`  | `pickyOptLife` | `neverInvestigate` | `evHybrid`  |
| `trustable` | `evNoSteal` | `pickyOptLife` | `neverInvestigate` | —           |

- **`highscore`** maximizes the ceiling. It buys expensive provisions to level
  the dragon up — rewards scale with the dragon level — and solves
  expected-value ranked tasks, occasionally accepting "steal" missions. Its best
  recorded run reached **110,763,059 points** (full turn log in
  [`../results/highscore.log.jsonl`](../results/highscore.log.jsonl)). As it
  tries to maximize early game, without considering the reputation, it's common
  to fail with a low score.

- **`trustable`** is the reliable one: it filters out "steal" missions and picks
  the task with the best reward-per-difficulty expected value, aiming for a
  positive return every turn. In **13 recorded runs — the last 12 of them
  consecutive — it never scored below 1000** (the game stopped after reaching
  that) — see [`../results/trustable-runs.json`](../results/trustable-runs.json).

### Highscore run — summary

Best run, captured in [`../results/highscore.log.jsonl`](../results/highscore.log.jsonl):

| Metric       | Value       |
| ------------ | ----------- |
| Score        | 110,763,059 |
| Turns        | 8,750       |
| Dragon level | 8,798       |
| Gold left    | 109,434,359 |
| Lives left   | 2           |
| Tasks solved | 3,991       |
| Tasks failed | 181         |
| Items bought | 4,579       |

Provisions bought: `Healing potion` ×180, `Claw Honing` ×1,135,
`Iron Plating` ×1,121, `Book of Megatricks` ×1,052, `Potion of Awesome Wings`
×1,091. The engine of the run is the leveling loop: higher dragon level raises
task rewards, which funds more level-ups.

### Leaderboard

The bot's best run places it in the **top 5 of the public leaderboard**.
Current high scores (not updated dynamically):

| Rank | Points        |
| ---- | ------------- |
| 1    | 1,019,978,705 |
| 2    | 31,627,908    |
| 3    | 26,869,060    |
| 4    | 21,785,750    |
| 5    | 8,277,173     |

With **110,763,059 points**, the bot lands between ranks 1 and 2. The run was
stopped on purpose after about **2.5 hours** — given more time it would likely
beat the top score.

## Strategy design

A strategy is a small, single-purpose decision maker, composed by
`CompositeStrategy` (`../src/cli/strategies/composite.ts`):

- **TasksStrategy** — picks which task to solve (`pick(state)`).
- **ProvisionsStrategy** — decides whether to buy something (`pick(state)`).
- **ReputationStrategy** — decides when to spend a turn investigating.
- **TieBreakerStrategy** — resolves a buy-vs-solve conflict.

Adding a new strategy means adding one of these modules and registering it in
`../src/cli/strategies/registry.ts`. The registry deliberately exposes only the
two strategies that are proven to work.
