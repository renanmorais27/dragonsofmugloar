import { GAME_ID_KEY } from '@/constants/game'

export function getSavedGameId(): string | null {
  try {
    return localStorage.getItem(GAME_ID_KEY)
  } catch {
    return null
  }
}

export function saveGameId(gameId: string): void {
  try {
    localStorage.setItem(GAME_ID_KEY, gameId)
  } catch {
    // Storage may be blocked or full; the game still works for this session.
  }
}

export function clearSavedGameId(): void {
  try {
    localStorage.removeItem(GAME_ID_KEY)
  } catch {
    // Ignore storage failures; nothing else can be done.
  }
}
