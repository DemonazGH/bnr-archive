import { test, expect } from '@playwright/test'
import data from '../data/prometheus.json' with { type: 'json' }

test('The speaker is linked to the congress and the committee to the League record', async ({ page }) => {
  await page.goto('#p-P052')
  const view = page.locator('#view')
  await expect(view).toContainText('24–25 сакавіка 1918')
  await expect(view.locator('a[href="#league?person=P052"]')).toHaveCount(0)
  await view.locator('a[href="#prometheus-1936"]').click()
  const article = view.locator('article.prom-story')
  await expect(article.locator('h1')).toHaveText(data.title[0])
  await expect(page.locator('#mainnav a[href="#stories"]')).toHaveAttribute('aria-current', 'page')
  await article.locator('a[href$="part=press"]').click()
  await expect(page.locator('#prom-press')).toBeFocused()
  await expect(article.locator('blockquote')).toHaveText(data.press.map(p => p.name))
  await article.locator('a[href$="part=geneva"]').click()
  await expect(page.locator('#prom-geneva')).toBeFocused()
  for (const language of [0, 1]) {
    if (language) await page.locator('[data-lang="ru"]').click()
    await expect(article.locator('h1')).toHaveText(data.title[language])
    await expect(article).toContainText(data.mandate[language])
    await expect(article.locator('dt')).toHaveText(['White Ruthenia', 'Ruthénie Blanche'])
    await expect(article.locator('time')).toHaveText(data.timeline.map(d => d.date))
    await expect(article.locator('a[href^="https://archives.ungeneva.org/"]')).toContainText('R3630/1/5028/2692/Jacket1')
    await expect(article.locator('a[href="#p-P052"]')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
  }
  await article.locator('a[href="#league?id=prometheus-1936"]').click()
  await page.locator('#ln-year').selectOption('1936')
  await page.locator('#ln-group').selectOption('other')
  const card = page.locator('.ln-detail')
  await expect(card.locator('.ln-received')).toBeVisible()
  await expect(card).toContainText('Ливицкий')
  await expect(card.locator('a[href="#p-P052"]')).toHaveCount(0)
  await expect(card.locator('a[href="#prometheus-1936"]')).toBeVisible()
  await card.locator('a[href="#documents?id=prometheus-1936"]').click()
  await page.locator('.dc-detail a[href="#prometheus-1936"]').click()
  await expect(article.locator('h1')).toHaveText(data.title[1])
})

test('Find the congress by name, language, journal, and archival reference', async ({ page }) => {
  await page.goto('#stories')
  await expect(page.locator('#view a[href="#prometheus-1936"]')).toBeVisible()
  await page.locator('#find').click()
  const result = page.locator('#results a[href="#prometheus-1936"]')
  for (const query of ['Прамэтэй', 'Станкевич 1936', 'R3630/1/5028/2692', 'Тризуб Станкевіч', 'White Ruthenia']) {
    await page.locator('#query').fill(query)
    await expect(result).toBeVisible()
  }
  await result.click()
  await expect(page.locator('#prom-geneva')).toBeVisible()
})
