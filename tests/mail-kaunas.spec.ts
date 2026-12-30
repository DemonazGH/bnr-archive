import { expect, test } from '@playwright/test'
import data from '../data/mail-kaunas.json' with {type:'json'}

test('The October exchange connects three cities and distinguishes drafts', async ({page}) => {
  await page.goto('#map?period=1921&city=berlin&topic=missions')
  await page.locator('.bm-kaunas').click()
  const detail = page.locator('#ml-detail')
  const select = page.locator('#km-doc')
  await expect(select).toHaveValue('2988')
  await expect(detail.locator('a[href="#p-P007"]')).toBeVisible()
  await detail.locator('.ml-compare').click()
  await expect(select).toHaveValue('2992')
  await expect(detail).toContainText('закрэслены')
  await expect(page.locator('.ml-arc.ml-order')).toHaveCount(1)
  await page.locator('.km-chain [data-doc="2997"]').click()
  await expect(detail).toContainText('Пісьмо Вашае атрымаў')
  for (const r of data.records) {
    await select.selectOption(String(r.doc))
    await expect(detail.locator('h3')).toHaveText(r.title[0])
    await expect(detail.locator('.ml-sources a').first()).toHaveAttribute('href',new RegExp('kniha-2.pdf#page='+r.page+'$'))
    await expect(page.locator('.ml-arc.ml-order')).toHaveCount(r.kind==='draft'?1:0)
    await expect(page.locator('[marker-end]')).toHaveCount(1)
    await expect(page).toHaveURL(new RegExp('doc='+r.doc+'$'))
  }
  await expect(detail).toContainText('≈ 1922-02')
  await expect(detail.locator('.km-funds b')).toHaveText(['15 000','5 000'])
  await page.locator('[data-lang=ru]').click()
  await page.reload()
  await expect(detail).toContainText('Получение денег не подтверждено')
  await page.locator('[data-step="-1"]').click()
  await expect(select).toHaveValue('3103')
  await expect(detail.locator('.ml-names a')).toHaveCount(3)
  await page.locator('[data-step="1"]').click()
  await expect(select).toHaveValue('3121')
})

test('Filters keep same-day letters separate and link back to Riga', async ({page}) => {
  await page.goto('#p-P008')
  await page.locator('a[href="#mail-kaunas?person=P008"]').click()
  await expect(page.locator('#km-person')).toHaveValue('P008')
  await page.locator('.ml-city[data-city=prague] text').click()
  await page.selectOption('#km-person','vershinin')
  await expect(page.locator('#km-doc option')).toHaveCount(2)
  await page.locator('[data-step="1"]').click()
  await expect(page).toHaveURL(/doc=3052&city=prague&person=vershinin$/)
  await expect(page.locator('blockquote')).toContainText('dementujcie')
  await page.locator('.km-chain [data-doc="2992"]').click()
  await expect(page.locator('#km-person')).toHaveValue('')
  await expect(page.locator('#km-city')).toHaveValue('')
  for (const width of [320,375,720,950,1280]) {
    await page.setViewportSize({width,height:810})
    for (const id of ['berlin','prague','riga']) {
      await page.locator('.ml-city[data-city='+id+'] text').click()
      await expect(page.locator('#km-city')).toHaveValue(id)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  }
  await page.locator('#ml-detail a[href="#mail-riga?person=P006"]').click()
  await expect(page.locator('#rm-person')).toHaveValue('P006')
  await page.locator('a[href="#mail-kaunas?city=riga"]').click()
  await expect(page.locator('#km-doc option')).toHaveCount(2)
  await page.locator('.ml-city[data-city=""] text').click()
  await expect(page.locator('#km-doc option')).toHaveCount(15)
})
