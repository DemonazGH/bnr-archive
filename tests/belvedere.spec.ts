import { test, expect } from '@playwright/test'
import story from '../data/belvedere-1919.json' with { type: 'json' }

test('Belvedere · both accounts, all eight complaints, language and permalinks', async ({page}) => {
  await page.goto('#stories')
  await page.locator('#view a[href="#belvedere-1919"]').click()
  const article = page.locator('article.bv')
  const file = article.locator('#bv-file')
  await expect(page.locator('#mainnav [aria-current=page]')).toHaveAttribute('href','#stories')
  await expect(article.locator('.bv-pin')).toHaveCount(7)
  expect(story.records.map(r => r.id).sort()).toEqual([48,49,50,51,52,53,57,75])
  for (const [i,lang] of ['be','ru'].entries()) {
    await page.locator('[data-lang='+lang+']').click()
    await expect(article.locator('h1')).toHaveText(story.title[i])
    for (const item of story.topics) {
      await article.locator('[data-topic="'+item.id+'"]').click()
      await expect(article.locator('#bv-pair')).toContainText(item.left[i])
      await expect(article.locator('#bv-pair')).toContainText(item.right[i])
      await expect(article.locator('#bv-pair a').last()).toHaveAttribute('href',story.sources.letter)
    }
    for (const place of story.places) {
      const pin = article.locator('.bv-pin[data-place="'+place.id+'"]')
      const row = article.locator('.bv-key [data-place="'+place.id+'"]')
      await (i ? row : pin).click()
      await expect(pin).toHaveAttribute('aria-pressed','true')
      await expect(row).toHaveAttribute('aria-pressed','true')
      await expect(file.locator('h3')).toHaveText(place.name[i])
      const entries = story.records.filter(r => r.place === place.id)
      await expect(file.locator('.bv-entry')).toHaveCount(entries.length)
      for (const r of entries) await expect(file).toContainText(r.name[i])
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  }
  await article.locator('.bv-pin[data-place="wierzchlesie"]').press('Enter')
  await page.reload()
  await expect(file.locator('h4')).toHaveCount(2)
  await expect(article.locator('[data-topic="state"]')).toHaveAttribute('aria-pressed','true')
  await page.locator('[data-lang=be]').click()
  await expect(file).toContainText('№ 57')
  await article.locator('a[href="#p-P004"]').click()
  await expect(page.locator('#view h1')).toContainText('Луцкевіч')
  await page.locator('#view a[href="#belvedere-1919"]').click()
  await expect(article.locator('h1')).toHaveText(story.title[0])
})

test('Belvedere · narrow layout, fallback and catalogue search', async ({page}) => {
  await page.setViewportSize({width:320,height:720})
  await page.goto('#belvedere-1919?topic=missing&place=unknown')
  await expect(page.locator('#bv-file h4')).toContainText('№ 50')
  await expect(page.locator('[data-topic=schools]')).toHaveAttribute('aria-pressed','true')
  const pins = await page.locator('.bv-pin').evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()))
  for (const [i,a] of pins.entries()) {
    expect(a.width).toBeGreaterThanOrEqual(24)
    for (const b of pins.slice(i+1))
      expect(a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top).toBe(true)
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.locator('#find').click()
  for (const term of ['Матэйчук','Осмоловский','Лапеница','582/2/46']) {
    await page.locator('#query').fill(term)
    await expect(page.locator('#results a[href="#belvedere-1919"]')).toBeVisible()
  }
})
