import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export interface RunResult {
  strategy: string
  gameId: string
  finalScore: number
  turnsPlayed: number
  tasksSolved: number
  tasksFailed: number
  goldSpent: number
  provisionsBought: Record<string, number>
  timestamp: string
}

export interface ResultsFile {
  runs: RunResult[]
  highScore: { strategy: string; score: number } | null
}

const RESULTS_PATH = join(process.cwd(), 'results_game.log.json')

function emptyResults(): ResultsFile {
  return { runs: [], highScore: null }
}

export function loadResults(): ResultsFile {
  if (!existsSync(RESULTS_PATH)) {
    return emptyResults()
  }
  try {
    return JSON.parse(readFileSync(RESULTS_PATH, 'utf-8')) as ResultsFile
  } catch {
    return emptyResults()
  }
}

export function saveResults(results: ResultsFile): void {
  writeFileSync(RESULTS_PATH, JSON.stringify(results, null, 2))
}

export function appendRun(run: RunResult): ResultsFile {
  const results = loadResults()
  results.runs.push(run)

  if (!results.highScore || run.finalScore > results.highScore.score) {
    results.highScore = { strategy: run.strategy, score: run.finalScore }
  }

  saveResults(results)
  return results
}
