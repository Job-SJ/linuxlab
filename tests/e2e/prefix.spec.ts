import { expect, test } from '@playwright/test'
import { boot, check, command, firstExercise } from './terminal'

test('production assets, direct routes, refresh, and real runtime under /linuxlab/', async ({ page, request, baseURL }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Overzicht', level: 1 })).toBeVisible()
  await page.getByRole('navigation', { name: 'Hoofdnavigatie' }).getByRole('link', { name: 'Cursussen' }).click()
  expect(page.url()).toBe(new URL('cursussen', baseURL).href)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Cursussen', level: 1 })).toBeVisible()
  await page.getByRole('link', { name: 'Starten' }).click()
  expect(page.url()).toBe(new URL(firstExercise, baseURL).href)
  const root = new URL('./', baseURL)
  const image = new URL('runtime/debian.erofs', root).href
  const range = { Range: 'bytes=8192-12287' }
  const identity = await request.get(image, { headers: { ...range, 'Accept-Encoding': 'identity' } })
  const negotiated = await request.get(image, { headers: { ...range, 'Accept-Encoding': 'zstd, gzip' } })
  for (const disk of [identity, negotiated]) {
    expect(disk.status()).toBe(206)
    expect(disk.headers()['content-range']).toMatch(/^bytes 8192-12287\/\d+$/)
  }
  const bytes = await identity.body()
  expect(bytes.length).toBe(4096)
  expect((await negotiated.body()).equals(bytes)).toBe(true)
  const wasm = page.waitForResponse((response) => response.url().startsWith(new URL('assets/unkernel-', root).href) && response.url().endsWith('.wasm'))
  const worker = page.waitForEvent('worker')
  const response = await page.reload()
  expect(response?.headers()['cross-origin-embedder-policy']).toBe('require-corp')
  expect(await page.evaluate(() => crossOriginIsolated)).toBe(true)
  await boot(page)
  expect((await wasm).headers()['content-type']).toBe('application/wasm')
  expect((await worker).url()).toMatch(/^blob:/)
  await command(page, "mkdir -p notities; echo 'Hallo Linux!' > notities/welkom.txt; wc -c < notities/welkom.txt", '13')
  await check(page).click()
  await expect(page.getByText('De map en het welkomstbestand zijn correct.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Eerder voltooid', { exact: true })).toBeVisible()
  await boot(page)
  await check(page).click()
  await expect(page.getByText('De map en het welkomstbestand zijn correct.')).toBeVisible()
})
