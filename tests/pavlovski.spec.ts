import { expect, test } from '@playwright/test'

test('Berlin · distinguish the visit, the secretary’s report and the covering letter', async ({page}) => {
  await page.goto('./#map?period=1919&city=berlin&topic=missions')
  const view = page.locator('#view')
  for (const [lang, heading, qualification, caveat] of [
    ['be', 'Афроім Паўлоўскі', 'Верагодна, гэта і быў сакратар', 'Вынік справы невядомы'],
    ['ru', 'Афроим Павловский', 'Вероятно, это и был секретарь', 'Итог дела неизвестен'],
  ]) {
    await page.locator(`[data-lang="${lang}"]`).click()
    const visit = view.locator('li').filter({ has: page.locator('a.bm-event[href="#event-E136"]') })
    await expect(visit.locator('.bm-people a')).toHaveCount(2)
    await visit.locator('a[href="#p-P075"]').click()
    await expect(view.locator('h1')).toContainText(heading)
    await expect(view.locator('.prose')).toContainText(qualification)
    await expect(view.locator('.prose')).toContainText(caveat)
    await expect(view.locator('.facts')).not.toContainText('1888')
    for (const id of ['P012', 'P004', 'P026', 'P024']) {
      await expect(view.locator(`.prose a.pl[href="#p-${id}"]`)).toBeVisible()
    }
    await expect(view.locator('.facts a.ref')).toHaveCount(9)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
    await view.locator('a[href="#league?id=mediation"]').click()
    await expect(view).toContainText('1:2 000 000')
    await page.goBack()
    await view.locator('a[href="#event-E136"]').click()
    await view.locator('a[href="#documents?id=berlin-pavlovski"]').click()
    await expect(view.locator('.dc-detail h1')).toContainText(/Паўлоўскага|Павловского/)
    await expect(view.locator('.dc-detail a[href$="page=110"]')).toBeVisible()
    await view.locator('.dc-path a[href="#documents?id=berlin-814"]').click()
    await expect(view.locator('.dc-detail h1')).toContainText('№ 814')
    await expect(view.locator('.dc-detail a[href$="page=112"]')).toBeVisible()
    await view.locator('.dc-people a[href="#p-P004"]').click()
    await view.locator('a[href="#p-P075"]').click()
    await view.locator('.prose a.pl[href="#p-P012"]').click()
    await view.locator('a.textlink[href="#p-P075"]').click()
    await view.locator('a[href^="#map?period=1919&city=berlin"]').click()
    await expect(page.locator('#bm-city')).toHaveValue('berlin')
  }
})
