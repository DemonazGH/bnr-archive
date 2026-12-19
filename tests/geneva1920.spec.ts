import { test, expect } from '@playwright/test'
import data from '../data/geneva-1920.json' with { type: 'json' }

const current = (page: import('@playwright/test').Page) => page.locator('.g20-steps button[aria-current="step"]')

test('Open a day by its address, move with the keyboard and keep it across language, reload and Back', async ({ page }) => {
  await page.goto('#geneva-1920?step=6')
  const story = page.locator('article.g20')
  await expect(story.locator('h1')).toHaveText('Паўтары гадзіны ў Лізе Нацый. Жэнева, 1920')
  await expect(current(page)).toHaveAttribute('data-step', '6')
  await expect(page.locator('#g20-day-title')).toHaveText('Размова ў Сакратарыяце')
  await expect(page.locator('.g20-day dt').nth(1)).toHaveText('Удзельнікі')

  await current(page).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#geneva-1920\?step=7$/)
  await expect(page.locator('[data-step="7"]')).toBeFocused()
  await expect(page.locator('.g20-day')).toContainText('PDF 38')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  await expect(page).toHaveURL(/step=5$/)
  // A list of participants is marked as such, not as a witnessed meeting.
  await expect(page.locator('.g20-day dt').nth(1)).toHaveText('Паводле спіса')
  await expect(page.locator('.g20-day .g20-kind')).toContainText('не пратакол')
  await page.keyboard.press('End')
  await expect(page).toHaveURL(/step=12$/)
  await page.keyboard.press('Home')
  await expect(page).toHaveURL(/step=1$/)
  await page.locator('[data-next]').click()
  await page.locator('[data-next]').click()
  await expect(page).toHaveURL(/step=3$/)

  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await expect(page).toHaveURL(/#geneva-1920\?step=3$/)
  await expect(current(page)).toHaveAttribute('data-step', '3')
  await expect(page.locator('#g20-day-title')).toHaveText(data.steps[2].label[1])
  await page.reload()
  await expect(current(page)).toHaveAttribute('data-step', '3')
  await expect(page.locator('#g20-day-title')).toHaveText(data.steps[2].label[1])

  await page.locator('[data-step="6"]').click()
  await page.locator('.g20-day a[href="#league?id=mediation"]').click()
  await expect(page.locator('.ln-detail')).toContainText('Полтора часа в Лиге Наций')
  await page.goBack()
  await expect(current(page)).toHaveAttribute('data-step', '6')
  await expect(page.locator('#g20-day-title')).toHaveText('Разговор в Секретариате')
  await page.locator('[data-lang="be"]').click()
  await expect(page.locator('#g20-day-title')).toHaveText('Размова ў Сакратарыяце')
})

test('Compare both records of 16 December and jump to the answer of the 18th', async ({ page }) => {
  for (const language of ['be', 'ru'] as const) {
    await page.goto('#geneva-1920')
    if (language === 'ru') await page.locator('[data-lang="ru"]').click()
    const meeting = page.locator('#g20-meeting')
    await expect(meeting.locator('.g20-source')).toHaveCount(2)
    await expect(meeting.locator('blockquote[lang="fr"]').first()).toContainText('Section Politique')
    await expect(meeting.locator('blockquote[lang="be"]')).toContainText('Дэні')
    await expect(meeting.locator('.g20-translation')).toHaveCount(language === 'be' ? 3 : 4)
    await expect(meeting).toContainText('R586/11/9659/9659 · PDF 28–29')
    await expect(meeting.locator('.g20-compare h3')).toHaveCount(3)
    await expect(meeting.locator('[data-source="diary"] .g20-who')).toContainText(language === 'be' ? 'П\'ер Дэні' : 'Пьер Дени')
    await meeting.locator('a[data-go="7"]').click()
    await expect(page).toHaveURL(/step=7$/)
    await expect(page.locator('#g20-day-title')).toBeFocused()
    await page.locator('.g20-day a[data-part="ballot"]').click()
    await expect(page).toHaveURL(/#geneva-1920\?step=7&part=ballot$/)
    const ballot = page.locator('#g20-ballot')
    await expect(ballot.locator('h2')).toBeFocused()
    await expect(ballot.locator('[data-side="delegation"] .g20-options li')).toHaveCount(2)
    await expect(ballot.locator('[data-side="secretariat"] .g20-options li')).toHaveCount(3)
    await expect(ballot.locator('.g20-reservations li')).toHaveCount(4)
    await expect(page.locator('#g20-trail .g20-route li')).toHaveCount(data.trail.rows.length)
    await expect(page.locator('#g20-trail')).toContainText('20/4/474')
  }
})

test('Link the passport stop, the League cards, the chronology and the story in both directions', async ({ page }) => {
  await page.goto('#passports?id=lastouski&stop=14')
  await page.locator('.pj-links a[href="#geneva-1920?step=6"]').click()
  await expect(current(page)).toHaveAttribute('data-step', '6')
  await page.locator('.g20-day a[href="#league?id=mediation"]').click()
  await expect(page.locator('.ln-detail a[href="#passports?id=lastouski&stop=14"]')).toBeVisible()
  await page.locator('#view a[href="#geneva-1920?step=6"]').first().click()
  await expect(current(page)).toHaveAttribute('data-step', '6')

  await page.goto('#league?id=ballot')
  await expect(page.locator('.ln-detail')).toContainText('Манту')
  await page.locator('.ln-detail a[href="#geneva-1920?step=12"]').click()
  await expect(page.locator('#g20-day-title')).toHaveText('Паведамленне членам Савета')
  await page.locator('.g20-day a[href="#event-E060"]').click()
  await expect(page.locator('#view')).toContainText('Грыб')
  await expect(page.locator('#view')).toContainText('Цвікевіч')
  await expect(page.locator('#view')).toContainText('гэта не спіс удзельнікаў сустрэчы')
  await page.locator('#view a[href="#geneva-1920?step=6"]').click()
  await expect(current(page)).toHaveAttribute('data-step', '6')

  await page.goto('#league')
  await page.locator('#view a[href="#geneva-1920"]').first().click()
  await expect(page.locator('article.g20 h1')).toBeVisible()
  await page.goto('#passports?id=lastouski&stop=14')
  await expect(page.locator('.pj-links a')).toHaveText([
    /Паўтары гадзіны/,
    /16 снежня/,
    /18 снежня/,
    /E060|Храналогія/,
  ])
})

test('Find the story in both languages', async ({ page }) => {
  for (const [language, queries] of [
    ['be', ['Паўтары гадзіны', 'Дэні', 'R586/11/9682/9659']],
    ['ru', ['Полтора часа', 'Mantoux', '20/4/474']],
  ] as const) {
    await page.goto('#home')
    await page.locator(`[data-lang="${language}"]`).click()
    await expect(page.locator('html')).toHaveAttribute('lang', language)
    await page.locator('#find').click()
    const result = page.locator('#results a[href="#geneva-1920"]')
    for (const query of queries) {
      await page.locator('#query').fill(query)
      await expect(result).toBeVisible()
    }
    await expect(result).toContainText(language === 'be' ? 'Паўтары гадзіны' : 'Полтора часа')
    await result.click()
    await expect(page.locator('article.g20 h1')).toContainText(language === 'be' ? 'Паўтары гадзіны' : 'Полтора часа')
  }
})

for (const width of [320, 375]) {
  test(`Read the story at ${width} px without sideways scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 })
    for (const language of ['be', 'ru']) {
      await page.goto('#geneva-1920?step=7')
      if (language === 'ru') await page.locator('[data-lang="ru"]').click()
      await expect(current(page)).toHaveAttribute('data-step', '7')
      // The two records stack on a narrow screen.
      const [left, right] = await page.locator('#g20-meeting .g20-source').evaluateAll((els) =>
        els.map((el) => el.getBoundingClientRect()),
      )
      expect(right.top).toBeGreaterThan(left.bottom - 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    }
  })
}

const headingTop = (page: import('@playwright/test').Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    const header = document.querySelector('header')!.getBoundingClientRect().bottom
    return { top: el.getBoundingClientRect().top, header, height: window.innerHeight }
  })

test('Open each section link in a new tab, in both languages, and after a reload', async ({ context, page }) => {
  await page.goto('#geneva-1920?step=6')
  const parts = [
    ['meeting', 6, '#g20-meeting-title', ['16 снежня: два запісы адной размовы', '16 декабря: две записи одного разговора']],
    ['ballot', 7, '#g20-ballot-title', [/Дзве карткі/, /Две карточки/]],
    ['trail', 12, '#g20-trail-title', [/Хто прасіў/, /Кто просил/]],
  ] as const
  for (const [part, step, heading, titles] of parts) {
    await page.locator(`[data-step="${step}"]`).click()
    const href = await page.locator(`.g20-day a[data-part="${part}"]`).getAttribute('href')
    expect(href).toBe(`#geneva-1920?step=${step}&part=${part}`)
    for (const [i, language] of (['be', 'ru'] as const).entries()) {
      const tab = await context.newPage()
      await tab.addInitScript((l) => localStorage.setItem('bnr-lang', l), language)
      await tab.goto(href!)
      await expect(tab.locator('html')).toHaveAttribute('lang', language)
      await expect(tab.locator('#view')).not.toContainText('Запіс не знойдзены')
      await expect(tab.locator(heading)).toHaveText(titles[i])
      await expect(tab.locator(heading)).toBeInViewport()
      await expect(tab.locator('.g20-steps button[aria-current="step"]')).toHaveAttribute('data-step', String(step))
      await tab.reload()
      await expect(tab.locator(heading)).toBeInViewport()
      await tab.close()
    }
  }
})

for (const [width, height] of [[320, 740], [375, 812]]) {
  test(`On a ${width} px phone a jump shows the chosen day under the header`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('#geneva-1920')
    await page.locator('.g20-jump a[data-go="6"]').click()
    await expect(page.locator('#g20-day-title')).toBeFocused()
    await expect(page.locator('#g20-day-title')).toHaveText('Размова ў Сакратарыяце')
    let box = await headingTop(page, '#g20-day-title')
    expect(box.top).toBeGreaterThanOrEqual(box.header - 1)
    expect(box.top).toBeLessThan(box.height / 3)

    await page.goto('#home')
    await page.goto('#geneva-1920?step=6')
    await expect(page.locator('#g20-day-title')).toBeFocused()
    box = await headingTop(page, '#g20-day-title')
    expect(box.top).toBeGreaterThanOrEqual(box.header - 1)
    expect(box.top).toBeLessThan(box.height / 3)

    // Arrow keys keep the active date visible and focused.
    await page.locator('[data-step="6"]').focus()
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) await page.keyboard.press(key)
    const active = page.locator('[data-step="7"]')
    await expect(active).toBeFocused()
    await expect(active).toHaveAttribute('aria-current', 'step')
    box = await headingTop(page, '[data-step="7"]')
    expect(box.top).toBeGreaterThanOrEqual(box.header - 1)
    expect(box.top).toBeLessThan(box.height)
  })
}

