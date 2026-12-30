import { expect, test } from '@playwright/test'
import locations from '../data/locations.json' with { type: 'json' }

const places = [
  [1917, 'odesa', 'E131', '#odesa-1919', '.od h1'],
  [1919, 'odesa', 'E132', '#odesa-1919?stop=odesa', '.od-pin[data-stop="0"][aria-pressed=true]'],
  [1919, 'warsaw', 'E044', '#prague-1919?city=warsaw', '#dp-choice [data-id=warsaw][aria-pressed=true]'],
  [1919, 'copenhagen', 'E133', '#lurie', '#view h1'],
  [1921, 'bialystok', 'E134', '#geneva-1923?step=1', '.gn-detail .eyebrow'],
  [1921, 'hague', 'E135', '#geneva-1923?step=2', '.gn-detail .eyebrow'],
  [1926, 'lugano', 'E128', '#zacharka-1928', '#view h1'],
] as const

test('Map stories keep their period, event, language and article section', async ({page}) => {
  await page.goto('#map')
  for (const lang of ['be','ru'] as const) {
    await page.locator('[data-lang="' + lang + '"]').click()
    for (const [period,city,event,href,section] of places) {
      await page.goto('#map?period=' + period + '&city=' + city)
      await expect(page.locator('#bm-title')).toHaveText(locations.places[city][lang])
      await expect(page.locator('.bm-event')).toHaveAttribute('href', '#event-' + event)
      const read = page.locator('.bm-story')
      await expect(read).toHaveAttribute('href', href)
      await read.click()
      await expect(page.locator(section)).toBeVisible()
      if (city === 'hague' || city === 'bialystok')
        await expect(page.locator(section)).toHaveText(city === 'hague' ? '11.07.1923' : '02.07.1923')
      await page.goBack()
      await expect(page.locator('#bm-city')).toHaveValue(city)
      await expect(page.locator('.bm-story')).toHaveAttribute('href', href)
    }
  }
})

test('All pins fit the map in each period, including on narrow screens', async ({page}) => {
  for (const width of [320,375,860,1280]) {
    await page.setViewportSize({width,height:900})
    for (const [period,city] of [[1917,'odesa'],[1919,'warsaw'],[1921,'hague'],[1926,'lugano']]) {
      await page.goto('#map?period=' + period + '&city=' + city)
      await expect(page.locator('.bm-label[aria-current]')).toHaveAttribute('href',new RegExp('city=' + city + '$'))
      const pins = page.locator('.bm-dot')
      await expect(pins).toHaveCount(await page.locator('#bm-city option').count())
      await expect(page.locator('.bm-label')).toHaveCount(await pins.count())
      expect(await page.locator('.bm-chart').evaluate(el => {
        const box = el.getBoundingClientRect()
        return [...el.querySelectorAll('.bm-dot, .bm-label rect')].every(node => {
          const r = node.getBoundingClientRect()
          return r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom
        }) && document.documentElement.scrollWidth <= innerWidth
      }), String(period) + ' at ' + width).toBe(true)
    }
  }
})
