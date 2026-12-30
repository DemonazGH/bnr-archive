import { expect, test } from '@playwright/test'
import data from '../data/mail-1920.json' with { type: 'json' }

test('Six links distinguish surviving texts from instructions and retain the selection', async ({page}) => {
  await page.goto('#map?period=1919&city=warsaw&topic=missions')
  await page.locator('.bm-mail').click()
  await expect(page.locator('.ml-city')).toHaveCount(5)
  await expect(page.locator('.ml-arc.ml-sent')).toHaveCount(3)
  await expect(page.locator('.ml-arc.ml-order')).toHaveCount(3)
  const detail = page.locator('#ml-detail')
  for (const [i,leg] of data.legs.entries()) {
    await page.locator('.ml-arc[data-leg="'+leg.from+'-'+leg.to+'"] text').click()
    await expect(detail.locator('h3')).toHaveText(leg.title[0])
    await expect(page.locator('.ml-list button').nth(i)).toHaveAttribute('aria-pressed','true')
    await expect(detail.locator('.ml-sources a').first()).toHaveAttribute('href',new RegExp('#page='+leg.refs[0].page+'$'))
  }
  await detail.locator('.ml-compare').click()
  await expect(detail.locator('blockquote')).toContainText('Mon retour interdit')
  await expect(detail.locator('a[href="#p-P031"]')).toBeVisible()
  await page.locator('[data-group=prague]').click()
  await expect(page.locator('.ml-arc')).toHaveCount(3)
  await expect(detail.locator('a[href="#p-P024"]')).toHaveCount(0)
  await page.locator('.ml-list [data-leg="prague-riga"]').press('Enter')
  await expect(page).toHaveURL(/leg=prague-riga&group=prague$/)
  await page.locator('[data-lang=ru]').click()
  await page.reload()
  await expect(detail).toContainText('Николаевская улица, 20')
  await expect(detail).toContainText('дата поручения')
  await expect(page.locator('.ml-arc.ml-sent')).toHaveCount(0)
  await detail.locator('a[href="#p-P016"]').click()
  await page.goBack()
  await expect(page.locator('.ml-arc[aria-current]')).toHaveAttribute('data-leg','prague-riga')
  await page.locator('[data-group=warsaw]').click()
  await expect(page.locator('.ml-arc.ml-order')).toHaveCount(0)
  await expect(detail).toContainText('Письмо № 63')
})

test('All numbered targets are visible, readable and clickable on the map', async ({page}) => {
  await page.goto('#mail-1920?leg=invalid')
  await expect(page.locator('.ml-arc[aria-current]')).toHaveAttribute('data-leg','warsaw-prague')
  for (const width of [320,375,520,720,950,1280]) {
    await page.setViewportSize({width,height:820})
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const problems = await page.locator('.ml-chart').evaluate(el => {
      const area = el.getBoundingClientRect()
      const bad: string[] = []
      const labels = Array.from(el.querySelectorAll('.ml-city rect'),rect => rect.getBoundingClientRect())
      for(const r of labels)
        if(r.left<area.left || r.top<area.top || r.right>area.right || r.bottom>area.bottom) bad.push('label')
      for (const a of el.querySelectorAll('.ml-arc')) {
        const r = a.querySelector('circle')!.getBoundingClientRect()
        const [x,y] = [r.left+r.width/2,r.top+r.height/2]
        if (labels.some(b=>r.left<b.right && r.right>b.left && r.top<b.bottom && r.bottom>b.top))
          bad.push('label over ' + a.getAttribute('data-leg'))
        if (y < innerHeight && y > 0 && document.elementFromPoint(x,y)?.closest('.ml-arc') !== a)
          bad.push('blocked ' + a.getAttribute('data-leg'))
      }
      if(document.documentElement.scrollWidth>innerWidth) bad.push('overflow')
      return bad
    })
    expect(problems, String(width)).toEqual([])
  }
})

test('The Prague article and event open the correspondence, unrelated filters hide it', async ({page}) => {
  await page.goto('#map?period=1919&topic=passports')
  await expect(page.locator('#bm-city')).toBeVisible()
  await expect(page.locator('.bm-mail')).toHaveCount(0)
  await page.goto('#prague-1919')
  await page.locator('#dp-choice a[href="#mail-1920"]').click()
  await page.locator('.ml-context a[href="#event-E044"]').click()
  await page.locator('#view a[href="#mail-1920"]').click()
  await expect(page.locator('.ml h1')).toHaveText(data.title[0])
})