test('One click makes one update after several language switches', async ({ page }) => {
  await page.goto('#geneva-1920?step=6')
  await page.evaluate(() => {
    const original = history.replaceState.bind(history)
    ;(window as unknown as { replaced: number }).replaced = 0
    history.replaceState = (...args: Parameters<History['replaceState']>) => {
      ;(window as unknown as { replaced: number }).replaced++
      return original(...args)
    }
  })
  for (const language of ['ru', 'be', 'ru', 'be']) {
    await page.locator(`[data-lang="${language}"]`).click()
    await expect(page.locator('html')).toHaveAttribute('lang', language)
  }
  await expect(current(page)).toHaveAttribute('data-step', '6')
  await page.evaluate(() => ((window as unknown as { replaced: number }).replaced = 0))
  await page.locator('#g20-meeting a[data-go="7"]').click()
  await expect(page).toHaveURL(/step=7$/)
  expect(await page.evaluate(() => (window as unknown as { replaced: number }).replaced)).toBe(1)
  await page.evaluate(() => ((window as unknown as { replaced: number }).replaced = 0))
  await page.locator('.g20-day a[data-part="ballot"]').click()
  await expect(page).toHaveURL(/step=7&part=ballot$/)
  expect(await page.evaluate(() => (window as unknown as { replaced: number }).replaced)).toBe(1)
})

