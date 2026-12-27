import { expect, test } from '@playwright/test'
import data from '../data/mail-riga.json' with {type:'json'}

test('The Riga selection covers both directions, including indirect letters', async ({page}) => {
  await page.goto('#map?period=1919&city=riga&topic=missions')
  await page.locator('.bm-riga').click()
  const detail = page.locator('#ml-detail')
  await expect(page.locator('.ml-city')).toHaveCount(4)
  for (const row of data.records) {
    await page.selectOption('#rm-date',row.date)
    await expect(detail.locator('h3')).toHaveText(row.title[0])
    await expect(detail.locator('.ml-sources a').first()).toHaveAttribute('href',
      new RegExp('kniha-'+row.book+'.pdf#page='+row.page+'$'))
    await expect(page.locator('.ml-arc.ml-order')).toHaveCount(row.kind==='indirect'?1:0)
    await expect(page.locator('[marker-end]')).toHaveCount(1)
    await expect(page.locator('.ml-city').getByText(/\?/)).toHaveCount(row.uncertainFrom?1:0)
  }
  await expect(page.locator('[data-step="1"]')).toBeDisabled()
  await page.locator('.ml-compare').click()
  await expect(page.locator('#rm-date')).toHaveValue('1921-07-10')
  await expect(page.locator('.rm-post time')).toHaveText(['10.07','14.07','18.07','19.07'])
  await page.locator('.ml-city[data-city=copenhagen] text').click()
  await expect(page.locator('#rm-date option')).toHaveCount(3)
  await page.selectOption('#rm-person','denmark')
  await expect(detail).toContainText('Рыга (?)')
  await page.locator('.ml-compare').click()
  await expect(page).toHaveURL(/date=1920-04-16&city=copenhagen&person=denmark$/)
  await page.locator('[data-lang=ru]').click()
  await page.reload()
  await expect(detail).toContainText('Ответ датского правительства')
  await expect(page.locator('#rm-date option')).toHaveCount(2)
  await page.locator('[data-step="-1"]').click()
  await expect(detail).toContainText('Рига (?)')
  await page.locator('.ml-city[data-city=kaunas] text').click()
  await expect(page.locator('#rm-person')).toHaveValue('')
  await expect(detail.locator('a[href="#p-P041"]')).toBeVisible()
  await page.locator('.ml-city[data-city=""] text').click()
  await expect(page.locator('#rm-date option')).toHaveCount(14)
})

test('Profiles open filtered letters and URLs survive back navigation', async ({page}) => {
  await page.goto('#p-P069')
  await page.locator('a[href="#mail-riga?person=P069"]').click()
  await expect(page.locator('#rm-date')).toHaveValue('1920-07-09')
  await page.locator('#ml-detail a[href="#p-P016"]').click()
  await expect(page.locator('#view a[href="#mail-riga"]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('#rm-person')).toHaveValue('P069')
  await page.goto('#mail-riga?date=invalid&city=unknown&person=unknown')
  await expect(page.locator('#rm-date')).toHaveValue('1919-11-22')
  for (const width of [320,375,720,950,1280]) {
    await page.setViewportSize({width,height:810})
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    for (const id of ['warsaw','copenhagen','kaunas']) {
      await page.locator('.ml-city[data-city='+id+'] text').click()
      await expect(page.locator('#rm-city')).toHaveValue(id)
    }
  }
})
