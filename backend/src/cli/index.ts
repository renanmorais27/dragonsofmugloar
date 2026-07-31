import { createInterface } from 'node:readline'
import { strategies, strategyNames } from './strategies/registry.js'
import type { StrategyName } from './strategies/registry.js'
import { playGame } from './bot.js'
import { appendRun, loadResults } from './results.js'

function isStrategy(value: string | undefined): value is StrategyName {
  return value !== undefined && (strategyNames as string[]).includes(value)
}

function parseArgs(argv: string[]): { strategy?: StrategyName; games: number; stopAt?: number } {
  const args: { strategy?: StrategyName; games: number; stopAt?: number } = { games: 1 }
  for (let i = 2; i < argv.length; i++) {
    const flag = argv[i]
    const value = argv[i + 1]
    if (flag === '--strategy' && isStrategy(value)) args.strategy = value
    else if (flag === '--games') args.games = Math.max(1, Number.parseInt(value, 10) || 1)
    else if (flag === '--stop-at') {
      const parsed = Number.parseInt(value, 10)
      if (!Number.isNaN(parsed)) args.stopAt = parsed
    }
  }
  return args
}

function selectStrategy(): Promise<StrategyName> {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    console.log('\nAvailable strategies:\n')
    strategyNames.forEach((name, i) => {
      console.log(`  ${i + 1}. ${name} (${strategies[name].name})`)
    })
    rl.question('\nSelect strategy (number or name): ', (answer) => {
      rl.close()
      const byNumber = strategyNames[Number.parseInt(answer, 10) - 1]
      const selected = isStrategy(byNumber) ? byNumber : isStrategy(answer) ? answer : null
      if (selected) {
        resolve(selected)
        return
      }
      console.error(`Invalid selection: "${answer}"`)
      process.exit(1)
    })
  })
}

function printSummary(results: ReturnType<typeof loadResults>): void {
  console.log(`${'='.repeat(112)}`)
  console.log('SESSION SUMMARY')
  if (results.highScore) {
    console.log(`All-time high score: ${results.highScore.score} (${results.highScore.strategy})`)
  }
  const runs = results.runs.slice(-10)
  if (runs.length > 0) {
    console.log(`\nLast ${runs.length} run(s):`)
    console.log(
      'Strategy'.padEnd(80) +
        'Score'.padStart(8) +
        'Turns'.padStart(8) +
        'Solved'.padStart(8) +
        'Spent'.padStart(8),
    )
    console.log('-'.repeat(112))
    for (const run of runs) {
      console.log(
        run.strategy.padEnd(80) +
          String(run.finalScore).padStart(8) +
          String(run.turnsPlayed).padStart(8) +
          String(run.tasksSolved).padStart(8) +
          String(run.goldSpent).padStart(8),
      )
    }
  }
  console.log(`${'='.repeat(112)}`)
}

async function main(): Promise<void> {
  const strategyIndex = process.argv.indexOf('--strategy')
  const rawStrategy = strategyIndex !== -1 ? process.argv[strategyIndex + 1] : undefined
  if (rawStrategy && !isStrategy(rawStrategy)) {
    console.error(`Unknown strategy: "${rawStrategy}". Available: ${strategyNames.join(', ')}`)
    process.exit(1)
  }

  const { strategy, games, stopAt } = parseArgs(process.argv)
  const name = strategy ?? (await selectStrategy())
  const strategyName = strategies[name].name

  console.log(`Running ${games} game(s) with "${name}" (${strategyName})`)

  for (let i = 0; i < games; i++) {
    if (games > 1) {
      console.log(`\n--- Game ${i + 1}/${games} ---`)
    }
    appendRun(await playGame(strategies[name], { stopAt }))
  }

  printSummary(loadResults())
}

main().catch((err) => {
  console.error('Fatal error:', err)
  process.exit(1)
})
