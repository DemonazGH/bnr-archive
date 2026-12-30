import { expect, test } from '@playwright/test'

test('Lurie · sources, correspondence and five documentary connections', async ({ page }) => {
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
    for (const [i, ref] of ['2273', '2889', '2694', '2898', '2344–2346'].entries()) {
      const button = article.locator('button').nth(i)
      await button.focus()
      await button.press('Enter')
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(article.locator('#lu-detail')).toContainText(ref)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    }
    await article.locator('#lu-detail a[href="#p-P070"]').click()
    await expect(page.locator('#view h1')).toHaveText(lang === 'be' ? 'Л. Гендэліёвіч' : 'Л. Генделиович')
    await expect(page.locator('#view .prose strong').first()).toHaveText(
      lang === 'be' ? 'Верагодная ідэнтыфікацыя.' : 'Вероятная идентификация.',
    )
    await expect(page.locator('#view .prose')).toContainText('Leo Lipko Hendeliovitz')
    await expect(page.locator('#view .prose')).toContainText('Къ отношенію № 50')
    await expect(page.locator('#view .facts a[href="#source-S175"]')).toBeVisible()
    await expect(page.locator('#view .facts')).not.toContainText('1880')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    await page.locator('#view .prose a[href="#p-P069"]').click()
    await expect(page.locator('#view .prose a[href="#p-P070"]')).toBeVisible()
    await expect(page.locator('#view h1')).toContainText(author)
    await expect(page.locator('.nc-portrait img')).toHaveJSProperty('naturalWidth', 600)
    await expect(page.locator('#view a[href="#source-S168"]').first()).toBeVisible()
    await page.locator('#view a[href="#lurie"]').click()
  }
})
