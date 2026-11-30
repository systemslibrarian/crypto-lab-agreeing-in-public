import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('the ordinary X25519 exchange scopes observer guessing to the exercise', async ({ page }) => {
  await page.goto('.')
  await page.locator('#exchange-button').click()
  const help = page.locator('#candidate-help')
  await expect(help).toContainText('In this exercise, she tests guesses')
  await expect(help).toContainText('The outcome of any guess applies to that candidate')
  await expect(help).toContainText('computational difficulty')
  await expect(help).not.toContainText('only move')
  const { violations } = await new AxeBuilder({ page }).include('#candidate-help')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(violations).toEqual([])
})
