import { z } from 'zod'
import { GameState, Player, Task, Reputation, Suggestion } from '../domain/game.domain.js'

const gameId = z.string().min(6, 'Game ID must be at least 6 characters')

const GameIdParams = z.object({ gameId })

const SolveTaskParams = z.object({
  gameId,
  taskId: z.string().min(6, 'Task ID must be at least 6 characters'),
})

const BuyProvisionParams = z.object({
  gameId,
  provisionId: z.string().min(2, 'Provision ID must be at least 2 characters'),
})

const GameStartBody = GameState.pick({ oracle: true }).meta({
  description: 'Request body for starting a new game',
})

const GameStartResponse = GameState.pick({
  gameId: true,
  player: true,
  tasks: true,
  provisions: true,
  oracle: true,
  suggestion: true,
}).meta({ description: 'New game state after starting' })

const GameStatusResponse = GameState.pick({
  gameId: true,
  player: true,
  tasks: true,
  provisions: true,
  reputation: true,
  oracle: true,
  suggestion: true,
  gameOver: true,
}).meta({ description: 'Current game status' })

const TasksResponse = GameState.pick({ tasks: true }).meta({
  description: 'Active tasks for the game',
})

const SolveTaskResponse = z
  .object({
    success: z.boolean(),
    message: z.string(),
    player: Player,
    tasks: z.array(Task),
    oracle: z.enum(['greedy', 'safe', 'smart']).nullable(),
    suggestion: Suggestion.nullable(),
  })
  .meta({ description: 'Result of solving a task' })

const ProvisionsResponse = GameState.pick({ provisions: true }).meta({
  description: 'Available provisions in the shop',
})

const BuyProvisionResponse = z
  .object({
    success: z.boolean(),
    player: Player,
    tasks: z.array(Task),
    oracle: z.enum(['greedy', 'safe', 'smart']).nullable(),
    suggestion: Suggestion.nullable(),
  })
  .meta({ description: 'Result of buying a provision' })

const ReputationResponse = z
  .object({
    reputation: Reputation,
    player: Player,
    tasks: z.array(Task),
    oracle: z.enum(['greedy', 'safe', 'smart']).nullable(),
    suggestion: Suggestion.nullable(),
  })
  .meta({ description: 'Investigation result with reputation info' })

export const schemas = {
  params: {
    gameId: GameIdParams,
    solveTask: SolveTaskParams,
    buyProvision: BuyProvisionParams,
  },
  body: {
    gameStart: GameStartBody,
  },
  response: {
    gameStart: GameStartResponse,
    gameStatus: GameStatusResponse,
    tasks: TasksResponse,
    solveTask: SolveTaskResponse,
    provisions: ProvisionsResponse,
    buyProvision: BuyProvisionResponse,
    reputation: ReputationResponse,
  },
}
