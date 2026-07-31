import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getSavedGameId, saveGameId, clearSavedGameId } from '@/services/storage'
import { GAME_ID_KEY } from '@/constants/game'

describe('game storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns null when nothing is saved', () => {
    expect(getSavedGameId()).toBeNull()
  })

  it('saves and retrieves the game id', () => {
    saveGameId('game-42')
    expect(getSavedGameId()).toBe('game-42')
    expect(localStorage.getItem(GAME_ID_KEY)).toBe('game-42')
  })

  it('clears the saved game id', () => {
    saveGameId('game-42')
    clearSavedGameId()
    expect(getSavedGameId()).toBeNull()
  })

  it('overwrites a previous game id', () => {
    saveGameId('game-1')
    saveGameId('game-2')
    expect(getSavedGameId()).toBe('game-2')
  })

  it('returns null when localStorage read fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(getSavedGameId()).toBeNull()
  })

  it('does not throw when localStorage writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    expect(() => saveGameId('game-42')).not.toThrow()
  })

  it('does not throw when localStorage remove fails', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(() => clearSavedGameId()).not.toThrow()
  })
})
