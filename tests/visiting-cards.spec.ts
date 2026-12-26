import { test, expect } from '@playwright/test'
import cards from '../data/visiting-cards.json' with { type: 'json' }

test('LCVA 582/1/71 · every leaf and reverse in archival order', async ({ page }) => {
  await page.goto('./#cards')
  const grid = page.locator('.vc-grid button')
  await expect(grid).toHaveCount(26)
  await expect(page.locator('.vc-siblings button')).toHaveCount(15)
  await page.locator('.vc [data-jump]').click()
  await expect(page.locator('.vc-heading h2')).toBeInViewport()
  await page.locator('[data-mode="leaves"]').click()
  await expect(grid).toHaveCount(52)
  const scan = page.locator('.vc-zoom img')
  let frame = 2
  for (let leaf = 1; leaf <= 52; leaf++) {
    await expect(page.locator('.vc-pager b')).toHaveText('Арк. ' + leaf)
    const hasBack = [17, 19, 20, 30, 52].includes(leaf)
    await expect(page.locator('[data-flip]')).toHaveCount(Number(hasBack))
    for (let i = 0; i <= Number(hasBack); i++) {
      if (i) await page.locator('[data-flip]').click()
      await expect(scan).toHaveAttribute('src', '/bnr-archive/photos/visiting-cards/' + String(frame++).padStart(5, '0') + '.webp')
      await scan.evaluate((img: HTMLImageElement) => img.decode())
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    await page.locator('.vc [data-move="1"]').click()
  }
  await expect(page.locator('.vc-pager b')).toHaveText('Арк. 1')
})

test('Stories, people and full-site search lead to the collection', async ({ page }) => {
  await page.goto('./#stories')
  await page.locator('#view .storyLink[href="#cards"]').click()
  await expect(page.locator('.vc h1')).toHaveText('Візітоўкі БНР')
  await page.goto('./#persons')
  await expect(page.locator('.vc-link')).toHaveAttribute('href', '#cards')
  await page.locator('#find').click()
  await page.locator('#query').fill('Balys Sruoga')
  await page.locator('#results a[href="#cards?leaf=24"]').click()
  await expect(page.locator('.vc-label')).toHaveText('Balys Sruoga')
})

test('Filters, language, persistent reverse and zoom', async ({ page }) => {
  await page.goto('./#cards?leaf=19&side=back')
  await expect(page.locator('.vc-label')).toHaveText('Jaques Daniliouk')
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.vc-pager b')).toHaveText('Л. 19 об.')
  await page.locator('.vc-zoom').click()
  await expect(page.locator('.vc dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.vc dialog')).not.toBeVisible()
  const grid = page.locator('.vc-grid button')
  await page.locator('.vc-type').selectOption('back')
  await expect(grid).toHaveCount(5)
  await page.locator('.vc-lang').selectOption('fr')
  await expect(grid).toHaveCount(2)
  await page.reload()
  await expect(grid).toHaveCount(2)
  await expect(page.locator('.vc-label')).toHaveText('Jaques Daniliouk')
  await page.locator('.vc [data-reset]').click()
  await page.locator('.vc-type').selectOption('date')
  await expect(grid).toHaveCount(3)
  await page.locator('.vc [data-reset]').click()
  await page.locator('.vc input').fill('Sruoga')
  await expect(grid).toHaveCount(1)
  await grid.first().click()
  await page.locator('.vc-siblings [data-leaf="26"]').click()
  await expect(page.locator('.vc-note')).toContainText('нет приписки')
  await page.locator('.vc input').fill('zzzz')
  await expect(grid).toHaveCount(0)
  await expect(page.locator('.vc-stage')).toBeHidden()
  await page.locator('.vc [data-reset]').click()
  await expect(grid).toHaveCount(26)
})

test('All nine reciprocal biographies include a qualified identification for P033', async ({ page }) => {
  const links = cards.people.filter(p => p.profile)
  expect(links).toHaveLength(9)
  for (const owner of links) {
    await page.goto('./#p-' + owner.profile)
    const link = page.locator('.vc-link')
    if (owner.profile === 'P033') await expect(link).toContainText('Магчымая сувязь')
    await link.click()
    const bio = page.locator('.vc-bio')
    await expect(bio).toHaveAttribute('href', '#p-' + owner.profile)
    if (owner.profile === 'P033') await expect(bio).toContainText('Магчымая сувязь')
    await bio.click()
    await expect(link).toBeVisible()
  }
})
