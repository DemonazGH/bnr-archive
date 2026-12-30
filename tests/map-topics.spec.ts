import { expect, test, type Page } from '@playwright/test'
import locations from '../data/locations.json' with { type: 'json' }
import events from '../data/events.json' with { type: 'json' }

async function choose(page: Page, topic: string) {
  const menu = page.locator('#bm-topic')
  if (await menu.isVisible()) await menu.selectOption(topic)
  else await page.locator('.bm-topics a[data-topic="' + topic + '"]').press('Enter')
  await expect(page.locator('.bm-topics [aria-current]')).toHaveAttribute('data-topic', topic)
}

test('Topic follows the city, language, reload and browser history', async ({page}) => {
  await page.goto('#map?period=1919&city=riga')
  await expect(page.locator('#bm-city')).toHaveValue('riga')
  await choose(page, 'passports')
  await expect(page.locator('.bm-event')).toHaveCount(2)
  await expect(page.locator('.bm-status')).toContainText('Гарадоў · 4')
  await expect(page.locator('#bm-city option[value=narva]')).toHaveCount(0)
  await page.locator('#bm-city').selectOption('liepaja')
  await expect(page).toHaveURL(/city=liepaja&topic=passports$/)
  await page.locator('[data-lang=ru]').click()
  await page.reload()
  await expect(page.locator('#bm-title')).toHaveText('Либава сейчас Лиепая')
  await expect(page.locator('.bm-status')).toContainText('Событий · 2')
  await page.locator('.bm-label[href*="city=riga"]').click()
  await expect(page.locator('#bm-city')).toHaveValue('riga')
  await expect(page.locator('.bm-event')).toHaveCount(2)
  await page.locator('.bm-event').first().click()
  await expect(page).toHaveURL(/#event-E040$/)
  await page.goBack()
  await expect(page.locator('#bm-topic')).toHaveValue('passports')
  await page.locator('.bm-status a').click()
  await expect(page.locator('#bm-topic')).toHaveValue('')
  await expect(page.locator('#bm-city')).toHaveValue('riga')
  await expect(page.locator('#bm-city option[value=narva]')).toHaveCount(1)
})

test('Unavailable period can be widened without changing the topic', async ({page}) => {
  await page.goto('#map?period=1917&city=odesa')
  await expect(page.locator('.bm-journey')).toBeVisible()
  await choose(page, 'missions')
  await expect(page.locator('.bm-journey, .bm-route')).toHaveCount(0)
  await choose(page, 'passports')
  await expect(page.locator('.bm-empty')).toBeVisible()
  await expect(page.locator('.bm-event, .bm-pin, #bm-city')).toHaveCount(0)
  await page.locator('.bm-empty a').first().click()
  await expect(page.locator('.bm-pin')).toHaveCount(7)
  await page.locator('.bm-periods a[href*="period=1921"]').click()
  await expect(page.locator('#bm-topic')).toHaveValue('passports')
  await expect(page.locator('.bm-pin')).toHaveCount(3)
  await expect(page.locator('.bm-route')).toHaveCount(0)
  await choose(page, 'government')
  await expect(page.locator('.bm-route')).toHaveCount(1)
  await page.goto('#map?city=prague&topic=unknown')
  await expect(page.locator('#bm-topic')).toHaveValue('')
  await expect(page.locator('.bm-event')).toHaveAttribute('href', '#event-E130')
})

test('Period and topic combinations match the complete city and event catalogue', async ({page}) => {
  test.setTimeout(60_000)
  await page.setViewportSize({width:320,height:820})
  const years = new Map(events.map(e => [e.id,e.y]))
  for (const period of [null, ...locations.periods]) {
    for (const topic of ['', ...Object.keys(locations.topics)]) {
      const entries = locations.episodes.filter(e => {
        const year = years.get(e.event)!
        return (!period || (year >= period.from && year <= period.to)) && (!topic || e.topics.includes(topic))
      })
      const cities = [...new Set(entries.map(e => e.city))].sort()
      const count = new Set(entries.map(e => e.event)).size
      await page.goto('#map?period=' + (period?.from ?? 'all') + '&topic=' + topic)
      await expect(page.locator('#bm-topic')).toHaveValue(topic)
      await expect(page.locator('.bm-status')).toContainText('Гарадоў · ' + cities.length + ' Падзей · ' + count)
      await expect(page.locator('.bm-dot')).toHaveCount(cities.length)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (!cities.length) continue
      const ids = await page.locator('#bm-city option').evaluateAll(options =>
        options.map(o => o.getAttribute('value')).sort())
      expect(ids).toEqual(cities)
      await expect(page.locator('.bm-label[aria-current]')).toBeVisible()
      const selected = await page.locator('#bm-city').inputValue()
      const shown = await page.locator('.bm-event').evaluateAll(links => links.map(a => a.getAttribute('href')))
      expect(shown).toEqual(entries.filter(e => e.city === selected).map(e => '#event-' + e.event))
    }
  }
})
