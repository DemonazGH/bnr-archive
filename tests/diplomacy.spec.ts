import { expect, test } from '@playwright/test'
import prague from '../data/prague-1919.json' with { type: 'json' }
import ladnov from '../data/ladnov-1920.json' with { type: 'json' }

test('Correspondence in Prague, keyboard, links and language', async ({page}) => {
  await page.goto('#stories')
  await page.locator('#view a[href="#prague-1919"]').click()
  const detail = page.locator('#dp-detail')
  for (const n of prague.nodes) {
    const button = page.locator('#dp-choice [data-id="' + n.id + '"]')
    await button.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed','true')
    await expect(detail).toContainText(n.person[0])
    await expect(detail.locator('a[href="' + n.href + '"]')).toBeVisible()
    await expect(page).toHaveURL(new RegExp('city=' + n.id + '$'))
  }
  await page.locator('[data-lang="ru"]').click()
  await page.reload()
  await expect(detail).toContainText('Евгений Ладнов')
  await detail.locator('a[href="#p-P031"]').click()
  await page.locator('#view a[href="#ladnov-1920"]').first().click()
  await expect(page.locator('.dp h1')).toHaveText(ladnov.title[1])
})

test('Dumont evidence and three separate days', async ({page}) => {
  await page.goto('#ladnov-1920?source=unknown')
  await expect(page.locator('#dp-detail')).toContainText('Bulletin')
  for (const s of ladnov.sources) {
    await page.locator('#dp-choice [data-id="' + s.key + '"]').click()
    await expect(page.locator('#dp-detail a')).toHaveAttribute('href',s.url)
    await expect(page.locator('#dp-detail')).toContainText(s.text[0])
  }
  await page.reload()
  await expect(page.locator('[data-id="notes"]')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.dp-days li')).toHaveCount(3)
  await page.locator('.dp-days a').first().click()
  await expect(page.locator('.g20-day')).toHaveAttribute('data-kind','press')
  await page.locator('.g20-day a[href="#ladnov-1920"]').click()
  await expect(page.locator('.dp blockquote')).toHaveText('«' + ladnov.quote + '»')
})

test('No overlap or overflow in either story', async ({page}) => {
  for (const slug of ['prague-1919','ladnov-1920']) {
    await page.goto('#' + slug)
    await expect(page.locator('.dp h1')).toHaveText(slug === 'prague-1919' ? prague.title[0] : ladnov.title[0])
    for (const width of [320,375,768,860,1280]) {
      await page.setViewportSize({width,height:800})
      const clean = await page.locator('#dp-choice').evaluate(async el => {
        await document.fonts.ready
        const rects = Array.from(el.querySelectorAll('button'), b => b.getBoundingClientRect())
        return document.documentElement.scrollWidth <= window.innerWidth && rects.every((a,i) =>
          rects.slice(i+1).every(b => b.left >= a.right || b.right <= a.left || b.top >= a.bottom || b.bottom <= a.top))
      })
      expect(clean,slug + ' @' + width).toBe(true)
    }
  }
})
