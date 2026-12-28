import { test, expect } from '@playwright/test'
import data from '../data/baltic-1919.json' with { type: 'json' }

test('Baltic mission · route, sources and Chervyakov', async ({page}) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#baltic-1919"]').click()
  const select = page.locator('#bt-select')
  const detail = page.locator('#bt-detail')
  await expect(page.locator('[data-dir="-1"]')).toBeDisabled()
  await select.focus()
  await page.keyboard.press('ArrowDown')
  await expect(select).toHaveValue('tartu')
  for (const [j, l] of ['be','ru'].entries()) {
    await page.locator('[data-lang="'+l+'"]').click()
    for (const s of data.steps) {
      await select.selectOption(s.id)
      await expect(detail.locator('h3')).toHaveText(s.title[j])
      await expect(detail.locator('a')).toHaveCount(s.report ? 2 : 1)
      await expect(page.locator('.bt-active')).toHaveAttribute('data-leg', s.id)
      await expect(page).toHaveURL(new RegExp('step='+s.id+'$'))
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    await expect(page.locator('[data-dir="1"]')).toBeDisabled()
    await page.locator('[data-dir="-1"]').click()
    await expect(select).toHaveValue('kaunas')
    await page.locator('.bt-ticket').click()
    await expect(select).toBeFocused()
    await expect(detail).toContainText('250')
    await page.reload()
    await expect(select).toHaveValue('tampere')
  }
  await page.locator('[data-lang="be"]').click()
  await expect(select).toHaveValue('tampere')
  await page.locator('.bt a[href="#p-P061"]').click()
  await expect(page.locator('#view')).toContainText('27 кастрычніка')
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('#view')).toContainText('Дата мандата')
  await page.locator('#view a[href="#baltic-1919?step=tampere"]').click()
  await expect(select).toHaveValue('tampere')
  await page.goto('./#baltic-1919?step=unknown')
  await expect(select).toHaveValue('vilnius')
})
