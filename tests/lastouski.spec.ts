import { test, expect } from '@playwright/test'

const passport = '#passports?id=lastouski'

test('Find passport 101, open the portrait, the extension and the Swiss visa', async ({ page }) => {
  await page.goto('#passports')
  const catalogue = page.locator('.pc-catalogue')
  await catalogue.getByRole('searchbox').fill('№ 101')
  await expect(catalogue.locator('nav a')).toHaveCount(1)
  await catalogue.locator('nav a').click()
  await expect(page.locator('.pc-record h2')).toHaveText('Вацлаў Ластоўскі')
  await expect(page.locator('.pc-type b')).toHaveText('№ 101')
  await expect(page.locator('.pc-type')).toContainText('Фота · 13')
  await expect(page.locator('.pc-note')).toHaveCount(0)
  // The portrait opens the gallery at full archive resolution.
  const image = page.locator('.pc-stage img')
  await expect(image).toHaveAttribute('src', /photos\/lastouski\/eais-00437\.jpg$/)
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalHeight)).toBe(1892)
  await expect(page.locator('.pc-caption h3')).toContainText('Арк. 146 адв.')
  await expect(page.locator('.pc-credit')).toContainText('F. 582, ap. 1, b. 45, l. 146v · EAIS 00437')
  await expect(page.locator('.pc-credit')).toContainText('Viešoji sritis')
  await expect(page.locator('.pc-transcript')).toContainText('Менску 15 сьнежня 1919')
  await expect(page.locator('.pc-previews button')).toHaveCount(13)
  // Signer, extension signer and both sources lead back to this passport.
  for (const hash of ['p-P006', 'p-P007', 'p-P010', 'event-E060', 'source-S142']) {
    await page.goto('#' + hash)
    await page.locator(`#view a[href="${passport}"]`).first().click()
    await expect(page.locator('.pc-type')).toContainText('№ 101')
  }
  await expect(page.locator('.pc-provenance div:has(> a[href="#p-P007"])')).toContainText('Падпісаў пашпарт')
  await expect(page.locator('.pc-provenance a[href*="knihi-online"]')).toContainText('1568')
  await page.locator('.pc-toolbar select').selectOption({ index: 4 })
  await expect(page).toHaveURL(/&page=5$/)
  await expect(page.locator('.pc-transcript')).toContainText('да 15 чэрвеня 1921')
  await expect(page.locator('.pc-credit')).toContainText('l. 146b · EAIS 00440')
  // Repeated frames keep both EAIS labels.
  await page.locator('.pc-previews button').nth(11).click()
  await expect(page.locator('.pc-credit')).toContainText('EAIS 00447 = 00448')
  await page.locator('.pc-previews button').nth(12).click()
  await expect(page.locator('.pc-credit')).toContainText('EAIS 00450, 00449')
  await page.locator('.pc-previews button').nth(6).click()
  await expect(page.locator('.pc-caption')).toContainText('Удзелу ў пасяджэннях віза не пацвярджае')
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.pc-caption h3')).toContainText('Немецкая и швейцарская визы')
  await page.reload()
  await expect(page.locator('.pc-toolbar select')).toHaveValue('6')
  await expect(page.locator('.pc-transcript')).toContainText('Romanshorn (Einreise)')
  await page.locator('[data-zoom]').click()
  await page.locator('[data-plus]').click()
  await expect(page.locator('[data-fit]')).toHaveText('150%')
  await page.keyboard.press('Escape')
  await expect(page.locator('.pc-gallery dialog')).not.toBeVisible()
  await page.goto('#passport-issuance?id=renewal')
  await page.locator('.pi-current a[href="' + passport + '"]').click()
  await expect(page.locator('.pc-type b')).toHaveText('№ 101')
})

