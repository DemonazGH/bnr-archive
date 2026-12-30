import { test, expect } from '@playwright/test'

const passport = '#passports?id=jakubiecki'

test('Find passport 52 and tell the description from the scans', async ({ page }) => {
  await page.goto('#passports')
  const catalogue = page.locator('.pc-catalogue')
  await catalogue.getByRole('searchbox').fill('Трокі')
  await expect(catalogue.locator('nav a')).toHaveCount(1)
  await catalogue.locator('nav a').click()
  await expect(page.locator('.pc-record h2')).toHaveText('Андрэй Якубецкі')
  await expect(page.locator('.pc-type b')).toHaveText('№ 52')
  await expect(page.locator('.pc-type')).toContainText('Апісанне')
  // The reference scans belong in their own section, outside the passport gallery.
  await expect(page.locator('.pc-gallery, .pc-record img')).toHaveCount(0)
  await expect(page.locator('.pc-note h3')).toHaveText('Апісанне і сканы')
  await expect(page.locator('.pc-note')).toContainText('распіскі № 16 і 17')
  await expect(page.locator('.pc-note')).toContainText('пашпарт не распазналі')
  await expect(page.locator('.pc-record p').first()).toContainText('паводле імяннога паказальніка выдання')
  await expect(page.locator('.pc-provenance')).toContainText('582.2.46:057–058 — шыфр у выданні С. Шупы (№ 1313')
  const viewer = page.locator('.pc-provenance a[href*="/313460606/"]')
  await expect(page.locator('.pc-provenance a[href*="/313460552/"]')).toContainText('00193')
  await expect(viewer).toContainText('00086 і 00087')
  await expect(page.locator('.pc-note a')).toContainText('№ 1313')
  await expect(page.locator('.pc-provenance')).toContainText('582.2.46:057&r–058&r')
  await expect(page.locator('.pc-provenance a[href$="/313460606"]')).toContainText('582/2/46')
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.pc-note h3')).toHaveText('Описание и сканы')
  await expect(page.locator('.pc-note')).toContainText('на л. 57–58 находятся расписки № 16 и 17')
  await expect(page.locator('.pc-note')).toContainText('паспорт не опознан')
  await expect(page.locator('.pc-provenance')).toContainText('582.2.46:057–058 — шифр в издании С. Шупы (№ 1313')
  await expect(viewer).toContainText('00086 и 00087')
  await expect(page.locator('.pc-record p').first()).toContainText('по именному указателю издания')
})

