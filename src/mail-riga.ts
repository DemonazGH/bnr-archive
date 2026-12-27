import { esc, t, lang, name, personById } from './archive'
import { mailMap } from './mail-map'
import { places } from '../data/locations.json'
import { title, records } from '../data/mail-riga.json'
import './mail-1920.css'
import './mail-riga.css'

type Entry = typeof records[number]
const city = (id: string) => esc(places[id as keyof typeof places][lang])
const other = (row: Entry) => row.from === 'riga' ? row.to : row.from
const cities = [...new Set(records.map(other))]
const people = [...new Set(records.map(row => row.person))]
const indirect = (row: Entry) => row.kind === 'indirect'
const label = (pair: string[]) => esc(t(pair[0],pair[1]))
const route = (row: Entry) => city(row.from) + (row.uncertainFrom ? ' (?)' : '') + ' → ' + city(row.to)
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
  const small = chart.clientWidth < 540
  const [w,h,mx,my] = small ? [420,338,70,53] : [720,460,100,60]
  const ids = ['riga',...cities]
  const { point, backdrop } = mailMap(ids,w,h,mx,my,19)
  const accent = indirect(row) ? 'ml-order' : 'ml-sent'
  const lines = cities.map(id => {
    const active = id === other(row)
    const [x,y] = point(row.from === 'riga' ? 'riga' : id)
    const [u,v] = point(row.from === 'riga' ? id : 'riga')
    const cx = (x+u)/2 + w*(id === 'warsaw' ? -.33 : id === 'kaunas' ? .06 : 0)
    const cy = (y+v)/2 - (id === 'copenhagen' ? h*.19 : 0)
    const len = Math.hypot(u-cx,v-cy)
    const d = `M${x},${y} Q${cx},${cy} ${u-(u-cx)*14/len},${v-(v-cy)*14/len}`
    return `<a class="ml-arc ${active ? accent : 'rm-muted'}" href="#mail-riga?city=${id}" data-city="${id}" tabindex="-1" aria-label="${city(id)}">
      <path class="ml-hit" d="${d}"/><path class="ml-halo" d="${d}"/>
      <path class="ml-line" d="${d}" ${active ? 'marker-end="url(#rm-arrow)"' : ''}/></a>`
  }).join('')
  const labels = ids.map(id => {
    const [x,y] = point(id)
    const text = city(id) + (id === 'riga' && row.uncertainFrom ? ' ?' : '')
    const width = text.length*12 + 15
    const dy = id === 'riga' ? -28 : 30
    const active = id === 'riga' || id === other(row)
    return `<a href="#mail-riga${id === 'riga' ? '' : '?city=' + id}" data-city="${id === 'riga' ? '' : id}" tabindex="-1"
      class="ml-city${active ? ' ml-end' : ''}" transform="translate(${x},${y})">
      <circle r="${active ? 9 : 6}"/><rect x="${-width/2}" y="${dy-16}" width="${width}" height="32" rx="3"/>
      <text y="${dy+6}">${text}</text></a>`
  }).join('')
  chart.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${route(row)}">
    <defs><marker id="rm-arrow" class="${accent}" markerWidth="16" markerHeight="16" refX="15" refY="8" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L16 8 L0 16 L4 8Z" fill="currentColor"/></marker></defs>
    ${backdrop}${lines}${labels}</svg>`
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
