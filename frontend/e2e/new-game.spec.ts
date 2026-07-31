import { expect, test } from '@playwright/test'
import { mockGameApi } from './mock-api'

test('starts a new game and renders the game board', async ({ page }) => {
  await mockGameApi(page)

  await page.goto('/')
  await page.getByRole('button', { name: 'Start New Game' }).click()

  await expect(page.getByText('Available Tasks')).toBeVisible()
  await expect(page.getByRole('button', { name: /Slay a mighty beast/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Healing Potion/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Investigate' })).toBeVisible()
})

test('passes the selected oracle to the api', async ({ page }) => {
  const { startBodies } = await mockGameApi(page)

  await page.goto('/')
  await page.getByRole('button', { name: 'Hoarding' }).click()
  await page.getByRole('button', { name: 'Start New Game' }).click()

  await expect(page.getByText('Available Tasks')).toBeVisible()
  expect(startBodies).toHaveLength(1)
  expect(startBodies[0]?.oracle).toBe('greedy')
})

test('starts without an oracle when none is chosen', async ({ page }) => {
  const { startBodies } = await mockGameApi(page)

  await page.goto('/')
  await page.getByRole('button', { name: 'Start New Game' }).click()

  await expect(page.getByText('Available Tasks')).toBeVisible()
  expect(startBodies[0]?.oracle).toBeNull()
})
