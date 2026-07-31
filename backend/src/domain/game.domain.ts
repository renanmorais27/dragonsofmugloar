import { z } from 'zod'
import { AppError } from '../utils/errors.ts'

export const Player = z.object({
  turn: z.number(),
  lives: z.number(),
  gold: z.number(),
  level: z.number(),
  score: z.number(),
})

export const Task = z.object({
  id: z.string(),
  description: z.string(),
  reward: z.number(),
  expiresIn: z.number(),
  difficulty: z.string(),
  difficultyOrder: z.number(),
  encrypted: z
    .object({
      type: z.number(),
      id: z.string(),
      description: z.string(),
      difficulty: z.string(),
    })
    .nullable(),
})

export const Provision = z.object({
  id: z.string(),
  name: z.string(),
  cost: z.number(),
})

export const Reputation = z.object({
  people: z.number(),
  state: z.number(),
  underworld: z.number(),
})

export const SolveAction = z.object({
  action: z.literal('solve'),
  taskId: z.string(),
  taskDescription: z.string().nullable(),
  success: z.boolean(),
  message: z.string(),
})

export const BuyAction = z.object({
  action: z.literal('buy'),
  provisionId: z.string(),
  success: z.boolean(),
})

export const InvestigateAction = z.object({
  action: z.literal('investigate'),
  success: z.boolean(),
})

export const Action = z.discriminatedUnion('action', [SolveAction, BuyAction, InvestigateAction])
export const Suggestion = z.discriminatedUnion('action', [
  SolveAction.pick({ action: true, taskId: true }),
  BuyAction.pick({ action: true, provisionId: true }),
  InvestigateAction.pick({ action: true }),
])

export const GameState = z.object({
  gameId: z.string(),
  player: Player,
  tasks: z.array(Task),
  provisions: z.array(Provision),
  reputation: Reputation.nullable(),
  gameOver: z.boolean(),
  lastAction: Action.nullable(),
  oracle: z.enum(['greedy', 'safe', 'smart']).nullable(),
  suggestion: Suggestion.nullable(),
})

export type Player = z.infer<typeof Player>
export type Task = z.infer<typeof Task>
export type Provision = z.infer<typeof Provision>
export type Reputation = z.infer<typeof Reputation>
export type Action = z.infer<typeof Action>
export type Suggestion = z.infer<typeof Suggestion>
export type GameState = z.infer<typeof GameState>

export class GameNotFoundError extends AppError {
  constructor(gameId: string) {
    super({ code: 'GAME_NOT_FOUND', message: `No game exists with ID '${gameId}'` })
  }
}

export class GameIsOverError extends AppError {
  constructor(gameId: string) {
    super({ code: 'GAME_OVER', message: `Game '${gameId}' is over` })
  }
}
