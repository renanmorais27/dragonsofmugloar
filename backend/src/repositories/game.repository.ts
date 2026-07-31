import { eq } from 'drizzle-orm'
import { getDb } from '../db/index.js'
import { games } from '../db/schema.js'
import type { GameState } from '../domain/game.domain.js'

export interface GameRepository {
  findById(gameId: string): Promise<GameState | null>
  save(game: GameState): Promise<void>
  delete(gameId: string): Promise<void>
}

export const gameRepository: GameRepository = {
  async findById(gameId: string) {
    const [row] = await getDb().select().from(games).where(eq(games.gameId, gameId))
    return row ?? null
  },

  async save(game) {
    await getDb().insert(games).values(game).onConflictDoUpdate({
      target: games.gameId,
      set: game,
    })
  },

  async delete(gameId: string) {
    await getDb().delete(games).where(eq(games.gameId, gameId))
  },
}
