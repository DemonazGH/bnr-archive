import { esc, t, name, personById } from './archive'
import { city, drawNetwork, route } from './mail-network'
import { title, records } from '../data/mail-riga.json'

type Entry = typeof records[number]
const other = (row: Entry) => row.from === 'riga' ? row.to : row.from
const cities = [...new Set(records.map(other))]
const people = [...new Set(records.map(row => row.person))]
const indirect = (row: Entry) => row.kind === 'indirect'
const label = (pair: string[]) => esc(t(pair[0],pair[1]))
const person = (id: string) => id === 'denmark' ? t('МЗС Даніі','МИД Дании') : esc(name(personById.get(id)!))
const bio = (id: string) => id === 'denmark' ? person(id) : `<a href="#p-${id}">${person(id)}</a>`

function delivery() {
  const steps = [
    ['10',t('Ліст напісаны','Письмо написано')],
    ['14',t('Здадзены ў Коўне','Сдано в Ковно')],
    ['18',t('Прыняты ў Рызе','Принято в Риге')],
    ['19',t('Уручаны апоўдні','Вручено в полдень')],
  ]
  return `<ol class="rm-post">${steps.map(([day,what]) =>
    `<li><time datetime="1921-07-${day}">${day}.07</time>${what}</li>`).join('')}</ol>`
}

function detail(row: Entry) {
  const types: Record<string,string> = {
    indirect:t('Згадка ў адказе','Упоминание в ответе'),
    letter:t('Ліст','Письмо'), telegram:t('Тэлеграма','Телеграмма'), report:t('Рапарт','Рапорт'),
    copy:t('Беларуская копія','Белорусская копия'),
    description:t('Апісанне ліста','Описание письма'),
    cover:t('Апісанне суправаджальнага ліста','Описание сопроводительного письма'),
  }
  const names = [bio('P016'),bio(row.person)]
  if (row.to === 'riga') names.reverse()
  const ref = `https://knihi-online.com/assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-${row.book}.pdf#page=${row.page}`
  const related = row.context === 'lurie' ? t('Лур’е і беларускі лён','Лурье и белорусский лён') : t('Дзве Рады, два ўрады','Две Рады, два правительства')
  return `<div class="ml-kicker"><time>${row.date}</time> · ${types[row.kind]}</div>
    <h2>${route(row)}</h2>
    <div class="ml-names">${names.join(' → ')}</div>
    <h3>${label(row.title)}</h3>
    <p>${label(row.text)}</p>
    ${row.doc === 2864 ? delivery() : ''}
    <div class="ml-sources">
      <a target="_blank" rel="noopener noreferrer" href="${ref}">${indirect(row) ? t('Адказ','Ответ') : 'Архівы БНР'} · № ${row.doc} ↗</a>
      <small>Кн. ${row.book} · PDF ${row.page} (${row.book === 1 ? 222 : 216} МБ)<br>LCVA 582/${esc(row.shelf)}</small>
      ${row.context ? `<a href="#${row.context}">${related} →</a>` : ''}
    </div>
    ${row.pair ? `<button type="button" class="ml-compare" data-date="${row.pair}">${indirect(row) ? t('Да адказу','К ответу') : t('Да першага ліста','К первому письму')} · ${row.pair} →</button>` : ''}`
}

function draw(chart: HTMLElement, row: Entry) {
  drawNetwork(chart, 'riga', cities, row, indirect(row))
}

