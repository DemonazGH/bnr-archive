import { test, expect } from '@playwright/test'
import data from '../data/luzino-1920.json' with { type: 'json' }

test('Luzino · journey, six dates, amounts and direct links', async ({page}) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#luzino-1920"]').click()
  await expect(page.locator('.lz h1')).toHaveText(data.title[0])
  await expect(page.locator('#lz-letter')).toContainText('6130/o')
  await expect(page.locator('.lz-nav button').first()).toBeDisabled()
  await page.locator('[data-stop=luzino]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#lz-stop h3')).toHaveText('Люзін')
  await page.locator('[data-lang=ru]').click()
  await expect(page.locator('#lz-stop h3')).toHaveText('Люзин')
  await page.locator('[data-move="1"]').click()
  await expect(page.locator('#lz-stop')).toContainText('План поездки')
  await expect(page.locator('[data-move="1"]')).toBeDisabled()
  expect((await page.locator('.lz tfoot td').allTextContents()).map(s => Number(s.replace(/\s/g,'')))).toEqual([107200,104700,2500])
  for (const [j, l] of ['be','ru'].entries()) {
    await page.locator('[data-lang="'+l+'"]').click()
    for (const s of data.stops) {
      const pin = page.locator('[data-stop="'+s.id+'"]')
      await pin.click()
      await expect(pin).toHaveAttribute('aria-pressed','true')
      await expect(page.locator('#lz-stop h3')).toHaveText(s.city[j])
    }
    for (const doc of data.timeline) {
      await page.locator('[data-doc="'+doc.id+'"]').click()
      await expect(page.locator('#lz-letter h3')).toHaveText(doc.title[j])
      await expect(page.locator('#lz-letter a')).toContainText(String(doc.edition))
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.locator('.lz-pin span').evaluateAll(labels => labels.every(el => {
      const rect = el.getBoundingClientRect()
      const map = el.closest('.lz-map')!.getBoundingClientRect()
      return rect.width > 0 && rect.height < 2 * parseFloat(getComputedStyle(el).fontSize)
        && rect.left >= map.left && rect.right <= map.right && rect.bottom <= map.bottom
    }))).toBe(true)
  }
  await page.reload()
  await expect(page.locator('#lz-letter time')).toHaveText('1920-09-18')
  await expect(page.locator('#lz-stop h3')).toHaveText('Кёнигсберг')
  await page.locator('.lz a[href="#p-P024"]').click()
  await page.locator('#view a[href="#luzino-1920?doc=appeal"]').click()
  await expect(page.locator('#lz-letter time')).toHaveText('1920-03-09')
})

test('Luzino · passport, biography, fallback and search', async ({page}) => {
  await page.goto('./#passports?id=mamonka')
  await page.locator('#view a[href="#luzino-1920"]').first().click()
  await page.locator('.lz a[href="#p-P055"]').click()
  await page.locator('#view a[href="#luzino-1920"]').click()
  await page.goto('./#luzino-1920?doc=x&stop=y')
  await expect(page.locator('#lz-letter')).toContainText('6130/0')
  await expect(page.locator('#lz-stop h3')).toHaveText('Берлін')
  await page.locator('#find').click()
  for (const term of ['Luzino','6130','Зніклыя сто тысяч марак']) {
    await page.locator('#query').fill(term)
    await expect(page.locator('#results a[href="#luzino-1920"]')).toBeVisible()
  }
})
