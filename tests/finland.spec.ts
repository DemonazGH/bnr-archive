import { test, expect } from '@playwright/test'
import data from '../data/finland-1919.json' with { type: 'json' }

test('Finland · sources, network, deep links and languages', async ({page}) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#finland-1919"]').click()
  const record = page.locator('#fi-record')
  const dates = page.locator('.fi-dates button')
  const pins = page.locator('.fi-pin')
  await expect(page.locator('[data-dir="-1"]')).toBeDisabled()
  for (const [j, lang] of ['be','ru'].entries()) {
    await page.locator('[data-lang="'+lang+'"]').click()
    await expect(page.locator('.fi h1')).toHaveText(data.title[j])
    for (const [i,row] of data.tracks.entries()) {
      await (i % 2 === j ? dates : pins).nth(i).click()
      await expect(record.locator('h3')).toHaveText(row.title[j])
      await expect(record.locator('a')).toHaveAttribute('href',row.url)
      await expect(page.locator('[data-edge].fi-on')).toHaveAttribute('data-edge',row.id)
      await expect(page.locator('[data-node].fi-on')).toHaveCount(2)
      for (const person of [row.from,row.to])
        await expect(page.locator('[data-node="'+person+'"]')).toHaveClass(/fi-on/)
      await expect(dates.nth(i)).toHaveAttribute('aria-pressed','true')
      await expect(pins.nth(i)).toHaveAttribute('aria-pressed','true')
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await expect(page).toHaveURL(new RegExp('doc='+row.id+'$'))
    }
    await expect(page.locator('[data-dir="1"]')).toBeDisabled()
    await page.locator('[data-dir="-1"]').click()
    await page.reload()
    await expect(record.locator('h3')).toHaveText(data.tracks[5].title[j])
  }
  await page.locator('[data-lang="be"]').click()
  await expect(record.locator('h3')).toHaveText(data.tracks[5].title[0])
  await page.locator('.fi a[href="#p-P017"]').click()
  await page.locator('#view a[href="#finland-1919"]').click()
  await page.locator('.fi a[href="#baltic-1919?step=helsinki"]').click()
  await expect(page.locator('#bt-select')).toHaveValue('helsinki')
  await page.locator('.bt a[href="#finland-1919"]').click()
  await page.goto('./#finland-1919?doc=missing')
  await expect(dates.first()).toHaveAttribute('aria-pressed','true')
})
