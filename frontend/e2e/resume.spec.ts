import { expect, test } from '@playwright/test'
import { gameError, mockGameApi } from './mock-api'

test('resumes a saved game', async ({ page }) => {
  await mockGameApi(page)
  await page.addInitScript(() => localStorage.setItem('mugloar-game-id', 'mock-game-1'))

  await page.goto('/')
  await page.getByRole('button', { name: 'Resume Game' }).click()

  await expect(page.getByText('Available Tasks')).toBeVisible()
  await expect(page.getByRole('button', { name: /Slay a mighty beast/ })).toBeVisible()
})

test('redirects home with a toast when the saved game expired', async ({ page }) => {
  await mockGameApi(page, { status: gameError(404, 'GAME_EXPIRED') })
  await page.addInitScript(() => localStorage.setItem('mugloar-game-id', 'mock-game-1'))

  await page.goto('/')
  await page.getByRole('button', { name: 'Resume Game' }).click()

  await expect(page.getByRole('heading', { name: 'Dragons of Mugloar' })).toBeVisible()
  await expect(page.locator('[data-slot="title"]').filter({ hasText: 'Your previous game has expired' })).toBeVisible()
})

test('redirects home with a toast when the saved game is not found', async ({ page }) => {
  await mockGameApi(page, { status: gameError(404, 'GAME_NOT_FOUND') })
  await page.addInitScript(() => localStorage.setItem('mugloar-game-id', 'mock-game-1'))

  await page.goto('/')
  await page.getByRole('button', { name: 'Resume Game' }).click()

  await expect(page.getByRole('heading', { name: 'Dragons of Mugloar' })).toBeVisible()
  await expect(page.locator('[data-slot="title"]').filter({ hasText: 'Your previous game was not found' })).toBeVisible()
})