for (const [width, height] of [[320, 740], [375, 812]])
  for (const language of ['be', 'ru'] as const) {
    test(`On a ${width}×${height} phone in ${language}, tapping a date or the previous and next buttons shows the day under the menu`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.addInitScript((l) => localStorage.setItem('bnr-lang', l), language)
      await page.goto('#geneva-1920')
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      const title = page.locator('#g20-day-title')
      const underMenu = async (label: string) => {
        await expect(title).toHaveText(label)
        const box = await headingTop(page, '#g20-day-title')
        expect(box.top).toBeGreaterThanOrEqual(box.header - 1)
        expect(box.top).toBeLessThan(box.height / 3)
      }
      const label = (n: number) => data.steps[n - 1].label[language === 'be' ? 0 : 1]
      await page.locator('.g20-phases').scrollIntoViewIfNeeded()
      await page.locator('[data-step="6"]').click()
      await expect(page).toHaveURL(/step=6$/)
      await underMenu(label(6))
      await page.locator('[data-next]').scrollIntoViewIfNeeded()
      await page.locator('[data-next]').click()
      await expect(page).toHaveURL(/step=7$/)
      await underMenu(label(7))
      await page.locator('[data-prev]').scrollIntoViewIfNeeded()
      await page.locator('[data-prev]').click()
      await expect(page).toHaveURL(/step=6$/)
      await underMenu(label(6))

      // The keyboard still works on the date grid: focus stays on the active date.
      await page.locator('[data-step="6"]').focus()
      await page.keyboard.press('ArrowRight')
      await expect(page.locator('[data-step="7"]')).toBeFocused()
      await expect(page.locator('[data-step="7"]')).toBeInViewport()
      await page.keyboard.press('Enter')
      await expect(page.locator('[data-step="7"]')).toBeFocused()
      await expect(page.locator('[data-step="7"]')).toBeInViewport()
      await expect(title).toHaveText(label(7))
    })
  }
