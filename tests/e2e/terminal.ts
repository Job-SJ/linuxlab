import { expect, type Page } from '@playwright/test'

export const firstExercise = 'oefeningen/linux-fundamentals/basiscommandos/eerste-commando'
export const rows = (page: Page) => page.locator('.terminal-session:visible .xterm-rows')
export const check = (page: Page) => page.getByRole('button', { name: 'Controleer oefening' })

export async function boot(page: Page) {
  await page.getByRole('button', { name: 'Linux starten' }).click()
  await expect(page.getByText('Online', { exact: true })).toBeVisible({ timeout: 50_000 })
}

export async function command(page: Page, input: string, result?: string) {
  const term = page.locator('.terminal-session:visible .xterm-helper-textarea')
  await expect(rows(page)).toContainText('⇒', { timeout: 45_000 })
  await term.focus()
  await page.keyboard.type(input)
  await page.keyboard.press('Enter')
  if (result) await expect(rows(page)).toContainText(result)
}
