import { expect, test } from '@playwright/test'

const issue = 'https://knihi.com/none/Na_cuzynie_pdf.zip.html'
const portraits = [
  ['P004', 13],
  ['P040', 13],
  ['P013', 14],
  ['P001', 10],
] as const

test('Na čužynie · four attributed photographs in the biographies', async ({ page }) => {
  for (const [id, number] of portraits) {
    await page.goto('./#p-' + id)
    const photo = page.locator('.nc-portrait')
    await expect(photo.locator('img')).toHaveAttribute('src', new RegExp('/' + number + '-' + id + '.webp$'))
    await expect(photo.locator('img')).toHaveJSProperty('complete', true)
    expect(await photo.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(
      300,
    )
    await expect(photo.locator('.nc-credit')).toContainText('с. ' + number + '.')
    await expect(photo.locator('.nc-credit a')).toHaveAttribute('href', issue)
    await expect(photo.locator('figcaption')).toContainText('Фатограф не пазначаны')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  }
  await page.locator('[data-lang=ru]').click()
  await expect(page.locator('.nc-portrait')).toContainText('Погоня')
  await page.goto('./#p-P028')
  await expect(page.locator('.nc-portrait')).toHaveCount(0)
  await page.locator('.nc-link').click()
  await expect(page.locator('.nc-detail a')).toHaveAttribute('href', '#p-P028')
})

test('Riga · both rows, selected position, keyboard, uncertainty and language', async ({ page }) => {
  await page.goto('./#persons')
  await page.locator('.nc-link').click()
  const pins = page.locator('.nc-pin')
  await expect(pins).toHaveCount(13)
  await expect(page.locator('.nc-line.nc-r0')).toHaveCount(5)
  await expect(page.locator('.nc-line.nc-r1')).toHaveCount(8)
  await expect(page.locator('.nc-credit a')).toHaveAttribute('href', issue)
  await expect(page.locator('.nc-stage img')).toHaveJSProperty('naturalWidth', 957)
  const detail = page.locator('.nc-detail')
  for (let i = 0; i < 13; i++) {
    await pins.nth(i).click()
    await expect(page.locator('.nc-line').nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(detail.locator('strong')).toHaveText(await page.locator('.nc-line b').nth(i).innerText())
  }
  await page.locator('.nc-tools button').click()
  await expect(pins.first()).toBeHidden()
  await page.locator('.nc-line[data-seat=a5]').press('Enter')
  await expect(pins.nth(4)).toBeVisible()
  await expect(detail.locator('a')).toHaveAttribute('href', '#p-P058')
  await pins.nth(2).press('Space')
  await expect(detail.locator('a')).toHaveAttribute('href', '#p-P016')
  await pins.nth(7).click()
  await expect(detail).toContainText('Магчыма')
  await page.locator('[data-lang=ru]').click()
  await expect(detail).toContainText('Возможно')
  await expect(page).toHaveURL(/#riga-photo\?seat=b3$/)
  await page.reload()
  await expect(detail.locator('a')).toHaveAttribute('href', '#p-P062')
  await expect(page.locator('.nc-related a')).toHaveCount(4)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
  await detail.locator('a').click()
  await expect(page.locator('.nc-link')).toContainText('Возможная связь')
  await page.locator('.nc-link').click()
  await expect(detail).toContainText('Возможно')
})

test('Riga · four biographies link back to the same seat in both languages', async ({ page }) => {
  const sitters = [
    ['a2', 'P066', 'Антон Сцяпура', 'Антон Сцепура', 'S160'],
    ['a4', 'P065', 'Якуб Данілюк', 'Якуб Данилюк', 'S159'],
    ['b5', 'P067', 'Рыгор Казячы', 'Григорий Казячий', 'S161'],
    ['b6', 'P068', 'Даніла Кадоўба', 'Данила Кадовба', 'S164'],
  ]
  await page.goto('./#riga-photo')
  for (const lang of ['be', 'ru']) {
    if (lang === 'ru') await page.locator('[data-lang=ru]').click()
    for (const [seat, id, be, ru, ref] of sitters) {
      const pin = page.locator(`.nc-pin[data-seat="${seat}"]`)
      await pin.click()
      const link = page.locator('.nc-detail a')
      await expect(link).toHaveAttribute('href', '#p-' + id)
      await expect(link).toContainText(lang === 'be' ? be : ru)
      await link.click()
      await expect(page.locator('.prose h2').first()).toHaveText(lang === 'be' ? 'Біяграфія' : 'Биография')
      for (const code of ['S156', 'S157', ref]) {
        await expect(page.locator(`.prose a[href="#source-${code}"]`).first()).toBeVisible()
      }
      const back = page.locator('.nc-link')
      await expect(back).toHaveAttribute('href', '#riga-photo?seat=' + seat)
      await expect(back).toContainText('№ ' + seat[1])
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
      await back.click()
      await expect(pin).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.nc-line[aria-pressed=true]')).toHaveAttribute('data-seat', seat)
    }
  }
})