test('Follow the dated route from Minsk to Geneva and back to Kaunas', async ({ page }) => {
  await page.goto(passport)
  await expect(page.locator('.pc-geo h2')).toContainText('паездкі 1919–1921 гадоў')
  await page.locator('.pc-journey-link').click()
  const map = page.locator('.pm-journey')
  const info = map.locator('.pm-info')
  const date = map.locator('.pj-count')
  const next = map.locator('[data-forward]')
  await expect(map.locator('.pj-intro')).toContainText('Месца выдачы (Мінск)')
  await expect(map.locator('.pj-intro')).not.toContainText('Гродна')
  await expect(map.locator('[data-step]')).toHaveCount(22)
  await expect(map.locator('.pm-pin')).toHaveCount(10)
  await expect(map.locator('.pm-leg')).toHaveCount(14)
  await expect(map.locator('[data-step][data-trace="false"]')).toHaveCount(7)
  await expect(map.locator('.pm-pin[data-trace="false"]')).toHaveCount(2)
  await expect(info).toContainText('Мінск · Выдача')
  await expect(map.locator('.pm-leg.pj-active')).toHaveCount(0)
  // A visa destination is not on the path.
  await map.locator('.pm-pin').filter({ hasText: 'Прага' }).click()
  await expect(date).toContainText('1920-10-28')
  await expect(info.locator('.pj-off')).toBeVisible()
  await expect(map.locator('.pm-leg.pj-active')).toHaveCount(0)
  // Repeated visits share one marker and keep their own dates.
  const riga = map.locator('.pm-pin').filter({ hasText: 'Рыга' })
  await riga.click()
  await expect(date).toContainText('1920-04-24')
  await riga.click()
  await expect(date).toContainText('1920-06-15')
  await riga.click()
  await expect(date).toContainText('1920-10-06')
  await riga.click()
  await expect(date).toContainText('1921-02-28')
  await expect(riga).toHaveAttribute('aria-label', /1920-04-24 · 1920-06-15 · 1920-10-06 · 1921-02-28/)
  await map.locator('[data-step="13"]').click()
  await expect(info).toContainText('Жэнева · Права на побыт')
  await expect(info).toContainText('не пацвярджаюць')
  await expect(info.locator('a[href^="https://"]')).toHaveCount(2)
  await expect(info.locator('.pj-links a')).toHaveCount(4)
  await expect(page).toHaveURL(/&stop=14$/)
  await page.locator('[data-lang="ru"]').click()
  await expect(info).toContainText('Женева · Право на пребывание')
  await expect(map.locator('path.pj-active')).toHaveAttribute('data-leg', '13')
  await page.reload()
  await expect(date).toContainText('1920-12-11')
  await expect(map.locator('.pm-map')).toBeInViewport()
  await info.locator('button').click()
  await expect(page.locator('.pc-toolbar select')).toHaveValue('7')
  await expect(page).toHaveURL(/&page=8$/)
  await expect(page.locator('.pc-credit')).toContainText('EAIS 00443')
  await page.locator('.pc-journey-link').click()
  await next.click()
  await expect(date).toContainText('1920-12-19')
  await expect(info).toContainText('Линдау — Романсхорн')
  await map.locator('[data-step="21"]').click()
  await expect(next).toBeDisabled()
  await expect(info).toContainText('1921-06-15')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

for (const width of [320, 375, 1366]) {
  test(`Passport 101 fits ${width} px in both languages`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 })
    await page.goto(passport + '&stop=1')
    for (const language of ['be', 'ru']) {
      await page.locator(`[data-lang="${language}"]`).click()
      await page.evaluate(async () => {
        await document.fonts.ready
      })
      await expect(page.locator('.pm-journey .pm-land')).toHaveAttribute('d', /^M/)
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
        .toBeLessThanOrEqual(0)
      await expect(page.locator('.pc-heading h1')).toHaveText(language === 'be' ? 'Пашпарты БНР' : 'Паспорта БНР')
      // Thirteen previews wrap into rows and stay large enough to tap.
      await expect(page.locator('.pc-previews button')).toHaveCount(13)
      await expect
        .poll(() =>
          page.locator('.pc-previews button').evaluateAll((items) =>
            Math.min(...items.map((b) => b.getBoundingClientRect().width)),
          ),
        )
        .toBeGreaterThanOrEqual(44)
      const last = page.locator('[data-step="21"]')
      await last.scrollIntoViewIfNeeded()
      await expect(last).toBeInViewport()
    }
  })
}
