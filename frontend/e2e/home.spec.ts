import { expect, test } from '@playwright/test'

test('renders the landing page', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Dragons of Mugloar' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start New Game' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Oracle' })).toBeVisible()
})

test('shows the resume button only when a game is saved', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Resume Game' })).toHaveCount(0)

  await page.addInitScript(() => localStorage.setItem('mugloar-game-id', 'mock-game-1'))
  await page.reload()

  await expect(page.getByRole('button', { name: 'Resume Game' })).toBeVisible()
})

test('redirects /game to home when no game is saved', async ({ page }) => {
  await page.goto('/game')

  await expect(page.getByRole('heading', { name: 'Dragons of Mugloar' })).toBeVisible()
})
