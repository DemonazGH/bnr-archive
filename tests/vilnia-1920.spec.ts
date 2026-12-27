import { test, expect } from '@playwright/test'
import data from '../data/vilnia-1920.json' with { type: 'json' }

test('Vilnia · names, confidence, records and profile links', async ({page}) => {
  await page.goto('./#stories')
  await page.locator('#view a[href="#vilnia-1920"]').click()
  const plot = page.locator('.vn-plot')
  const info = page.locator('#vn-detail')
  const choose = (id: string) => plot.locator('[data-node="'+id+'"]').click()
  await expect(plot.locator('path')).toHaveCount(9)
  const geometry = await plot.evaluate(el => {
    const svg = el.querySelector('svg')!.getBoundingClientRect()
    const first = el.querySelector('[data-node="kahanovic"]')!.getBoundingClientRect()
    const last = el.querySelector('[data-node="statement"]')!.getBoundingClientRect()
    return Math.max(Math.abs(first.right-svg.left),Math.abs(last.left-svg.right))
  })
  expect(geometry).toBeLessThan(2)
  await expect(plot.locator('path[stroke-dasharray]')).toHaveCount(3)
  await expect(plot.locator('[lang=be]')).toHaveText(data.people.map(p=>p.signature))
  for (const [i,lang] of ['be','ru'].entries()) {
    await page.locator('[data-lang="'+lang+'"]').click()
    for (const person of data.people) {
      await choose(person.id)
      await expect(info.locator('h2')).toHaveText(person.name[i])
      await expect(plot.locator('.vn-linked')).toHaveCount(data.documents.filter(d=>d.people.includes(person.id)).length)
      await expect(info.locator('a[href^="#p-"]')).toHaveCount(person.profile ? 1 : 0)
    }
    await expect(info).toContainText(/Юстын|Юстин/)
    for (const doc of data.documents) {
      await choose(doc.id)
      await expect(info.locator('h2')).toHaveText(doc.title[i])
      await expect(plot.locator('path')).toHaveCount(doc.people.length)
      await expect(info.locator('button')).toHaveCount(doc.people.length)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await choose('receipt')
  await expect(info.locator('button')).toHaveCount(2)
  await info.locator('[data-node="duseuski"]').click()
  await page.reload()
  await info.locator('a[href="#p-P017"]').click()
  await page.locator('#view a[href="#vilnia-1920?node=duseuski"]').click()
  await expect(info).toContainText('Дуж-Душевский')
  await choose('luckevic')
  await expect(info.locator('a[href="#p-P004"]')).toBeVisible()
  await page.locator('#find').click()
  await page.locator('#query').fill('Falkiewic')
  await expect(page.locator('#results a[href="#vilnia-1920"]')).toBeVisible()
})
