import { test, expect } from '@playwright/test'
import data from '../data/odesa-1919.json' with { type: 'json' }

test('Odesa · route, fares, language, keyboard and biography', async ({page}) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#odesa-1919"]').click()
  const pins = page.locator('.od-pin')
  const detail = page.locator('#od-current')
  await expect(pins).toHaveCount(5)
  await expect(page.locator('[data-move="-1"]')).toBeDisabled()
  await pins.nth(1).focus()
  await page.keyboard.press('Enter')
  await expect(detail).toContainText('625')
  await page.locator('[data-lang="ru"]').click()
  await expect(detail).toContainText('Севастополь')
  for (const [j, l] of ['be','ru'].entries()) {
    await page.locator('[data-lang="'+l+'"]').click()
    for (const [i,s] of data.stops.entries()) {
      await pins.nth(i).click()
      await expect(pins.nth(i)).toHaveAttribute('aria-pressed','true')
      await expect(detail.locator('h3')).toHaveText(s.city[j])
      await expect(page).toHaveURL(new RegExp('stop='+s.id+'$'))
      if (s.rub) await expect(detail).toContainText(String(s.rub))
      await expect(page.locator('.od-active')).toHaveCount(i ? 1 : 0)
    }
    await expect(page.locator('[data-move="1"]')).toBeDisabled()
    await page.locator('[data-move="-1"]').click()
    await expect(detail).toContainText('19')
    await page.locator('[data-move="1"]').click()
    await expect(detail).toContainText('549')
  }
  for (const i of [1,2,3]) {
    await page.locator('[data-fare="'+i+'"]').click()
    await expect(pins.nth(i)).toBeFocused()
    await expect(detail).toContainText(String(data.stops[i].rub))
  }
  await page.reload()
  await expect(detail).toContainText('925')
  await page.locator('.od a[href="#p-P032"]').click()
  await page.locator('#view a[href="#odesa-1919"]').click()
  await expect(detail).toContainText('23')
  for (const width of [320,375,768,1024,1440]) {
    await page.setViewportSize({width,height:820})
    await page.evaluate(()=>document.fonts.ready)
    const valid = await page.locator('.od-plot').evaluate(el=>{
      const r=el.getBoundingClientRect()
      const pins=Array.from(el.querySelectorAll('button'),b=>b.getBoundingClientRect())
      return document.documentElement.scrollWidth <= innerWidth && pins.every((a,i)=>
        a.left>=r.left-1 && a.right<=r.right+1 && pins.slice(i+1).every(b=>
          a.right<=b.left || a.left>=b.right || a.bottom<=b.top || a.top>=b.bottom))
    })
    expect.soft(valid,'map at '+width).toBeTruthy()
  }
})
