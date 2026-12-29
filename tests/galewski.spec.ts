import { expect, test } from '@playwright/test'

test('Galewski links the mission, author and a passport that predates the new order', async ({page}) => {
  await page.route('https://upload.wikimedia.org/**', route => route.abort())
  await page.goto('#passports')
  for (const lang of ['be', 'ru']) {
    await page.locator('[data-lang="' + lang + '"]').click()
    await page.locator('.pc a[href="#galewski"]').click()
    const card = page.locator('.gp')
    await expect(card.locator('h1')).toContainText(lang === 'be' ? 'Галеўскага' : 'Галевского')
    await expect(page.locator('#mainnav a[href="#passports"]')).toHaveAttribute('aria-current', 'page')
    await expect(card.locator('time')).toHaveText(['1919', '1920-11-04', '1920-12'])
    await expect(card.locator('.gp-note')).toContainText(lang === 'be' ? 'замоўленых' : 'заказанных')
    await expect(card.locator('a[href^="https:"]')).toHaveCount(5)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    for (const hash of ['p-P008', 'event-E025', 'event-E070', 'map?period=1919&city=berlin']) {
      await card.locator('a[href="#' + hash + '"]').click()
      await page.locator('#view a[href="#galewski"]').click()
      await expect(card).toBeVisible()
    }
    for (const n of [6,4]) {
      await card.locator('a[href="#passports?id=klara&page=' + n + '"]').click()
      await expect(page.locator('.pc-record h2')).toContainText('Клара')
      await expect(page.locator('.pc-counter b').first()).toHaveText(String(n))
      if (n === 6) {
        await expect(page.locator('.pc-caption')).toContainText(lang === 'be' ? 'Галеўскага' : 'Галевского')
        await page.locator('.pc a[href="#galewski"]').click()
      } else await page.goBack()
      await expect(card).toBeVisible()
    }
    await card.locator('.back').click()
    await expect(page.locator('.pc-catalogue')).toBeVisible()
  }
})

test('A passport search survives changing languages', async ({page}) => {
  await page.goto('#passports')
  const search = page.locator('#pc-name')
  await search.fill('№ 1009')
  await page.locator('[data-lang=ru]').click()
  await expect(page.locator('.pc-catalogue summary')).toContainText('Выбрать паспорт')
  await expect(search).toHaveValue('№ 1009')
  await expect(page.locator('.pc-groups a')).toHaveCount(1)
  await expect(page.locator('.pc-groups a')).toHaveAttribute('href', '#passports?id=klara')
})

test('Galewski can be found by the printer’s various names', async ({page}) => {
  await page.goto('#home')
  await page.locator('#find').click()
  for (const term of ['Галеўскага', 'Галевский', 'Józef Galewski', 'Josef Galewski']) {
    await page.locator('#query').fill(term)
    await expect(page.locator('#results a[href="#galewski"]')).toBeVisible()
  }
})
