import { test, expect } from '@playwright/test'
import data from '../data/telegram-1919.json' with { type: 'json' }

test('Telegram · timeline, source links, language and two independent selections', async ({page}) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#telegram-1919"]').click()
  const article = page.locator('.tg')
  const record = article.locator('#tg-record')
  await expect(page.locator('#mainnav [aria-current=page]')).toHaveAttribute('href','#stories')
  await expect(article.locator('img')).toHaveJSProperty('naturalWidth',640)
  await expect(article.locator('[data-day="14"]')).toHaveAttribute('aria-pressed','true')
  for (const [j,lang] of ['be','ru'].entries()) {
    await page.locator('[data-lang='+lang+']').click()
    await expect(article.locator('h1')).toHaveText(data.title[j])
    for (const step of data.steps) {
      await article.locator('[data-day="'+step.day+'"]').click()
      await expect(record.locator('h3')).toHaveText(step.heading[j])
      const links = record.locator('a')
      await expect(links).toHaveCount(step.day === '17' ? 2 : 1)
      await expect(links.first()).toHaveAttribute('href',step.url)
      if (step.day === '17') await expect(links.last()).toHaveAttribute('href',data.evening.url)
    }
    for (const [key,count] of [['press',4],['cities',7],['censorship',5],['people',3]] as const) {
      await article.locator('[data-compare='+key+']').click()
      await expect(article.locator('tbody tr')).toHaveCount(count)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    const roster = article.locator('.tg-roster')
    await expect(roster.locator('a[href^="#p-"]')).toHaveCount(12)
    await expect(roster.locator('a[href^="#bulletin-1919?"]')).toHaveCount(12)
  }
  await article.locator('[data-compare=cities]').click()
  await article.locator('[data-day="14"]').press('ArrowRight')
  await page.reload()
  await expect(article.locator('[data-compare=cities]')).toHaveAttribute('aria-pressed','true')
  await expect(record).toContainText('№ 5')
  await article.locator('[data-compare=people]').click()
  await article.locator('a[href="#bulletin-1919?person=P013"]').click()
  await expect(page.locator('.bu-focus')).toContainText('Гриб')
  await page.locator('.bu a[href="#telegram-1919"]').click()
  await article.locator('a[href="#p-P006"]').click()
  await expect(page.locator('#view h1')).toContainText('Ластовский')
})
test('Telegram · compare both Berlin editions, follow a name and restore the selection', async ({page}) => {
  await page.goto('./#telegram-1919?day=17&compare=press')
  const result = page.locator('#tg-result')
  for (const [i,lang] of ['be','ru'].entries()) {
    await page.locator('[data-lang='+lang+']').click()
    await expect(page.locator('[data-compare=press]')).toHaveText(['Дзве газеты','Две газеты'][i])
    await expect(page.locator('[data-compare=press]')).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('#tg-record')).toContainText('№ 621')
    await expect(result.locator('tbody a')).toHaveCount(4)
    await expect(result.locator('tbody tr').nth(2).locator('td')).toContainText(['Mamońko','Mamorka','Mamonko'])
    await expect(result.locator('tbody tr').nth(3).locator('td')).toContainText(['Łastowski','Lastowski','Lastowsky'])
    await expect(result.locator('.tg-refs a').nth(1)).toHaveAttribute('href',/SNP27646518-19191217-0-4-0-0\/1777,/)
    await expect(result.locator('.tg-refs a').last()).toHaveAttribute('href',data.evening.clip)
    await expect(page.locator('.tg-end a[href="'+data.evening.header+'"]')).toHaveCount(1)
  }
  await page.locator('[data-compare=press]').press('ArrowRight')
  await expect(page.locator('[data-compare=cities]')).toHaveAttribute('aria-pressed','true')
  await page.locator('[data-compare=cities]').press('ArrowLeft')
  await page.reload()
  await expect(result.locator('tbody tr')).toHaveCount(4)
  await result.locator('a[href="#p-P006"]').click()
  await expect(page.locator('#view h1')).toContainText('Ластовский')
})
test('Telegram · search and unknown parameters', async ({ page }) => {
  await page.goto('./#telegram-1919?day=oops&compare=other')
  await expect(page.locator('.tg-roster')).toBeVisible()
  await expect(page.locator('#tg-record')).toContainText('1564')
  await page.locator('#find').click()
  for (const query of ['Berliner Tageblatt','Deutsche Allgemeine Zeitung','Kriozewski']) {
    await page.locator('#query').fill(query)
    await expect(page.locator('#results a[href="#telegram-1919"]')).toBeVisible()
  }
})