test('Compare each receipt with its microfilm frame without adding a passport scan', async ({ page }) => {
  await page.goto(passport)
  const section = page.locator('.pc-leaves')
  const scans = section.locator('.pc-variants button')
  const dialog = page.getByRole('dialog')
  for (const language of ['be', 'ru']) {
    const be = language === 'be'
    await page.locator(`[data-lang="${language}"]`).click()
    await expect(section.getByRole('heading')).toHaveText(be ? 'Тры распіскі ў дзвюх справах' : 'Три расписки в двух делах')
    await expect(section).toContainText(be ? 'не належаць да пашпарта' : 'не относятся к паспорту')
    await expect(section).toContainText(be ? 'грамадскі набытак' : 'общественное достояние')
    await expect(section.locator('[aria-pressed=true]')).toHaveText(be ? '№ 16' : '№ 15')
    await expect(section.locator('a[href$="page=97"]')).toContainText('1356')
    await expect(section.locator('a[href$="page=136"]')).toContainText('1726')
    await expect(section).toContainText('00193')
    await expect(scans).toHaveCount(2)
    for (const [number, left, right, width, amount, part] of [
      [16, '00086', '00182', 1121, be ? '500 эстонскіх марак' : '500 эстонских марок', 'top'],
      [17, '00087', '00182', 1118, be ? '400 нямецкіх марак' : '400 немецких марок', 'bottom'],
      [15, '00085', '00181', 1287, be ? '250 фінскіх марак' : '250 финских марок', ''],
    ] as const) {
      const choice = section.getByRole('button', { name: (be ? 'Распіска' : 'Расписка') + ' № ' + number, exact: true })
      await choice.press('Enter')
      await expect(choice).toHaveAttribute('aria-pressed', 'true')
      await expect(section).toContainText(amount)
      await expect(scans.first()).toContainText(`${number + 41} · EAIS ${left}`)
      await expect(scans.last()).toContainText(`${number + 111} · EAIS ${right}`)
      await expect(scans.last().locator('.pc-proof')).toHaveClass(part ? 'pc-proof pc-proof-' + part : 'pc-proof')
      await scans.first().click()
      await expect(dialog.locator('img')).toHaveJSProperty('naturalWidth', width)
      await expect(dialog.locator('a[href$="/313460606"]')).toContainText('582/2/46')
      await dialog.locator('.un-next').click()
      await expect(dialog).toContainText(right)
      await expect(dialog.locator('a[href$="/313460552"]')).toContainText('582/2/40')
      await expect(dialog.locator('img')).toHaveJSProperty('naturalHeight', part ? 1404 : 689)
      await dialog.locator('.un-zoom').click()
      await expect(dialog.locator('.un-stage')).toHaveClass(/un-large/)
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    }
    await scans.last().click()
    await expect(dialog).toContainText('00181')
    await dialog.locator('.un-close').click()
    await expect(page.locator('.pc-gallery, .pc-record img')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

test('Tell the minutes in Berlin from the passport marks', async ({ page }) => {
  await page.goto(passport)
  await expect(page.locator('.pc-geo h2')).toContainText('паездкі ў 1919 годзе')
  await page.locator('.pc-journey-link').click()
  const map = page.locator('.pm-journey')
  const info = map.locator('.pm-info')
  const date = map.locator('.pj-count')
  await expect(map.locator('.pj-intro')).toContainText('Месца выдачы (Вільня)')
  await expect(map.locator('[data-step]')).toHaveCount(7)
  await expect(map.locator('.pm-pin')).toHaveCount(5)
  await expect(map.locator('.pm-leg')).toHaveCount(3)
  await expect(map.locator('[data-step][data-trace="false"]')).toHaveCount(3)
  await expect(map.locator('.pm-pin[data-trace="false"]')).toHaveCount(2)
  await expect(info).toContainText('Вільня · Выдача')
  // Three sessions in Berlin share one marker and keep their own dates.
  const berlin = map.locator('.pm-pin').filter({ hasText: 'Берлін' })
  await expect(berlin).toHaveAttribute('aria-label', /1919-08-29 · 1919-08-31 · 1919-09-01/)
  await berlin.click()
  await expect(date).toContainText('1919-08-29')
  await expect(info).toContainText('Берлін · Пратакол · госць')
  await expect(info).toContainText('Шолкавы')
  await expect(info.locator('a[href*="page=93"]')).toContainText('№ 1328, с. 414')
  await expect(info.locator('.pj-links a')).toHaveCount(4)
  await berlin.click()
  await expect(date).toContainText('1919-08-31')
  await berlin.click()
  await expect(info.locator('a[href^="https://"]')).toHaveCount(2)
  await expect(info).toContainText('№ 1343, 1345')
  // A travel permit is not a confirmed journey.
  await map.locator('.pm-pin').filter({ hasText: 'Трокі' }).click()
  await expect(date).toContainText('1919-09-10')
  await expect(info).toContainText('Апісанне · дазвол')
  await expect(info.locator('.pj-off')).toBeVisible()
  await expect(map.locator('.pm-leg.pj-active')).toHaveCount(0)
  await map.locator('[data-step="6"]').click()
  await expect(page).toHaveURL(/&stop=7$/)
  await expect(info).toContainText('Варшава · Апісанне · прапіска')
  await expect(map.locator('[data-forward]')).toBeDisabled()
  await page.locator('[data-lang="ru"]').click()
  await expect(info).toContainText('Варшава · Описание · регистрация')
  await page.reload()
  await expect(date).toContainText('1919-09-13')
  await expect(info).toContainText('Пунктир не показывает дорогу')
  await page.goto(passport + '&stop=2')
  await info.locator('.pj-links a[href="#p-P010"]').click()
  await expect(page).toHaveURL(/#p-P010$/)
})

for (const width of [320, 375, 1366]) {
  test(`Passport 52 fits ${width} px in both languages`, async ({ page }) => {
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
      const last = page.locator('[data-step="6"]')
      await last.scrollIntoViewIfNeeded()
      await expect(last).toBeInViewport()
    }
  })
}
