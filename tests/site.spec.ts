import { expect, test, type Locator, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import events from '../data/events.json' with { type: 'json' }

const comparison = '#atlas?era=1918&person=P001&with=P002'
const routes = [
  '#home',
  comparison,
  '#map',
  '#hymans',
  '#league?id=presidium-1932',
  '#geneva-1923?step=6',
  '#prague-1931',
  '#zacharka-1928',
  '#zacharka-1932',
  '#league?id=protection',
  '#documents?id=kaunas-1920',
  '#wanted?id=memorial-1932',
  '#passport',
  '#passports?id=klara&page=5',
  '#p-P028',
  '#event-E032',
  '#p-P030',
  '#p-P061',
  '#event-E056',
  '#e-44',
  '#source-S08',
  '#timeline?year=1920',
  '#lesson',
  '#stories',
  '#persons',
  '#event-E078',
  '#atlas?view=leadership',
  comparison + '&view=lesson',
]

async function checkContent(view: Locator, route: string) {
  const link = (hash: string) => view.locator('a[href="' + hash + '"]')
  switch (route) {
    case '#home':
      await expect(link('#atlas').first()).toBeVisible()
      break
    case comparison:
      await expect(view.locator('select[name="person"]')).toHaveValue('P001')
      await expect(view.locator('select[name="with"]')).toHaveValue('P002')
      await expect(view.locator('svg.ba-lines')).toBeVisible()
      await expect(view.locator('.ba-lit path').first()).toHaveAttribute('d', /^M/)
      await expect(link('#p-P001').first()).toBeVisible()
      await expect(link('#p-P002').first()).toBeVisible()
      break
    case '#map':
      await expect(view.locator('#bm-city')).toBeVisible()
      await expect(view.locator('svg .bm-pin[aria-current="location"]')).toBeVisible()
      break
    case '#persons':
      await expect(view.locator('.profile')).toHaveCount(76)
      break
    case '#event-E078':
      await expect(view.locator('[data-relationship] a[href="#event-E041"]')).toBeVisible()
      await expect(view.locator('[data-relationship] a[href="#source-S08"]').first()).toBeVisible()
      break
    case '#atlas?view=leadership':
      await expect(view.locator('table')).toContainText('1919')
      break
    case comparison + '&view=lesson':
      await expect(view.locator('.ba-lesson')).toContainText('1918')
      await expect(view.locator('.ba-save')).toHaveAttribute('href', /^data:text\/plain/)
      break
    case '#hymans':
      await expect(view).toContainText('24.05.1921')
      break
    case '#league?id=presidium-1932':
      await expect(view.locator('.ln-detail h2').first()).toBeVisible()
      await expect(view.locator('.ln-detail a[href*="belhistory.eu/archives/6471"]').first()).toBeVisible()
      break
    case '#geneva-1923?step=6':
      await expect(view.locator('[data-gn-step="6"]')).toHaveAttribute('aria-current', 'step')
      await expect(view.locator('.gn-refs')).toContainText('R1588/40/13669/13669')
      break
    case '#prague-1931':
      await expect(view.locator('.pg-entry')).toHaveCount(4)
      await expect(view.locator('.pg-head')).toContainText('1931–1932')
      await expect(link('#league?id=prague-petition')).toBeVisible()
      await expect(link('#league?id=examination')).toBeVisible()
      break
    case '#zacharka-1928':
      await expect(view.locator('h1')).toContainText('Луган')
      await expect(view.locator('.z-journey')).toContainText('9.12.28')
      await expect(view.locator('.z-steps b')).toHaveText(['PDF 62', 'PDF 63', 'PDF 129', 'PDF 61'])
      await expect(view.locator('.z-reply')).toContainText('sans titre')
      await expect(view.locator('.z-notes')).toContainText('R1829/1A/781/173')
      for (const hash of ['#event-E128', '#geneva-1923', '#zacharka-1932', '#wanted?id=vilna-1928']) {
        await expect(link(hash)).toBeVisible()
      }
      break
    case '#zacharka-1932':
      await expect(view.locator('h1')).toContainText('Захарк')
      await expect(view.locator('.z-journey')).toContainText('R1876/1A/39922/39922')
      await expect(view.locator('.z-reply')).toContainText('Form. A Sent.')
      await expect(view.locator('.z-table tfoot')).toContainText('415 447')
      await expect(view.locator('.z-table tfoot')).toContainText('16 909 300')
      for (const hash of ['#event-E127', '#p-P010', '#wanted?id=memorial-1932']) {
        await expect(link(hash)).toBeVisible()
      }
      break
    case '#league?id=protection':
      await expect(view.locator('.ln-detail')).toContainText(/№\s*428/)
      await expect(view.locator('.ln-detail blockquote')).toContainText('sous sa protection')
      break
    case '#documents?id=kaunas-1920':
      for (const hash of ['#p-P006', '#p-P001', '#event-E059', '#league?id=treaty']) {
        await expect(view.locator(`.dc-detail a[href="${hash}"]`).first()).toBeVisible()
      }
      await expect(view.locator('.dc-detail a[href^="https://skaryna.org/"]').first()).toBeVisible()
      break
    case '#wanted?id=memorial-1932':
      await expect(view.locator('.dc-detail')).toContainText('1897')
      await expect(view.locator('.dc-detail a[href="#league?id=presidium-1932"]').first()).toBeVisible()
      break
    case '#passport':
      await expect(view).toContainText('1922-03-15')
      break
    case '#passports?id=klara&page=5':
      await expect(view.locator('.pc-record h2')).toContainText('Клара')
      await expect(view.locator('.pc-transcript').first()).toContainText('Kovno, le 22 janvier 1923')
      break
    case '#p-P028':
      await expect(view.locator('h1')).toHaveText(/^(Барыс Шымковіч|Борис Шимкович)$/)
      for (const date of ['1919-08-11', '1919-08-17', '1919-08-20'])
        await expect(view.locator('.prose')).toContainText(date)
      await expect(view.locator('.prose')).toContainText(/1 875 (пашпартоў і пасведчанняў|паспортов и удостоверений)/)
      await expect(link('#event-E032')).toBeVisible()
      break
    case '#event-E032':
      await expect(view.locator('h1')).toHaveText('1919-08-11')
      for (const ref of ['#p-P028', '#p-P054', '#source-S154', '#source-S155'])
        await expect(link(ref).first()).toBeVisible()
      break
    case '#p-P030':
      await expect(link('#passports?id=janka')).toContainText('Янка')
      await expect(link('#passports?id=anton')).toHaveCount(0)
      break
    case '#p-P061':
      await expect(view).toContainText(/Мікалай|Николай/)
      await expect(link('#event-E056')).toHaveCount(0)
      break
    case '#event-E056':
      await expect(view).toContainText(/Чарвякоў|Червяков/)
      await expect(link('#p-P006').first()).toBeVisible()
      await expect(link('#p-P061')).toHaveCount(0)
      break
    case '#e-44':
      await expect(view).toContainText('1920')
      await expect(link('#source-S126').first()).toBeVisible()
      break
    case '#source-S08':
      await expect(view).toContainText('2016')
      break
    case '#timeline?year=1920':
      await expect(view.locator('select[name="year"]')).toHaveValue('1920')
      await expect(link('#event-E056').first()).toBeVisible()
      await expect(link('#event-E001')).toHaveCount(0)
      break
    case '#lesson':
    case '#stories':
      await expect(view.locator('a[href^="#"]:visible').first()).toBeVisible()
  }
}

async function checkLayout(page: Page) {
  // Wide document tables may scroll locally. The entire page must fit.
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    )
    .toBeLessThanOrEqual(1)
}

