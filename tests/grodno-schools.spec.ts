import { expect, test } from '@playwright/test'
import story from '../data/grodno-schools.json' with { type: 'json' }

test('Schools · three settlements and the source for each in both languages', async ({page}) => {
  await page.goto('#stories')
  await page.locator('#view a[href="#grodno-schools"]').click()
  const article = page.locator('article.gs')
  await expect(page.locator('#mainnav [aria-current=page]')).toHaveAttribute('href','#stories')
  const pin = article.locator('.gs-pin')
  await expect(pin).toHaveCount(3)
  for (const [i,lang] of ['be','ru'].entries()) {
    await page.locator('[data-lang='+lang+']').click()
    await expect(article.locator('h1')).toHaveText(story.title[i])
    for (const place of story.places) {
      const current = article.locator('.gs-pin[data-place="'+place.id+'"]')
      const row = article.locator('.gs-choices [data-place="'+place.id+'"]')
      await (i ? row : current).click()
      for (const b of [current,row]) await expect(b).toHaveAttribute('aria-pressed','true')
      const note = article.locator('#gs-notes section:visible')
      await expect(note.locator('h3')).toHaveText(place.heading[i])
      await expect(note.getByRole('link').last()).toHaveAttribute('href',place.extraUrl)
      await expect(page).toHaveURL(new RegExp('grodno-schools[?]place='+place.id+'$'))
    }
    await expect(article.locator('tbody tr')).toHaveCount(3)
    const cells = await article.locator('tbody td').allTextContents()
    expect(cells).toEqual(['3','327','7','3','274','8','3','257','—'])
    await article.locator('summary').last().click()
    await expect(article.locator('details[open] li')).toHaveCount(5)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.reload()
  await expect(article.locator('[data-note=viercialishki]')).toBeVisible()
  await page.locator('[data-lang=be]').click()
  await expect(article.locator('[data-note=viercialishki]')).toBeVisible()
  await article.locator('a[href^="#belvedere"]').click()
  await page.locator('.bv a[href="#grodno-schools"]').click()
  await expect(article).toBeVisible()
})

test('Schools · keyboard, narrow map, fallback and catalogue', async ({page}) => {
  await page.setViewportSize({width:320,height:780})
  await page.goto('#grodno-schools?place=missing')
  const article = page.locator('article.gs')
  await expect(article.locator('[data-note=hrodna]')).toBeVisible()
  await article.locator('.gs-pin[data-place=krynki]').press('Enter')
  await expect(article.locator('.gs-choices [data-place=krynki]')).toBeFocused()
  await expect(article.locator('[data-note=krynki]')).toBeVisible()
  await page.evaluate(()=>document.fonts.ready)
  const bounds = await article.locator('.gs-plot').boundingBox()
  const buttons = await article.locator('.gs-pin').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()))
  for (const [i, box] of buttons.entries()) {
    expect(box.width).toBeGreaterThanOrEqual(44)
    for (const b of buttons.slice(i+1))
      expect(box.right<=b.left || b.right<=box.left || box.bottom<=b.top || b.bottom<=box.top).toBe(true)
  }
  for(const label of await article.locator('.gs-pin span').all()){
    const b = (await label.boundingBox())!
    expect(b.x).toBeGreaterThanOrEqual(bounds!.x)
    expect(b.x+b.width).toBeLessThanOrEqual(bounds!.x+bounds!.width)
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.locator('#find').click()
  for (const term of ['Wiercieliszki','Вертелишки','172/1/233']) {
    await page.locator('#query').fill(term)
    await expect(page.locator('#results a[href="#grodno-schools"]')).toBeVisible()
  }
})
