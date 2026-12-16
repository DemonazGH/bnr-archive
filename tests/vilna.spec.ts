import { test, expect } from '@playwright/test'
import data from '../data/vilna.json' with { type: 'json' }

test('Follow the Vilna protest from the League entry through the Secretariat notes', async ({ page }) => {
  await page.goto('#league?id=vilna-1934')
  await page.locator('.ln-detail a[href="#vilna-1934"]').click()
  const article = page.locator('article.vn-story')
  await expect(article.locator('h1')).toHaveText('Пратэст з Вільні')
  await expect(article.locator('aside dt')).toHaveText(data.signers.map(person => person.name))
  await expect(article.locator('a[href="#event-E010"]')).toBeVisible()
  await article.locator('a[href$="part=registry"]').click()
  await expect(page.locator('#vilna-registry')).toBeFocused()
  await expect(article.locator('time')).toHaveText(['24.09', '08.10', '09.10', '10.10', '11.10'])
  await expect(article.locator('blockquote[lang="en"]')).toContainText('no acknowledgment be sent')
  await expect(article.locator('a[href="#zacharka-1932?part=form-a"]')).toBeVisible()
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('#vilna-registry')).toBeInViewport()
  await expect(article.locator('.vn-result')).toContainText('ни решения по существу протеста')
  await expect(article.locator('a[href*="ungeneva.org/admission-of-ussr"]')).toContainText('R3637/1/10502/10502/Jacket1')
  await article.locator('a[href="#league?id=vilna-1934"]').click()
  await expect(page.locator('.ln-detail')).toContainText('Белорусский национальный комитет в Вильне')
})

test('Read the full Belarusian translation in both interfaces and download the reading copy', async ({ page }) => {
  await page.goto('#stories')
  await page.locator('#view a[href="#vilna-1934"]').click()
  await page.locator('.vn-head a[href$="part=translation"]').click()
  await expect(page.locator('#vilna-translation')).toBeFocused()
  await page.reload()
  const letter = page.locator('.vn-letter[lang="be"]')
  for (const language of ['be', 'ru']) {
    if (language === 'ru') await page.locator('[data-lang="ru"]').click()
    await expect(page.locator('#vilna-translation')).toBeInViewport()
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await expect(letter.locator(':scope > p')).toHaveText([...data.translation.preamble, data.translation.closing])
    await expect(letter.locator('ol li')).toHaveText(data.translation.grounds)
    await expect(letter.locator('footer p')).toHaveText(data.translation.signatures)
    await expect(letter).toContainText('25 сакавіка 1918 года')
    await expect(letter).toContainText('знішчыць беларускі народ як нацыю')
    await expect(letter.locator('footer p')).toHaveCount(5)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
  }
  const download = page.waitForEvent('download')
  await page.locator('.vn-translation a[download]').click()
  const file = await download
  expect(file.suggestedFilename()).toBe('vilna-1934-be.pdf')
  expect(await file.failure()).toBeNull()
})

test('Find Vilna by the shelfmark and a signer', async ({ page }) => {
  await page.goto('#home')
  await page.locator('#find').click()
  const result = page.locator('#results a[href="#vilna-1934"]')
  for (const query of ['R3637/1/10502/10502', 'Манцэвіч 1934']) {
    await page.locator('#query').fill(query)
    await expect(result).toBeVisible()
  }
  await result.click()
  await expect(page.locator('#vilna-signers')).toHaveText('Пяць подпісаў')
})