for (const route of routes) {
  test('Bilingual deep link ' + route, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(route)
    const view = page.locator(route === '#home' ? '#home' : '#view')
    const target = route === '#e-44' ? '#event-E045' : route
    await expect(view.locator('h1')).toBeVisible()
    const languages = route === comparison ? ['be', 'ru', 'be'] : ['be', 'ru']
    for (const [step, language] of languages.entries()) {
      const toggle = page.locator('[data-lang="' + language + '"]')
      if (step > 0) await toggle.click()
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      await expect(page).toHaveURL((url) => url.hash === target)
      await expect(view.locator('h1')).toBeVisible()
      await checkContent(view, route)
      await checkLayout(page)
    }
    expect(errors).toEqual([])
  })
}

test('Read the registry template and distinguish it from the 1932 reply', async ({ page }) => {
  await page.goto('#zacharka-1932')
  await page.locator('[data-zjump="z-form-a"]').click()
  await expect(page.locator('#z-form-a')).toBeFocused()
  const form = page.locator('.z-forms')
  await expect(form.locator('blockquote[lang="en"]')).toContainText('has the honour to acknowledge')
  await expect(form).toContainText('Form B')
  await expect(form).toContainText('невядома')
  await expect(form.locator('.z-form-pair a[href*="acknowledgment-of-receipt"]')).toBeVisible()
  await expect(form.locator('.un-source[href*="acknowledgment-of-receipt"]')).toHaveCount(2)
  await expect(page).toHaveURL(/#zacharka-1932\?part=form-a$/)
  await page.locator('[data-zjump="z-quotes"]').click()
  await expect(page).toHaveURL(/#zacharka-1932$/)
  await page.locator('#find').click()
  const result = page.locator('#results a[href="#zacharka-1932?part=form-a"]')
  for (const q of ['форма А циркуляр №11', 'R1458/29/16250/16250']) {
    await page.locator('#query').fill(q)
    await expect(result).toBeVisible()
  }
  await result.click()
  await expect(page.locator('#z-form-a')).toBeInViewport()
  await page.locator('[data-lang="ru"]').click()
  await expect(form).toContainText('Как выглядел экземпляр, который отправили Захарке, неизвестно')
  await expect(form).toContainText('циркуляр № 11')
  await checkLayout(page)
})

test('Navigate passport issuance records, tariffs and renewal in both languages', async ({ page }) => {
  await page.goto('#passports')
  await page.locator('.pc-guides a[href="#passport-issuance"]').click()
  await expect(page.locator('.pi h1')).toHaveText('Як выдавалі пашпарты БНР')
  await expect(page.locator('.pi-source')).toHaveCount(9)
  await checkLayout(page)
  const menu = page.locator('.pi nav details')
  if (!(await menu.evaluate((el) => el.hasAttribute('open')))) await menu.locator('summary').click()
  await menu.locator('a[href="#passport-issuance?id=fees"]').click()
  const entry = page.locator('.pi-current')
  await expect(entry.locator('h2 a')).toBeFocused()
  await expect(entry.locator('dd')).toHaveText(['50', '25', '5'])
  await expect(entry.locator('time')).toHaveText('1919-09-22')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  if (!(await menu.evaluate((el) => el.hasAttribute('open')))) await menu.locator('summary').click()
  await menu.locator('a[aria-current]').click()
  await expect(entry.locator('time')).toBeInViewport()
  await page.locator('[data-lang="ru"]').click()
  await expect(entry.locator('h2')).toContainText('Сколько стоил паспорт')
  await expect(entry.locator('.pi-source')).toContainText('№ 1365')
  await expect(entry.locator('h2')).toBeInViewport()
  await checkLayout(page)
  await page.locator('#find').click()
  await page.locator('#query').fill('1568 Ластовскому')
  await page.locator('#results a[href="#passport-issuance?id=renewal"]').click()
  await expect(entry).toContainText('1921-06-15')
  await entry.locator('a[href="#passports?id=lastouski"]').click()
  await expect(page.locator('.pc-record h2')).toContainText('Ластовский')
  await page.goto('#passport')
  await expect(page.locator('.pp-top a[href="#passport-issuance"]')).toBeVisible()
})

test('Read the 1932 memorandum, change language and follow its entry in the atlas', async ({ page }) => {
  await page.goto('#league?id=presidium-1932')
  await page.locator('.ln-detail a[href="#zacharka-1932"]').click()
  await page.locator('[data-zjump="z-quotes"]').click()
  await expect(page.locator('#z-quotes')).toBeFocused()
  await page.locator('[data-zpart="3"]').click()
  const fragment = page.locator('.z-passage:visible')
  await expect(fragment.locator('[lang="fr"]')).toContainText('capitale Vilno')
  await expect(fragment).toContainText('у Вільні')
  await expect(page.locator('[data-zcity]')).toHaveCount(8)
  await page.locator('[data-zcity="minsk"]').click()
  await expect(page.locator('[data-zpick]')).toHaveValue('minsk')
  await page.locator('[data-lang="ru"]').click()
  await expect(fragment).toContainText('в Вильне')
  await expect(page.locator('[data-zdetail]')).toContainText('в Минске')
  await page.locator('[data-zpick]').selectOption('brest')
  await expect(page.locator('[data-zcity="brest"]')).toHaveAttribute('aria-pressed', 'true')
  await checkLayout(page)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.z-passage:visible')).toHaveCount(5)
  await page.emulateMedia({ media: 'screen' })
  await page.locator('.z-related a[href^="#atlas"]').click()
  await expect(page.locator('.ba-entry a[href="#zacharka-1932"]')).toBeVisible()
  await page.locator('.ba-entry a[href="#event-E127"]').click()
  await expect(page.locator('#view a[href="#zacharka-1932"]')).toBeVisible()
  await page.locator('#find').click()
  await page.locator('#query').fill('R1876/1A/39922/39922')
  await expect(page.locator('#results a[href="#zacharka-1932"]')).toBeVisible()
})

test('Document catalogue includes the League collection and filters by archival reference', async ({
  page,
}) => {
  await page.goto('#documents')
  const kaunas = page.locator('#view a[href="#documents?id=kaunas-1920"]').first()
  await expect(kaunas).toBeVisible()
  await checkLayout(page)
  const { records }: { records: { id: string }[] } = JSON.parse(
    await readFile(new URL('../data/league.json', import.meta.url), 'utf8'),
  )
  const links = await page
    .locator('#view a[href^="#documents?id="]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
  expect(links).toEqual(expect.arrayContaining(records.map(({ id }) => '#documents?id=' + id)))
  await page.locator('#doc-query').fill('1897')
  await expect(kaunas).toBeHidden()
  await expect(page.locator('#view a[href="#documents?id=presidium-1932"]').first()).toBeVisible()
})

test('The 1922 appeal is searchable in both languages and keeps the original verse', async ({ page }) => {
  const route = '#documents?id=prisoners-1922'
  await page.goto('#documents?q=палітвязням')
  await page.locator(`.dc-row[href="${route}"]`).click()
  const card = page.locator('.dc-detail')
  await expect(card.locator('h1')).toHaveText('Дапамога палітвязням. 1922 год')
  await expect(card.locator('.dc-sources a')).toHaveCount(2)
  await expect(card.locator('.dc-sources a').first()).toHaveAttribute('href', /page=94$/)
  await expect(card.locator('.dc-sources a').last()).toHaveAttribute('href', /page=95$/)
  await expect(card).toContainText('582.1.43:155–156')
  const verse = card.locator('blockquote[lang="be"]')
  await expect(verse).toContainText('Па турмам польскім і другім.')
  await checkLayout(page)
  await page.locator('[data-lang="ru"]').click()
  await expect(card.locator('h1')).toHaveText('Помощь политзаключённым. 1922 год')
  await expect(verse).toContainText('Злажыць хоць трохі грошы тым')
  await checkLayout(page)
  await card.locator('a[href="#p-P007"]').click()
  await expect(page.locator(`#view a[href="${route}"]`)).toBeVisible()
  await page.locator('#find').click()
  for (const q of ['деньги для политзаключенных', '3086', 'Пара сынам і на чужыне']) {
    await page.locator('#query').fill(q)
    await expect(page.locator(`#results a[href="${route}"]`)).toBeVisible()
  }
})

test('Trial coverage links both newspaper reports to E095 in both languages', async ({ page }) => {
  const route = '#documents?id=hramada-1928'
  await page.goto('#event-E095')
  await page.locator(`#view a[href="${route}"]`).click()
  const card = page.locator('.dc-detail')
  await expect(card.locator('.eyebrow')).toContainText('Прэса')
  await expect(card.locator('h1')).toContainText('Грошы для палітвязняў')
  await expect(card.locator('.dc-parties')).toContainText('Сведка')
  await expect(card.locator('.dc-citation a[href$="#page=1"]')).toContainText('Воля Працы')
  await expect(card.locator('.dc-citation a[href$="#page=3"]')).toContainText('Robotnik')
  await expect(card.locator('blockquote[lang="be"]')).toContainText('часьць грошы')
  await expect(card).toContainText('нельга пацвердзіць')
  await checkLayout(page)
  await page.locator('[data-lang="ru"]').click()
  await expect(card.locator('h1')).toContainText('Деньги для политзаключённых')
  await expect(card).toContainText('не подтверждают сам перевод')
  await expect(card.locator('.dc-citation').filter({ hasText: 'Robotnik' })).toContainText('пятой колонке')
  await checkLayout(page)
  await card.locator('a[href="#event-E095"]').click()
  await expect(page.locator(`#view a[href="${route}"]`)).toBeVisible()
  await page.goto('#documents?section=press')
  await page.locator('#doc-query').fill('Сьлізь КПЗБ')
  await expect(page.locator(`.dc-row[href="${route}"]`)).toBeVisible()
  await page.locator('#find').click()
  for (const q of ['Józef Śliz', 'нецелевое расходование', 'пераказаў КПЗБ']) {
    await page.locator('#query').fill(q)
    await expect(page.locator(`#results a[href="${route}"]`)).toBeVisible()
  }
})

test('R1692 connects the signed petition and the Polish school memorandum', async ({ page }) => {
  await page.goto('#league?id=recognition')
  await expect(page.locator('.ln-detail .ln-tag')).toHaveClass(/ln-received/)
  await page.locator('.ln-detail a[href="#league?id=schools-poland"]').click()
  await expect(page.locator('.ln-detail')).toContainText('R1692/41/40089/31544')
  await page.locator('#view a[href="#documents?q=R1692"]').click()
  await expect(page.locator('.dc-row')).toHaveCount(6)
  await page.locator('.dc-row[href="#documents?id=bialystok-1924"]').click()
  await page.locator('.dc-path a[href="#documents?id=prisoners"]').click()
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.dc-detail')).toContainText('23 августа')
  await checkLayout(page)
})

test('A League registration leads to both Polish Foreign Ministry files', async ({ page }) => {
  await page.goto('#home')
  await page.locator('#find').click()
  await page.locator('#query').fill('4/14354/14354')
  await page.locator('#results a[href="#league?id=deputies"]').click()
  const detail = page.locator('.ln-detail')
  await expect(detail).toContainText('Беларускі пасольскі клуб')
  await expect(detail.locator('a[href*="szukajwarchiwach.gov.pl/skan/"]')).toHaveCount(6)
  await checkLayout(page)
  await page.locator('[data-lang="ru"]').click()
  await expect(detail).toContainText('4 октября 1929')
  await expect(detail).toContainText('4 июня')
  await expect(detail).toContainText('4 октября 1930')
  await checkLayout(page)
})

test('Follow both Prague petitions through the Polish reply to the committee', async ({ page }) => {
  await page.goto('#stories')
  await page.locator('#view a[href="#prague-1931"]').click()
  const article = page.locator('.pg-story')
  await expect(article.locator('h1')).toHaveText('Дзве петыцыі з Прагі')
  await expect(page.locator('#mainnav [aria-current="page"]')).toHaveAttribute('href', '#stories')
  await expect(article.locator('.pg-head img')).toHaveJSProperty('complete', true)
  await expect.poll(() => article.locator('.pg-head img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  const files = article.locator('.pg-id')
  await expect(files).toHaveCount(4)
  for (const [i, code] of ['28052', '30626', '32885', '33421'].entries()) {
    await expect(files.nth(i)).toContainText(`R2170/4/${code}/14354`)
    await expect(files.nth(i)).toHaveAttribute('href', /^https:\/\/archives\.ungeneva\.org\/[^?]+$/)
  }
  await article.locator('.pg-track a').nth(1).click()
  await expect(article.locator('#prague-august')).toBeFocused()
  await page.locator('[data-lang="ru"]').click()
  await expect(page).toHaveURL(/#prague-1931\?part=august$/)
  await expect(article.locator('h1')).toHaveText('Две петиции из Праги')
  const august = article.locator('.pg-entry').nth(1)
  await august.locator('summary').click()
  await expect(august.locator('details p')).toContainText('24 августа')
  await expect(august.locator('figure')).toContainText('АТКРЫТА')
  await checkLayout(page)
  await article.locator('.pg-track a').nth(2).click()
  await expect(article.locator('#prague-reply')).toBeFocused()
  await expect(article).toContainText('4405/31')
  await expect(article).toContainText('9 декабря')
  await article.locator('.pg-track a').nth(3).click()
  await expect(article.locator('#prague-outcome')).toBeFocused()
  await article.locator('a[href="#league?id=examination"]').click()
  const detail = page.locator('.ln-detail')
  await expect(detail).toContainText('C.315.1932.I')
  await detail.locator('a[href="#documents?id=examination"]').click()
  await page.locator('.dc-detail a[href="#prague-1931"]').click()
  await article.locator('a[href="#wanted?id=prague-date"]').click()
  await expect(page.locator('.dc-detail')).toContainText('75–77')
  await page.locator('#find').click()
  await page.locator('#query').fill('4405/31')
  await page.locator('#results a[href="#prague-1931"]').click()
  await expect(article.locator('h1')).toBeVisible()
  await checkLayout(page)
})

test('The 1929 petition leads to the committee conclusion and a separate Prague case', async ({ page }) => {
  await page.goto('#league?id=deputies')
  const detail = page.locator('.ln-detail')
  await detail.locator('a[href="#league?id=deputies-review"]').click()
  await expect(detail).toContainText('7 красавіка 1931')
  await expect(detail.locator('.ln-meta')).toContainText('20 студзеня 1931')
  await expect(detail.locator('blockquote')).toContainText('sans la signaler')
  await expect(detail.locator('blockquote footer')).toContainText('Савета')
  await expect(detail).toContainText('R2170/4/16987/14354')
  await expect(detail.locator('a[href*="repozytorium.uwb.edu.pl"]')).toBeVisible()
  await checkLayout(page)
  await page.locator('[data-lang="ru"]').click()
  await expect(detail.locator('blockquote footer')).toContainText('не вынося его на обсуждение Совета')
  await expect(detail).toContainText('7 апреля 1931')
  await expect(detail).toContainText('10 апреля')
  await expect(detail).toContainText('24 августа')
  await expect(detail).toContainText('2704/31')
  await checkLayout(page)
  await detail.locator('a[href="#league?id=prague-followup"]').click()
  await expect(detail).toContainText('21 августа 1931')
  await expect(detail).toContainText('R2170/4/32885/14354')
  await page.locator('#find').click()
  await page.locator('#query').fill('C.221.1931.I')
  await page.locator('#results a[href="#league?id=deputies-review"]').click()
  await detail.locator('a[href="#documents?id=deputies-review"]').click()
  await expect(page.locator('.dc-detail')).toContainText('Комитет трёх')
})

test('A shelf mark opens both Baltic documents and the correct event', async ({ page }) => {
  await page.goto('#documents?q=ERA.957.11.435')
  await expect(page.locator('.dc-row')).toHaveCount(2)
  await page.locator('.dc-row[href="#documents?id=baltic-1920"]').click()
  await expect(page.locator('.dc-scans a')).toHaveCount(15)
  await page.locator('.dc-path a[href="#documents?id=estonia-cover"]').click()
  await expect(page.locator('.dc-detail')).toContainText('18743')
  await page.locator('.dc-detail a[href="#event-E124"]').click()
  await expect(page.locator('#view a[href="#documents?id=estonia-cover"]')).toBeVisible()
})

test('A request for the 1932 memorandum keeps its own link in the correction form', async ({ page }) => {
  await page.goto('#wanted')
  await page.locator('#view a[href="#wanted?id=memorial-1932"]').first().click()
  await expect(page).toHaveURL(/#wanted\?id=memorial-1932$/)
  await page.locator('.dc-detail a[href^="#contribute?"]').first().click()
  await expect(page.locator('#correction input[name="record"]')).toHaveValue(/#wanted\?id=memorial-1932$/)
  await page.locator('#correction textarea[name="change"]').fill('Тэст')
  await page.locator('#correction textarea[name="evidence"]').fill('LVVA')
  await page.locator('#correction button[type="submit"]').click()
  await expect(page.locator('#draft a[download]')).toHaveAttribute('download', 'bnr-finding.txt')
  await expect(page.locator('#draft a[target="_blank"]')).toHaveAttribute('href', /memorial-1932/)
})

test('Geneva correspondence links preserve the step and distinguish evidence from leads', async ({ page }) => {
  await page.goto('#league?id=hague')
  await page.locator('.ln-detail a[href="#geneva-1923"]').click()
  await expect(page.locator('[data-gn-prev]')).toBeDisabled()
  for (let step = 1; step <= 7; step++) {
    await expect(page.locator(`[data-gn-step="${step}"]`)).toHaveAttribute('aria-current', 'step')
    await expect(page.locator('.gn-refs')).toContainText(step === 7 ? '57851' : '29545')
    await checkLayout(page)
    if (step < 7) await page.locator('[data-gn-next]').click()
  }
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.gn-story h1')).toContainText('должность')
  await expect(page.locator('[data-gn-step="7"]')).toHaveAttribute('aria-current', 'step')
  await page.locator('.gn-story footer a[href="#league?id=krechevsky-1927"]').click()
  await expect(page.locator('.ln-detail')).toContainText('57851')
  await page.goto('#documents?q=39058')
  await page.locator('.dc-row[href="#documents?id=lastouski"]').click()
  await page.locator('.dc-path a[href="#documents?id=committee-1924"]').click()
  await expect(page.locator('.dc-detail')).toContainText('R1619/41/39058/1153')
  await page.goto('#league?id=zacharka-1928')
  await expect(page.locator('.ln-detail .ln-tag')).toHaveClass(/ln-received/)
  await expect(page.locator('.ln-detail')).toContainText('PDF 61–63, 129 · № 35')
  await page.locator('.ln-detail a[href="#event-E128"]').click()
  await page.locator('#view a[href="#zacharka-1928"]').first().click()
  await page.locator('.z-story a[href="#league?id=zacharka-1928"]').click()
  await page.locator('.ln-detail a[href="#wanted?id=vilna-1928"]').click()
  await expect(page.locator('.dc-detail')).toContainText('R1829/1A/781/173')
  await expect(page.locator('.dc-detail')).toContainText('формы A')
})

test('League filters distinguish the Rada from other petitioners across views', async ({ page }) => {
  await page.goto('#league?id=presidium-1932')
  const group = page.locator('select#ln-group')
  const rada = page.locator('.ln-entry[data-id="presidium-1932"]')
  const prague = page.locator('.ln-entry[data-id="prague-followup"]')
  await group.selectOption('bnr')
  await expect(rada).toBeVisible()
  await expect(prague).toBeHidden()
  await group.selectOption('other')
  await expect(prague).toBeVisible()
  await expect(rada).toBeHidden()
  await group.selectOption('all')
  await expect(rada).toBeVisible()
  await expect(prague).toBeVisible()
  await page.locator('button[data-mode="map"]').click()
  await expect(page.locator('.ln-map svg').first()).toBeVisible()
  await expect(page.locator('.ln-map button[data-city="lugano"]')).toBeVisible()
  await checkLayout(page)
  await page.locator('button[data-mode="network"]').click()
  await expect(page.locator('.ln-network a[href="#p-P006"]').first()).toBeVisible()
  await checkLayout(page)
})

test('Find League correspondence by reference and export only the selected year', async ({ page }) => {
  await page.goto('#home')
  await page.locator('#find').click()
  await page.locator('#query').fill('4/28052/15354')
  await page.locator('#results a[href="#league?id=prague-petition"]').click()
  await expect(page.locator('.ln-detail')).toContainText('7 мая')
  await page.locator('#ln-year').selectOption('1926')
  await expect(page.locator('.ln-detail')).toContainText('P. Kretchevsky')
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('#ln-year')).toHaveValue('1926')
  const pending = page.waitForEvent('download')
  await page.locator('[data-csv]').click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('bnr-league-ru.csv')
  const csv = await readFile(await download.path(), 'utf8')
  expect(csv).toContain('#league?id=prague-1926')
  expect(csv).not.toContain('prague-petition')
  await page.locator('.ln-detail a[href="#league?id=recognition"]').click()
  await expect(page.locator('.ln-detail')).toContainText('I–50/2')
  await expect(page.locator('#ln-year')).toHaveValue('all')
})

test('The Vilna committee links the 1918 act, the 1934 League record and the catalogue', async ({ page }) => {
  await page.goto('#event-E010')
  await page.locator('#view a[href="#league?id=vilna-1934"]').click()
  await expect(page.locator('.ln-head')).toContainText('1920–1936')
  await page.locator('#ln-year').selectOption('1934')
  await page.locator('#ln-group').selectOption('other')
  const card = page.locator('.ln-detail')
  await expect(card.locator('.ln-received')).toBeVisible()
  await expect(card.locator('a[href="#vilna-1934"]')).toBeVisible()
  await expect(card).toContainText('8 кастрычніка 1934')
  await checkLayout(page)
  await page.locator('[data-lang="ru"]').click()
  await expect(card).toContainText('8 октября 1934')
  await expect(card.locator('a[href="#event-E010"]')).toBeVisible()
  await card.locator('a[href="#documents?id=vilna-1934"]').click()
  await expect(page.locator('.dc-detail a[href="#vilna-1934"]')).toBeVisible()
  await expect(page.locator('.dc-detail')).toContainText('R3637/1/10502/10502/Jacket1')
  await checkLayout(page)
})

test('Overview includes years without records and opens one full year', async ({ page }) => {
  await page.goto('#timeline')
  await page.locator('.yearOverview summary').click()
  await expect(page.locator('.yearGrid > *')).toHaveCount(54)
  await checkLayout(page)
  await page.locator('.yearGrid a[data-year="1920"]').click()
  const expected = events.filter(e => e.y === 1920).map(e => '#event-' + e.id).sort()
  await expect(page.locator('.entry')).toHaveCount(expected.length)
  const dates = page.locator('.entry .date a[href^="#event-"]')
  expect((await dates.evaluateAll(links => links.map(a => a.getAttribute('href')))).sort()).toEqual(expected)
  await expect(page.locator('.entry .date a[href="#event-E130"]')).toBeVisible()
  await expect(page.locator('.entry .date a[href="#event-E129"]')).toBeVisible()
  await expect(page.locator('.entry .date a[href="#event-E123"]')).toBeVisible()
  await expect(page.locator('.entry .date a[href="#event-E124"]')).toBeVisible()
  await page.locator('select[name="year"]').selectOption('')
  await page.locator('select[name="rating"]').selectOption('dis')
  await expect(page.locator('.entry')).toHaveCount(12)
})

test('Both branches of 1919 are reachable from the dispute', async ({ page }) => {
  await page.goto('#issue-3')
  const links = page.locator('.issue a[href^="#atlas?era=1919&episode="]')
  await expect(links).toHaveCount(2)
  await links.first().click()
  await expect(page.locator('#view h1')).toContainText('БНР')
  await checkLayout(page)
})

test('Full text from the 1921 dossier is indexed in both interfaces', async ({ page }) => {
  await page.goto('#home')
  for (const language of ['be', 'ru']) {
    await page.locator('[data-lang="' + language + '"]').click()
    await page.locator('#find').click()
    await page.locator('#query').fill('примирить')
    await expect(page.locator('#results a[href="#hymans"]')).toBeVisible()
    await page.locator('#results a[href="#hymans"]').click()
    await expect(page.locator('#view h1')).toContainText('1921')
  }
})

test('Passport gallery and zoom share the current page across languages', async ({ page }) => {
  await page.route('https://nashaniva.com/**', (route) =>
    route.fulfill({ path: 'public/photos/charter.png', contentType: 'image/png' }),
  )
  await page.goto('#passports')
  await expect(page.locator('.pc-record h2')).toContainText('Лібін')
  await expect(page.locator('.pc-map')).toBeVisible()
  const gallery = page.locator('.pc-gallery')
  const dialog = gallery.locator('dialog')
  const transcript = page.locator('.pc-transcript').first()
  await gallery.locator('[data-next]:visible').click()
  await expect(transcript).toContainText('K. Libin')
  await gallery.locator('[data-zoom]:visible').click()
  await expect(dialog).toBeVisible()
  await dialog.locator('[data-next]').click()
  await dialog.locator('[data-close]').click()
  await expect(dialog).toBeHidden()
  await expect(transcript).toContainText('Amerika')
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.pc-record h2')).toContainText('Либин')
  await expect(transcript).toContainText('Amerika')
  await expect(page).toHaveURL(/#passports\?.*\bpage=3\b/)
  await checkLayout(page)
})

test('Bialik passport shows six local illustrations with original PDF links', async ({ page }) => {
  await page.goto('#passports?id=bialik')
  const gallery = page.locator('.pc-gallery')
  const previews = gallery.locator('.pc-previews button')
  const picture = gallery.locator('[data-zoom] img')
  const caption = page.locator('.pc-caption')
  await expect(previews).toHaveCount(6)
  const widths = [860, 327, 459, 335, 330, 354]
  for (const [i, width] of widths.entries()) {
    await previews.nth(i).click()
    await expect(previews.nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(gallery.locator('.pc-credit a')).toHaveAttribute('href', /#page=[1-4]$/)
    await expect(picture).toHaveAttribute('src', /^\/bnr-archive\/photos\/bialik\//)
    await expect(picture).toHaveJSProperty('naturalWidth', width)
    await expect(caption).toContainText('Іл. ' + (i + 1))
    await checkLayout(page)
  }
  await previews.nth(2).click()
  await page.locator('[data-lang="ru"]').click()
  await expect(page).toHaveURL(/#passports\?id=bialik&page=3$/)
  await expect(caption).toContainText('Фотография супругов')
  await gallery.locator('[data-zoom]').click()
  await expect(gallery.locator('dialog img')).toHaveJSProperty('naturalWidth', 459)
  await gallery.locator('[data-plus]').click()
  await expect(gallery.locator('[data-fit]')).toHaveText('150%')
  await gallery.locator('dialog [data-next]').click()
  await gallery.locator('[data-close]').click()
  await expect(previews.nth(3)).toHaveAttribute('aria-pressed', 'true')
  await expect(caption).toContainText('Frau Menia')
  await checkLayout(page)
})

test('A transcribed line in the search index leads to the right leaf', async ({ page }) => {
  await page.goto('#home')
  await page.locator('#find').click()
  await page.locator('#query').fill('joining my cousin')
  await page.locator('#results a[href="#passports?id=libin&page=4"]').click()
  await expect(page.locator('.pc-transcript')).toContainText('joining my cousin')
})

test('Selecting Kovno leads to the extension record even if the image is unavailable', async ({ page }) => {
  await page.route('https://upload.wikimedia.org/**', (route) => route.abort())
  await page.goto('#passports?id=klara')
  await page.locator('.pm-item').filter({ hasText: 'Коўна' }).click()
  await page.locator('.pm-info button').click()
  await expect(page).toHaveURL(/#passports\?id=klara&page=5$/)
  await expect(page.locator('.pc-transcript')).toContainText('Kovno, le 22 janvier 1923')
  await expect(page.locator('.pc-reader')).toContainText('не ўдалося')
  await expect(page.locator('.pc-credit a').first()).toHaveAttribute(
    'href',
    /^https:\/\/commons\.wikimedia\.org/,
  )
})

test('Searching a passport number opens the collection record', async ({ page }) => {
  await page.goto('#home')
  await page.locator('#find').click()
  await page.locator('#query').fill('1009')
  await page.locator('#results a[href="#passports?id=klara"]').click()
  await expect(page.locator('.pc-record h2')).toContainText('Клара')
  await page.locator('#find').click()
  await page.locator('#query').fill('126')
  const result = page.locator('#results a[href="#passports?id=achramovic"]')
  await expect(result).toContainText('№ 126')
  await result.click()
  for (const language of ['be', 'ru']) {
    await page.locator('[data-lang="' + language + '"]').click()
    await expect(page.locator('.pc-type b')).toHaveText('№ 126')
    await expect(page.locator('.pc-meta')).toHaveText(language === 'be' ? '1920 · Берлін' : '1920 · Берлин')
    await expect(page.locator('.pc-note p')).not.toContainText('126')
  }
  await page.locator('.pc-provenance a[href="#documents?id=passport-achramovic"]').click()
  await expect(page.locator('.dc-detail h1')).toContainText('Ахрамович № 126')
})

test('Libin passport has a stable link, credited image and separate visa application', async ({ page }) => {
  const imageURL = 'https://nashaniva.com/photos/z_2024_12/2024-12-09165322-s99mf.jpg'
  // Keep the build independent of the external newspaper and load a valid test image.
  await page.route(imageURL, (route) =>
    route.fulfill({ path: 'public/photos/charter.png', contentType: 'image/png' }),
  )
  await page.goto('#passport?document=libin')
  const card = page.locator('#libin')
  for (const language of ['be', 'ru']) {
    await page.locator('[data-lang="' + language + '"]').click()
    await expect(card.locator('h3')).toContainText('734/540')
    await expect(card.locator('.origin a').first()).toHaveAttribute(
      'href',
      language === 'be' ? 'https://nashaniva.com/357059' : 'https://nashaniva.com/ru/357059',
    )
    await expect(card.locator('figure img')).toHaveAttribute('src', imageURL)
    await expect(card.locator('figure')).toBeInViewport()
    await expect(card.locator('figure img')).toHaveAttribute('alt', /Kuina Libin/)
    await expect(card.locator('li a')).toHaveCount(3)
    await expect(card.locator('li a').last()).toHaveAttribute('href', /7klnj\.png$/)
    await expect(page.locator('.passport-spec article')).toHaveCount(3)
    await checkLayout(page)
  }
})

test('Passport description and sources survive unavailable external images', async ({ page }) => {
  await page.route('https://nashaniva.com/photos/**', (route) => route.abort())
  await page.goto('#home')
  await page.locator('#find').click()
  await page.locator('#query').fill('Kuina Libin')
  await page.locator('#results a[href="#passport?document=libin"]').click()
  await expect(page.locator('#libin.no-cover')).toBeInViewport()
  await expect(page.locator('#libin figure')).toBeHidden()
  await expect(page.locator('#libin a[href="#source-S56"]')).toBeVisible()
  await checkLayout(page)
})

test('Visitor corrections remain drafts until explicitly shared', async ({ page }) => {
  await page.goto('#contribute?ref=event-E078')
  await expect(page.locator('input[name=record]')).toHaveValue(/#event-E078$/)
  await page.locator('[name=change]').fill('1919 <test>')
  await page.locator('[name=evidence]').fill('S08')
  await page.locator('#correction [type=submit]').click()
  await expect(page.locator('#draft a[download]')).toHaveAttribute('href', /^data:text\/plain/)
  await expect(page.locator('#draft a[target=_blank]')).toHaveAttribute(
    'href',
    /^https:\/\/github.com\/DemonazGH\/bnr-archive\/issues\/new\?/,
  )
  await expect(page.locator('#draft test')).toHaveCount(0)
})

test('Passport catalogue groups by kind and city, then orders by issue date', async ({ page }) => {
  await page.goto('#passports')
  const catalogue = page.locator('.pc-catalogue')
  const civil = catalogue.locator('[data-kind="civil"]')
  const diplomatic = catalogue.locator('[data-kind="diplomatic"]')
  await expect(civil.locator('a')).toHaveCount(7)
  await expect(diplomatic.locator('a')).toHaveCount(12)
  await expect(catalogue.locator('[data-kind="unknown"] a')).toHaveCount(5)
  await expect(diplomatic.locator('h3').last()).toContainText('не ўдакладненае')
  const berlin = civil.locator('.pc-city').filter({ hasText: 'Берлін' })
  await expect(berlin.locator('time')).toHaveText(['1920', '1920-11-04', '1923-03-15', '1923-06-22'])
  await checkLayout(page)
  const search = catalogue.getByRole('searchbox')
  await search.fill('№ 126')
  await expect(catalogue.locator('nav a')).toHaveCount(1)
  await expect(civil.locator('a')).toHaveAttribute('href', '#passports?id=achramovic')
  await expect(civil.locator('a')).toContainText('Ахрамовіч № 126')
  await search.fill('Антон Чэрэпук')
  await expect(civil.locator('a')).toContainText('721')
  await search.fill('№ 302')
  await expect(diplomatic.locator('a')).toContainText('Васількоўскі № 302')
  await expect(diplomatic.locator('h3')).toContainText('не ўдакладненае')
  await search.fill('№ 19')
  await expect(catalogue.locator('nav a')).toHaveCount(1)
  await expect(diplomatic.locator('a')).toHaveAttribute('href', '#passports?id=duseuski-19')
  await search.fill('Samuel Bernstein')
  await expect(civil.locator('a')).toContainText('428/234')
  await civil.locator('a').press('Enter')
  await expect(page.locator('.pc-record h2')).toContainText('Бэрнштэйн')
  await expect(catalogue.locator('nav')).toBeHidden()
  await page.locator('[data-lang="ru"]').click()
  await expect(catalogue.locator('summary')).toContainText('Общегражданские')
  await catalogue.locator('summary').press('Enter')
  await expect(catalogue.locator('[aria-current="page"]')).toContainText('Бернштейн')
  await checkLayout(page)
})

test('Archivy passports connect owners, published records and the catalogue in both languages', async ({ page }) => {
  for (const [id, person, source, be, ru, number, issue, note] of [
    ['jakubiecki', 'P037', 'S141', 'Якубецкі', 'Якубецкий', '52', '1919-08-20', '1313'],
    ['lastouski', 'P006', 'S142', 'Ластоўскі', 'Ластовский', '101', '1919-12-15', '1568'],
    ['vasilkouski', 'P053', 'S143', 'Васількоўскі', 'Васильковский', '302', '1920-06-25', '2608'],
  ]) {
    const route = '#passports?id=' + id
    await page.goto('#p-' + person)
    await page.locator('#view a[href="' + route + '"]').first().click()
    for (const language of ['be', 'ru']) {
      await page.locator('[data-lang="' + language + '"]').click()
      await expect(page.locator('.pc-record h2')).toContainText(language === 'be' ? be : ru)
      await expect(page.locator('.pc-meta')).toContainText(issue)
      await expect(page.locator('.pc-type b')).toHaveText('№ ' + number)
      if (id === 'lastouski') {
        // The scans replaced the text-only notice. The publication stays as the second source.
        await expect(page.locator('.pc-note')).toHaveCount(0)
        await expect(page.locator('.pc-gallery')).toHaveCount(1)
        await expect(page.locator('.pc-provenance')).toContainText('№ ' + note)
      } else {
        await expect(page.locator('.pc-gallery, .pc-record img')).toHaveCount(0)
        await expect(page.locator('.pc-note a')).toContainText('№ ' + note)
      }
      await expect(page.locator('.pc-provenance a[href="#p-' + person + '"]')).toBeVisible()
      await expect(page.locator('.pc-provenance a[href="#source-' + source + '"]')).toBeVisible()
      await checkLayout(page)
    }
    await page.locator('.pc-provenance a[href="#documents?id=passport-' + id + '"]').click()
    await expect(page.locator('.dc-detail h1')).toContainText(ru)
    await expect(page.locator('.dc-detail .eyebrow').first()).toContainText(issue)
  }
})

async function openPassportSearch(page: Page, language: string) {
  await page.goto('#passports')
  const search = page.locator('.pc-catalogue').getByRole('searchbox')
  await expect(search).toBeVisible()
  await page.locator(`[data-lang="${language}"]`).click()
  // The language switch replaces the input after the asynchronous route loads.
  await expect(search).toHaveAccessibleName(language === 'be' ? 'Імя ці нумар пашпарта' : 'Имя или номер паспорта')
  return search
}

test('Stanislava’s biography links to her own passport and onward to passport 101', async ({ page }) => {
  const route = '#passports?id=lastouskaja'
  const links = page.locator('.pc-provenance')
  for (const [language, name, bio] of [
    ['be', 'Станіслава', 'Біяграфія'],
    ['ru', 'Станислава', 'Биография'],
  ]) {
    const search = await openPassportSearch(page, language)
    const catalogue = page.locator('.pc-catalogue')
    await search.fill(name)
    const entry = catalogue.locator(`[data-kind="diplomatic"] a[href="${route}"]`)
    await expect(entry).toContainText(name)
    await expect(entry).not.toContainText('№')
    await expect(entry.locator('time')).toHaveCount(0)
    await entry.click()
    await expect(page.locator('.pc-note')).toBeVisible()
    await expect(page.locator('.pc-type b, .pc-gallery, .pc-geo')).toHaveCount(0)
    await links.locator('a[href="#passports?id=lastouski"]').click()
    await expect(page.locator('.pc-type b')).toHaveText('№ 101')
    await links.locator(`a[href="${route}"]`).click()
    await expect(page.locator('.pc-record h2')).toContainText(name)
    await checkLayout(page)
    await links.locator('a[href="#p-P064"]').click()
    await expect(page.locator('#view h1')).toContainText(name)
    await expect(page.getByRole('heading', { name: bio, exact: true })).toBeVisible()
    await checkLayout(page)
    await page.locator(`#view a[href="${route}"]`).first().click()
    await links.locator('a[href="#documents?id=passport-lastouskaja"]').click()
    await expect(page.locator('.dc-detail h1')).toContainText(name)
    await expect(page.locator('.dc-detail h1')).not.toContainText('№')
    await expect(page.locator('.dc-people a[href="#p-P064"]')).toBeVisible()
  }
})

test('Riga statements link both holders and show the correct leaf in each language', async ({ page }) => {
  const catalogue = page.locator('.pc-catalogue')
  const gallery = page.locator('.pc-gallery')
  for (const [language, tankel, bogorad] of [
    ['be', 'Сімон Танкель', 'Хоне Багарад'],
    ['ru', 'Симон Танкель', 'Хоне Богорад'],
  ]) {
    const search = await openPassportSearch(page, language)
    await search.fill('Hone Bogorod')
    await expect(catalogue.locator('nav a')).toHaveCount(1)
    await expect(catalogue.locator('nav a')).toContainText(bogorad)
    await search.fill('№ 220')
    const entry = catalogue.locator('[data-kind="unknown"] a')
    await expect(entry).toContainText(tankel + ' № 220')
    await expect(entry.locator('.pc-undated')).toContainText('1920-06-01')
    await entry.click()
    for (const [id, name, leaf, fragment] of [
      ['tankel', tankel, '81', '№ 220'],
      ['bogorad', bogorad, '80', 'Хоне Богорадъ'],
    ]) {
      await expect(page.locator('.pc-record h2')).toHaveText(name)
      await expect(page.locator('.pc-type b')).toHaveCount(id === 'tankel' ? 1 : 0)
      await expect(page.locator('.pc-transcript')).toContainText(fragment)
      await expect(gallery.locator('.pc-credit')).toContainText(`LNA LVVA, 2574. f., 2. apr., 3. l., ${leaf}. lp.`)
      const photo = gallery.locator('[data-zoom] img')
      await expect(photo).toHaveAttribute('src', `/bnr-archive/photos/${id}/lvva-2574-2-3-${leaf}.jpg`)
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      await gallery.locator('[data-zoom]').click()
      await expect(gallery.locator('dialog img')).toHaveJSProperty('src', await photo.evaluate((img: HTMLImageElement) => img.src))
      await gallery.locator('[data-close]').click()
      await expect(page.locator('.pc-geo .pm-item')).toHaveAttribute('data-role', 'record')
      await expect(page.locator('.pc-provenance a[href="#source-S240"]')).toBeVisible()
      await checkLayout(page)
      if (id === 'tankel') await page.locator('.pc-provenance a[href="#passports?id=bogorad"]').click()
    }
    await page.locator('.pc-provenance a[href="#documents?id=passport-bogorad"]').click()
    await expect(page.locator('.dc-detail h1')).toHaveText(bogorad)
  }
})

test('Passport 102 links the report and the holder without assigning an issue date', async ({ page }) => {
  const catalogue = page.locator('.pc-catalogue')
  for (const [language, name, query] of [
    ['be', 'Язэп Мамонька', '№ 102'],
    ['ru', 'Иосиф Мамонько', 'Мамонька'],
  ]) {
    const search = await openPassportSearch(page, language)
    for (const term of ['№ 212', '292', 'Wolkowitz', 'Volkovitz']) {
      await search.fill(term)
      await expect(catalogue.locator('nav a')).toHaveCount(0)
      await expect(catalogue.locator('.pc-mention')).toBeVisible()
    }
    await search.fill(query)
    const result = catalogue.locator('[data-kind="diplomatic"] a[href="#passports?id=mamonka"]')
    await expect(result.locator('.pc-undated')).toContainText('1920-06-08')
    await result.click()
    await expect(page.locator('.pc-record h2')).toHaveText(name)
    await expect(page.locator('.pc-type b')).toHaveText('№ 102')
    await expect(page.locator('.pc-transcript')).toContainText('дипломатическій паспортъ № 102')
    await expect(page.locator('.pc-previews button')).toHaveCount(5)
    await expect(page.locator('.pc-geo .pm-item[data-role="issue"]')).toHaveCount(0)
    await page.locator('.pc-geo .pm-item[data-role="visa"]').click()
    await expect(page.locator('.pc-geo .pm-info')).toContainText('№ 261')
    const links = page.locator('.pc-provenance')
    await expect(links.locator('a[href="#source-S166"]')).toBeVisible()
    await expect(links.locator('a[href="#source-S241"]')).toBeVisible()
    await expect(links.locator('a[href="#p-P055"]')).toBeVisible()
    await expect(links.locator('a[href="#p-P057"]')).toHaveCount(0)
    await checkLayout(page)
    await links.locator('a[href="#documents?id=passport-mamonka"]').click()
    await expect(page.locator('.dc-detail h1')).toHaveText(name + ' № 102')
    await expect(page.locator('.dc-detail .dc-people a[href="#p-P055"]')).toBeVisible()
  }
})

test('Prague register preserves the readings, visa numbers and links between the Mamonkas', async ({ page }) => {
  const wife = '#passports?id=mamonka-aleksandra'
  const husband = '#passports?id=mamonka'
  for (const [language, name, probable] of [
    ['be', 'Аляксандра Мамонька', 'Верагодны № 10/168'],
    ['ru', 'Александра Мамонько', 'Вероятный № 10/168'],
  ]) {
    const search = await openPassportSearch(page, language)
    const result = page.locator('.pc-catalogue nav a')
    for (const term of ['№ 10./168.', '10/168', 'Александра Мамонька', 'Mamonko’ienė']) {
      await search.fill(term)
      await expect(result).toHaveCount(1)
      await expect(result).toHaveAttribute('href', wife)
      await expect(result).toContainText(probable)
    }
    await expect(result.locator('time')).toHaveCount(0)
    await result.click()
    await expect(page.locator('.pc-record h2')).toHaveText(name)
    await expect(page.locator('.pc-type b')).toHaveText(probable)
    const register = page.locator('.pc-register')
    await expect(register.locator('tbody tr')).toHaveCount(2)
    await expect(register.locator('.pc-current td')).toHaveText(['6', '10./168.', '262'])
    await expect(register.locator('a[href*="/iiif/"]')).toHaveCount(3)
    await expect(page.locator('.pc-provenance a[href="#source-S246"]')).toBeVisible()
    await expect(page.locator('.pc-provenance a[href="#p-P055"]')).toHaveCount(0)
    await checkLayout(page)
    await page.locator(`.pc-provenance a[href="${husband}"]`).click()
    await expect(register.locator('.pc-current td')).toHaveText(['5', '102.', '261'])
    await register.locator(`a[href="${wife}"]`).click()
    await page.locator('.pc-provenance a[href="#documents?id=passport-mamonka-aleksandra"]').click()
    await expect(page.locator('.dc-detail h1')).toContainText(probable)
  }
})

test('Wolkowitz comparison keeps the two readings distinct and opens each source', async ({ page }) => {
  const route = '#passports?id=mamonka&compare=valkovich'
  await page.goto('#passports')
  await page.locator('#pc-name').fill('№ 292')
  await page.locator('.pc-mention').click()
  await expect(page).toHaveURL(url => url.hash === route)
  const panel = page.locator('.pc-comparison')
  await expect(panel.locator('h2')).toBeInViewport()
  await expect(panel.locator('.pc-reading-line')).toHaveText(['№ 292 Wolkowitz', '№ 292 Volkovitz', '№ 212 Вальковіча'])
  for (const [n, file, credit] of [
    ['2', 'lvva-69.jpg', '69. lp.'],
    ['3', 'lvva-68-detail.jpg', '68. lp.'],
    ['5', 'lcva-269v.png', '00374'],
  ]) {
    await panel.locator(`[data-leaf="${n}"]`).click()
    const img = page.locator('.pc-gallery [data-zoom] img')
    await expect(img).toHaveAttribute('src', '/bnr-archive/photos/mamonka/' + file)
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('.pc-credit')).toContainText(credit)
    await expect(page).toHaveURL(url => url.hash.endsWith('&page=' + n))
  }
  await page.locator('[data-lang="ru"]').click()
  await expect(page.locator('.pc-transcript')).toContainText('№ 212')
  await page.locator('#find').click()
  await page.locator('#query').fill('Валкович 212')
  await page.locator(`#results a[href="${route}"]`).click()
  await expect(panel.locator('h2')).toHaveText('Валкович · № 292 или № 212?')
  await expect(panel.locator('h2')).toBeInViewport()
  await checkLayout(page)
})

test('Valkovich spouses keep the uncertainty label in search, both catalogues and family links', async ({ page }) => {
  const catalogue = page.locator('.pc-catalogue')
  for (const [language, label, surname] of [['be', 'Верагодны № ', 'Валковіч'], ['ru', 'Вероятный № ', 'Валкович']]) {
    for (const [id, spouse, number] of [['valkovich', 'valkovich-aleksandra', '725'], ['valkovich-aleksandra', 'valkovich', '726']]) {
      const search = await openPassportSearch(page, language)
      await search.fill(surname)
      await expect(catalogue.locator('nav a')).toHaveCount(2)
      await search.fill('№ ' + number)
      const result = catalogue.locator('[data-kind="unknown"] a')
      await expect(result).toHaveAttribute('href', '#passports?id=' + id)
      await expect(result).toContainText(label + number)
      await expect(result.locator('time')).toHaveText('1923-01-13')
      await result.click()
      await expect(page.locator('.pc-type b')).toHaveText(label + number)
      await expect(catalogue.locator('summary')).toContainText(label + number)
      const links = page.locator('.pc-provenance')
      await expect(links.locator('a[href="#p-P057"]')).toHaveCount(id === 'valkovich' ? 1 : 0)
      await expect(links.locator('a[href="#source-S167"]')).toBeVisible()
      await expect(links.locator(`a[href="#passports?id=${spouse}"]`)).toBeVisible()
      await checkLayout(page)
      await links.locator(`a[href="#documents?id=passport-${id}"]`).click()
      await expect(page.locator('.dc-detail h1')).toContainText(label + number)
    }
  }
})

test('Passport 508 remains unclassified in both languages and links to the register', async ({ page }) => {
  const route = '#passports?id=halavinskaja'
  const register = 'https://eais.archyvai.lt/repo-ext/view/313460547'
  const catalogue = page.locator('.pc-catalogue')
  const group = catalogue.locator('[data-kind="unknown"]')
  for (const [language, name, category, city] of [
    ['be', 'Ганна Галавінская', 'Тып пашпарта не ўстаноўлены', 'Месца не ўдакладненае'],
    ['ru', 'Анна Головинская', 'Тип паспорта не установлен', 'Место не уточнено'],
  ]) {
    const search = await openPassportSearch(page, language)
    await search.fill('№ 508')
    await expect(catalogue.locator('nav a')).toHaveCount(1)
    await expect(group.locator('h2')).toContainText(category)
    await expect(group.locator('h3')).toHaveText(city)
    const entry = group.locator(`a[href="${route}"]`)
    await expect(entry).toContainText(name + ' № 508')
    await expect(entry.locator('time')).toHaveCount(0)
    await expect(entry.locator('.pc-undated')).toContainText('1921-11')
    await entry.click()
    await expect(catalogue.locator('summary')).toContainText(category)
    await expect(page.locator('.pc-record h2')).toHaveText(name)
    await expect(page.locator('.pc-type b')).toHaveText('№ 508')
    await expect(page.locator('.pc-record')).toContainText('1924-01-11')
    await expect(page.locator('.pc-gallery, .pc-geo')).toHaveCount(0)
    const links = page.locator('.pc-provenance')
    await expect(links.locator(`a[href="${register}"]`)).toBeVisible()
    await expect(links.locator('a[href="#passports?id=halavinski"], a[href="#p-P033"]')).toHaveCount(0)
    await checkLayout(page)
    await links.locator('a[href="#documents?id=passport-halavinskaja"]').click()
    const doc = page.locator('.dc-detail')
    await expect(doc.locator('h1')).toHaveText(name + ' № 508')
    await expect(doc.locator(`.dc-sources a[href="${register}"]`)).toBeVisible()
    await expect(doc.locator('.dc-people a[href="#p-P033"]')).toHaveCount(0)
    await doc.locator(`a.dc-target[href="${route}"]`).click()
    await expect(page.locator('.pc-record h2')).toHaveText(name)
  }
})

test('Passport issue map excludes visa and extension locations', async ({ page }) => {
  await page.goto('#passports')
  const catalogue = page.locator('.pc-catalogue')
  await catalogue.locator('[aria-controls="pc-locations"]').click()
  const map = catalogue.locator('#pc-locations')
  const kaunas = map.getByRole('button', { name: 'Коўна' })
  await expect(map.locator('.pm-land')).toHaveAttribute('d', /^M/)
  await kaunas.click()
  await expect(kaunas).toHaveAttribute('aria-pressed', 'true')
  await expect(catalogue.locator('#pc-city')).toHaveValue('Коўна')
  await expect(catalogue.locator('nav a')).toHaveCount(5)
  await expect(catalogue.locator('nav a[href="#passports?id=mamonka-aleksandra"]')).toBeVisible()
  await expect(catalogue.locator('nav a[href="#passports?id=mamonka"]')).toHaveCount(0)
  await expect(catalogue.locator('nav')).not.toContainText('Клара')
  await checkLayout(page)
  await catalogue.locator('#pc-city').selectOption({ label: 'Вільня' })
  await expect(catalogue.locator('nav a')).toContainText('Якубецкі № 52')
  await catalogue.locator('#pc-city').selectOption({ label: 'Мінск' })
  await expect(catalogue.locator('nav time')).toHaveText(['1919-12-15', '1920-01-28'])
  await catalogue.locator('#pc-city').selectOption({ label: 'Рыга' })
  await expect(kaunas).toHaveAttribute('aria-pressed', 'false')
  await expect(catalogue.locator('nav a')).toContainText('474')
  await catalogue.getByRole('searchbox').fill('Лібіна')
  await expect(catalogue.getByRole('status')).toContainText('Нічога')
  await catalogue.locator('[data-reset]').click()
  await expect(catalogue.locator('nav a')).toHaveCount(24)
  await expect(catalogue.getByRole('searchbox')).toBeFocused()
  await catalogue.locator('a[href="#passports?id=duseuski-474"]').click()
  await page.locator('.pc-provenance a[href="#passports?id=duseuski-19"]').click()
  await expect(page.locator('.pc-meta')).toContainText('Падпісаны')
  await expect(page.locator('.pc-geo')).toHaveCount(0)
  await checkLayout(page)
})
