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
      await expect(detail.locator('a')).toHaveCount(s.id === 'helsinki' ? 3 : s.report ? 2 : 1)
      if (s.id === 'helsinki') {
        const source = 'a[href="https://digi.kansalliskirjasto.fi/sanomalehti/binding/1176105?page=5"]'
        await expect(detail.locator(source)).toHaveText(/№ 330/)
        await expect(detail).toContainText(j ? '4 декабря' : '4 снежня')
        await expect(page.locator('.od-body section').filter({ has: page.locator(source) }))
          .toContainText(j ? '12 ноября 1919' : '12 лістапада 1919')
        await expect(page.locator('.od-sources')).toContainText('Tietoja Walko-Wenäjän tasawallasta')
      }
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
