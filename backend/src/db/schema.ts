import { jsonb, boolean, pgTable, text } from 'drizzle-orm/pg-core'
import type {
  Player,
  Task,
  Provision,
  Reputation,
  Action,
  Suggestion,
  GameState,
} from '../domain/game.domain.js'

export const games = pgTable('games', {
  gameId: text('game_id').primaryKey(),
  player: jsonb('player').$type<Player>().notNull(),
  tasks: jsonb('tasks').$type<Task[]>().notNull(),
  provisions: jsonb('provisions').$type<Provision[]>().notNull(),
  reputation: jsonb('reputation').$type<Reputation>(),
  gameOver: boolean('game_over').notNull().default(false),
  lastAction: jsonb('last_action').$type<Action | null>(),
  oracle: text('oracle').$type<GameState['oracle']>(),
  suggestion: jsonb('suggestion').$type<Suggestion | null>(),
})
