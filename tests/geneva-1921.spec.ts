import { expect, test } from '@playwright/test'
import story from '../data/geneva-1921.json' with { type: 'json' }

test('Kovno and Geneva · directions, related people and parallel texts', async ({page}) => {
  const view = page.locator('#view')
  await page.goto('./#stories')
  await view.locator('a[href="#geneva-1921"]').click()
  const plan = view.locator('[data-gv="plan"]')
  await expect(plan).toHaveAttribute('aria-pressed', 'true')
  await view.locator('[data-gv="appeal"]').focus()
  await page.keyboard.press('Enter')
  await expect(view.locator('#gv-read')).toContainText('№ 2805')
  for (const [j, lang] of ['be', 'ru'].entries()) {
    await page.locator('[data-lang="' + lang + '"]').click()
    await expect(view.locator('#gv-read')).toContainText(j === 0 ? '№ 2805' : '№ 2809')
    await expect(view.locator('.gv h1')).toHaveText(story.title[j])
    for (const r of story.records) {
      const row = view.locator('[data-gv="' + r.id + '"]')
      await row.click()
      await expect(row).toHaveAttribute('aria-pressed', 'true')
      await expect(view.locator('#gv-read h3')).toHaveText(r.title[j])
      await expect(view.locator('#gv-read a')).toHaveAttribute('href', story.book + r.page)
      await expect(view.locator('#gv-read')).toContainText(r.ref)
    }
    await expect(view.locator('.gv-terms q[lang=be]')).toHaveText(story.terms.map(r => r.original))
    await expect(view.locator('.gv-terms q[lang=fr]')).toHaveText(story.terms.map(r => r.fr))
    await expect(view.locator('.gv')).toContainText(story.outcome[j])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    for (const id of ['P006', 'P008', 'P076']) {
      await view.locator('.gv a[href="#p-' + id + '"]').click()
      if (id === 'P076') {
        await expect(view.locator('h1')).toContainText(['Яўген Бачынскі','Евгений Бачинский'][j])
        await expect(view.locator('.prose')).toContainText('L’Ukraine')
        await expect(view.locator('a[href="#source-S244"]').first()).toBeVisible()
      }
      await view.locator('a.textlink[href="#geneva-1921"]').click()
    }
    await view.locator('[data-gv="club"]').click()
    await expect(page).toHaveURL(/#geneva-1921\?doc=club$/)
  }
  await page.reload()
  await expect(view.locator('#gv-read')).toContainText('№ 2809')
  await page.goto('./#geneva-1921?doc=unknown')
  await expect(plan).toHaveAttribute('aria-pressed', 'true')
})

test('Geneva · find the proposal and correspondent by the name on the note', async ({page}) => {
  await page.goto('./#home')
  await page.locator('#find').click()
  await page.locator('#query').fill('Batchinsky')
  await expect(page.locator('#results a[href="#p-P076"]')).toBeVisible()
  await expect(page.locator('#results a[href="#geneva-1921"]')).toBeVisible()
})