export function renderRigaMail(view: HTMLElement, params: URLSearchParams) {
  const short = matchMedia('(max-width: 540px)')
  const choice = (ids: string[], display: (id:string) => string) =>
    ids.map(id => `<option value="${id}">${display(id)}</option>`).join('')
  view.innerHTML = `<article class="ml rm">
    <a class="back" href="#map?period=1919&city=riga&topic=missions">← ${t('Геаграфія БНР','География БНР')}</a>
    <div class="eyebrow"><span class="rule"></span>1919–1921 · ${t('Рыжская місія','Рижская миссия')}</div>
    <h1>${label(title)}</h1>
    <p class="lede">${t('Што прасілі прыслаць з Варшавы, як адказала Данія і чаму ліст з Коўна чакалі дзевяць дзён? Выберы горад на карце або перагартай перапіску па датах.', 'Что просили прислать из Варшавы, как ответила Дания и почему письмо из Ковно ждали девять дней? Выбери город на карте или пролистай переписку по датам.')}</p>
    <div class="ml-layout">
      <section class="ml-sheet">
        <div class="rm-filters">
          <label>${t('Горад','Город')}<select id="rm-city"><option value="">${t('Усе гарады','Все города')}</option>${choice(cities,city)}</select></label>
          <label>${t('З кім ліставаўся Езавітаў','С кем переписывался Езовитов')}<select id="rm-person"><option value="">${t('Усе','Все')}</option>${choice(people,person)}</select></label>
        </div>
        <div class="ml-chart"></div>
        <div class="ml-key"><span>${t('Тэкст, копія ці апісанне','Текст, копия или описание')}</span>
          <span>${t('Згадка ў адказе','Упоминание в ответе')}</span></div>
        <div class="rm-pages">
          <button type="button" data-step="-1" aria-label="${t('Папярэдняя дата','Предыдущая дата')}">←</button>
          <select id="rm-date" aria-label="${t('Дата і кірунак','Дата и направление')}"></select>
          <button type="button" data-step="1" aria-label="${t('Наступная дата','Следующая дата')}">→</button>
        </div>
      </section>
      <section id="ml-detail" aria-live="polite" aria-atomic="true"></section>
    </div>
    <div class="ml-context">
      <p>${t('Гэта выбраная перапіска. Стрэлка злучае гарады аўтара і адрасата. Яна не паказвае шлях пошты і сама па сабе не сведчыць пра ўручэнне. Знак пытання пазначае меркаваны горад.', 'Это избранная переписка. Стрелка соединяет города автора и адресата. Она не показывает путь почты и сама по себе не подтверждает вручение. Знак вопроса отмечает предполагаемый город.')}</p>
      <a href="#mail-riga?date=1921-07-10">${t('Ліст з Коўна за дзевяць дзён','Письмо из Ковно за девять дней')} →</a>
      <a href="#mail-kaunas?city=riga">${t('Што пісаў Езавітаў Ластоўскаму ўвосень 1921 года','Что писал Езовитов Ластовскому осенью 1921 года')} →</a>
      <a href="#mail-1920?leg=prague-riga">${t('Даручэнне з Варшавы паведаміць у Рыгу','Поручение из Варшавы сообщить в Ригу')} · 1920-02-05 →</a>
      <small>С. Шупа, «Архівы Беларускай Народнай Рэспублікі», т. 1, кн. 1–2, 1998 · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth ↗</a></small>
    </div>
  </article>`
  const root = view.querySelector<HTMLElement>('.rm')!
  const chart = root.querySelector<HTMLElement>('.ml-chart')!
  const panel = root.querySelector<HTMLElement>('#ml-detail')!
  const town = root.querySelector<HTMLSelectElement>('#rm-city')!
  const partner = root.querySelector<HTMLSelectElement>('#rm-person')!
  const date = root.querySelector<HTMLSelectElement>('#rm-date')!
  town.value = params.get('city') ?? ''
  partner.value = params.get('person') ?? ''
  let active = records.find(r => r.date === params.get('date')) ?? records[0]

  function show(update = true) {
    const matches = (r: Entry) => !town.value || other(r) === town.value
    const subset = records.filter(matches)
    for (const opt of partner.options)
      opt.disabled = !!opt.value && !subset.some(r => r.person === opt.value)
    if (!subset.some(r => r.person === partner.value)) partner.value = ''
    const shown = subset.filter(r => !partner.value || r.person === partner.value)
    if (!shown.includes(active)) active = shown[0]
    const index = shown.indexOf(active)
    date.innerHTML = shown.map((r,i) =>
      `<option value="${r.date}">${i+1}/${shown.length} · ${r.date}${short.matches ? '' : ' · ' + route(r)}</option>`).join('')
    date.value = active.date
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-step]'))
      button.disabled = !shown[index + Number(button.dataset.step)]
    panel.classList.toggle('ml-order',indirect(active))
    panel.innerHTML = detail(active)
    draw(chart,active)
    if (update) {
      const query = new URLSearchParams({date:active.date})
      if (town.value) query.set('city',town.value)
      if (partner.value) query.set('person',partner.value)
      history.replaceState(history.state,'','#mail-riga?' + query)
    }
  }
  town.onchange = () => { partner.value = ''; show() }
  partner.onchange = () => show()
  date.onchange = () => { active = records.find(r => r.date === date.value)!; show() }
  root.addEventListener('click', e => {
    const target = (e.target as Element).closest<HTMLElement>('[data-city],[data-date],[data-step]')
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (target.dataset.city !== undefined) {
      town.value = target.dataset.city
      partner.value = ''
    } else {
      const next = target.dataset.date ?? date.options[date.selectedIndex + Number(target.dataset.step)].value
      active = records.find(r => r.date === next)!
    }
    show()
    if (target.dataset.date) panel.querySelector<HTMLButtonElement>('.ml-compare')?.focus({preventScroll:true})
  })
  show(false)
  const observer = new ResizeObserver(() => draw(chart,active))
  observer.observe(chart)
  const resizeDates = () => show(false)
  short.addEventListener('change',resizeDates)
  return () => {
    observer.disconnect()
    short.removeEventListener('change',resizeDates)
  }
}
