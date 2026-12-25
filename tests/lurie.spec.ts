import { expect, test } from '@playwright/test'

test('Lurie · sources, correspondence and four documented connections', async ({ page }) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#lurie"]').click()
  const article = page.locator('.lu-story')
  for (const [lang, heading, title, author] of [
    ['be', 'Ісак Лур’е і беларускі лён', 'Кастусь Езавітаў', 'Ісак Лур’е'],
    ['ru', 'Исак Лурье и белорусский лён', 'Константин Езовитов', 'Исак Лурье'],
  ]) {
    await page.locator('[data-lang=' + lang + ']').click()
    await expect(article.locator('h1')).toHaveText(heading)
    await expect(article.locator('.lu-docs img')).toHaveCount(19)
    const images = await article.locator('img').evaluateAll(nodes =>
      Promise.all(nodes.map(async node => {
        node.loading = 'eager'
        await node.decode()
        return node.naturalWidth
      })))
    expect(images.every(width => width > 500)).toBeTruthy()
    await expect(article.locator('#lu-detail h3')).toContainText(title)
    for (const [i, ref] of ['2273', '2889', '2694', '2898'].entries()) {
      const button = article.locator('button').nth(i)
      await button.focus()
      await button.press('Enter')
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(article.locator('#lu-detail')).toContainText(ref)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    }
    await article.locator('header a[href="#p-P069"]').click()
    await expect(page.locator('#view h1')).toContainText(author)
    await expect(page.locator('.nc-portrait img')).toHaveJSProperty('naturalWidth', 600)
    await expect(page.locator('#view a[href="#source-S168"]').first()).toBeVisible()
    await page.locator('#view a[href="#lurie"]').click()
  }
})
