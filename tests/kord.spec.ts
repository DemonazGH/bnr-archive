import { test, expect } from '@playwright/test'

test('Kord · evidence, attribution and Helsinki links', async ({page}) => {
  await page.goto('./#baltic-1919?step=helsinki')
  await page.locator('.bt a[href="#p-P074"]').click()
  const profile = page.locator('#view')
  for (const [lang, heading, caveat] of [
    ['be','Густаў Корд','парадак асоб не пазначаны'],
    ['ru','Густав Корд','порядок лиц не указан'],
  ]) {
    await page.locator(`[data-lang="${lang}"]`).click()
    await expect(profile.locator('h1')).toContainText(heading)
    await expect(profile.locator('.nc-portrait')).toContainText(caveat)
    await expect(profile.locator('.nc-credit a').first()).toHaveAttribute('href',/Na_cuzynie/)
    await expect(profile.locator('.prose')).toContainText('Gustav Korde')
    await expect(profile.locator('.prose a[href="#p-P017"]')).toBeVisible()
    await expect(profile.locator('.prose a[href="#p-P006"]')).toBeVisible()
    for (const source of ['S228','S229','S230']) {
      await expect(profile.locator(`.facts a[href="#source-${source}"]`)).toBeVisible()
    }
    await expect(profile.locator('.kord-docs button')).toHaveCount(5)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    await profile.locator('.kord-docs button').first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('#un-title')).toContainText('122')
    await dialog.locator('.un-zoom').click()
    await expect(dialog.locator('.un-stage')).toHaveClass(/un-large/)
    await dialog.locator('.un-zoom').click()
    for (const width of [1119,1246,613,1642,1567,866]) {
      await expect(dialog.locator('img')).toHaveJSProperty('naturalWidth',width)
      await dialog.locator('.un-next').click()
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
  await profile.locator('.prose a[href="#p-P017"]').click()
  await profile.locator('a[href="#p-P074"]').click()
  await profile.locator('a[href="#baltic-1919?step=helsinki"]').click()
  await expect(page.locator('#bt-select')).toHaveValue('helsinki')
})
