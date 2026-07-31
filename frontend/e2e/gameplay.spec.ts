import { expect, test, type Page } from '@playwright/test'
import { gameError, mockGameApi, mockPlayer, startResponse } from './mock-api'

async function startGame(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start New Game' }).click()
  await expect(page.getByText('Available Tasks')).toBeVisible()
}

const goldStat = (page: Page) => page.locator('[role=status]').filter({ hasText: 'Gold' })
const turnStat = (page: Page) => page.locator('[role=status]').filter({ hasText: 'Turn' })
const repStat = (page: Page, value: string) =>
  page.locator('[role=status]').filter({ hasText: value })
const toastTitle = (page: Page, text: string) =>
  page.locator('[data-slot="title"]').filter({ hasText: text })

test('solves a task and updates player stats', async ({ page }) => {
  await mockGameApi(page)
  await startGame(page)

  await expect(goldStat(page)).toContainText('100')
  await expect(turnStat(page)).toContainText('1')

  await page.getByRole('button', { name: /Slay a mighty beast/ }).click()

  await expect(toastTitle(page, 'You slay the beast!')).toBeVisible()
  await expect(goldStat(page)).toContainText('150')
  await expect(turnStat(page)).toContainText('2')
})

test('buys a provision and updates gold', async ({ page }) => {
  await mockGameApi(page)
  await startGame(page)

  await page.getByRole('button', { name: /Healing Potion/ }).click()

  await expect(toastTitle(page, 'Purchased Healing Potion')).toBeVisible()
  await expect(goldStat(page)).toContainText('80')
})

test('disables provisions the player cannot afford', async ({ page }) => {
  await mockGameApi(page, {
    start: { ...startResponse, player: { ...mockPlayer, gold: 5 } },
  })
  await startGame(page)

  await expect(page.getByRole('button', { name: /Healing Potion/ })).toBeDisabled()
})

test('investigates and reveals reputation', async ({ page }) => {
  await mockGameApi(page)
  await startGame(page)

  await expect(page.getByText('0.00').first()).toBeVisible()

  await page.getByRole('button', { name: 'Investigate' }).click()

  await expect(toastTitle(page, 'Intelligence gathered')).toBeVisible()
  await expect(repStat(page, '4.20')).toBeVisible()
})

test('shows the game over modal when lives reach zero', async ({ page }) => {
  await mockGameApi(page, {
    solve: {
      success: false,
      message: 'You have fallen',
      player: { ...mockPlayer, turn: 2, lives: 0 },
      tasks: [],
      suggestion: null,
    },
  })
  await startGame(page)

  await page.getByRole('button', { name: /Slay a mighty beast/ }).click()

  await expect(page.getByText('Game Over')).toBeVisible()
  await expect(page.getByText('Thy dragon hath fallen. The kingdom weeps.')).toBeVisible()

  await page.getByRole('button', { name: 'Play Again' }).click()
  await expect(page.getByRole('button', { name: /Slay a mighty beast/ })).toBeVisible()
})

test('returns home from the game over modal', async ({ page }) => {
  await mockGameApi(page, {
    solve: {
      success: false,
      message: 'You have fallen',
      player: { ...mockPlayer, turn: 2, lives: 0 },
      tasks: [],
      suggestion: null,
    },
  })
  await startGame(page)

  await page.getByRole('button', { name: /Slay a mighty beast/ }).click()
  await expect(page.getByText('Game Over')).toBeVisible()

  await page.getByRole('button', { name: 'Go Home' }).last().click()
  await expect(page.getByRole('heading', { name: 'Dragons of Mugloar' })).toBeVisible()
})

test('handles a game over error from the api', async ({ page }) => {
  await mockGameApi(page, { solve: gameError(404, 'GAME_OVER') })
  await startGame(page)

  await page.getByRole('button', { name: /Slay a mighty beast/ }).click()

  await expect(page.getByText('Game Over')).toBeVisible()
})

test('shows the expired modal when the game has expired', async ({ page }) => {
  await mockGameApi(page, { solve: gameError(404, 'GAME_EXPIRED') })
  await startGame(page)

  await page.getByRole('button', { name: /Slay a mighty beast/ }).click()

  await expect(page.getByText('Your dragon has vanished')).toBeVisible()
  await expect(page.getByText('Game Over')).toHaveCount(0)
  await expect(page.getByText('The mists of time have swallowed your dragon.')).toBeVisible()
})
