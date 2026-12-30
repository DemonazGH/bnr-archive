import { eventStory } from './event-stories'
import { printPortrait, rigaLink } from './na-chuzhyne'
import { visitingLink } from './cards-index'
import { identityDocuments, ticketsTitle } from './rada-tickets'
import {
  t,
  base,
  lang,
  name,
  field,
  people,
  events,
  byYear,
  labels,
  topics,
  sourceCodes,
  sourceLink,
  empty,
  navTitle,
  row,
  type Entry,
  type Person,
  related,
  normalize,
  esc,
  excerpt,
  registry,
  prose,
  itemLink,
  reply,
  date,
  badge,
  inline,
  legacy,
  eventById,
  eventTitle,
} from './archive'
import atlas from '../data/atlas.json'
import relationships from '../data/relationships.json'
import league from '../data/league.json'
import diplomacy from '../data/documents.json'
import papers from '../data/essays.json'
import passport from '../data/passport.json'
import hymans from '../data/hymans.json'
import { passportIndex, passportRoute, passportTitle } from './passport-index'

const count = (n: number, total: number) => t('Паказана ', 'Показано ') + n + t(' з ', ' из ') + total
const wideSearch = (s: string, q: string) =>
  normalize(q)
    .split(/\s+/)
    .every((w) => normalize(s).includes(w))
function options(choices: string[][], value: string) {
  return choices
    .map(([k, label]) => `<option value="${esc(k)}" ${k === value ? 'selected' : ''}>${esc(label)}</option>`)
    .join('')
}
function filter(key: string, title: string, pairs: string[][], params: URLSearchParams) {
  return `<label>${title}<select name="${key}">${options([['', t('Усе', 'Все')], ...pairs], params.get(key) || '')}</select></label>`
}
const sbox = (title: string, p: URLSearchParams) =>
  `<label class="sbox">${t('Пошук', 'Поиск')}<input type="search" name="q" placeholder="${title}" value="${esc(p.get('q'))}"></label>`
function collection(
  root: HTMLElement,
  route: string,
  head: string,
  controls: string,
  render: (p: URLSearchParams) => [string, string],
) {
  root.innerHTML =
    head +
    `<form class="filters">${controls}<button class="clear" type="reset">${t('Скінуць', 'Сбросить')}</button></form>
 <p class="hint" role="status" id="listCount"></p><div id="listBody"></div>`
  const form = root.querySelector('form')!
  function refresh() {
    const params = new URLSearchParams()
    new FormData(form).forEach((value, k) => {
      if (value) params.set(k, String(value))
    })
    const [html, status] = render(params)
    root.querySelector('#listCount')!.textContent = status
    root.querySelector('#listBody')!.innerHTML = html || empty()
    history.replaceState(null, '', '#' + route + (params.size ? '?' + params : ''))
    document
      .querySelector('#proposal')
      ?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(location.hash.slice(1)))
    root.querySelectorAll<HTMLAnchorElement>('.yearGrid a').forEach((a) => {
      if (a.dataset.year === params.get('year')) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    })
  }
  form.oninput = refresh
  form.onsubmit = (e) => {
    e.preventDefault()
    refresh()
  }
  form.onreset = (e) => {
    e.preventDefault()
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select').forEach((el) => {
      el.value = ''
    })
    refresh()
  }
  refresh()
}
function overview() {
  const first = byYear[0],
    last = byYear[byYear.length - 1]
  const series = Array.from({ length: last - first + 1 }, (_, i) => ({
    year: first + i,
    count: events.filter((e) => e.y === first + i).length,
  }))
  const max = Math.max(...series.map((s) => s.count))
  const bars = series
    .map(({ count }) => `<i style="height:${count ? Math.max(3, Math.round((count / max) * 100)) : 0}%"></i>`)
    .join('')
  const grid = series
    .map(({ year, count }) =>
      count
        ? `<a data-year="${year}" href="#timeline?year=${year}"><span>${year}</span><b>${count}</b></a>`
        : `<span aria-hidden="true">${year}<small>—</small></span>`,
    )
    .join('')
  return `<details class="yearOverview"><summary>
    <span>${t('Усе гады', 'Все годы')} · ${events.length} ${t('запісы', 'записи')}</span>
    <span class="density" aria-hidden="true">${first}<span>${bars}</span>${last}</span></summary>
    <p class="hint">${t('Кожны слупок — адзін год. Лічбы паказваюць колькасць запісаў у архіве. Выберы год, каб адкрыць усе яго падзеі.', 'Каждый столбец — один год. Числа показывают количество записей в архиве. Выбери год, чтобы открыть все его события.')}</p>
    <div class="yearGrid">${grid}</div></details>`
}
export function timeline(root: HTMLElement, p: URLSearchParams) {
  const head =
    navTitle(t('Храналогія', 'Хронология'), '1917 — 1970') +
    `<div class="actions"><a class="textlink" href="#atlas?view=leadership">${t('Параўнаць Раду і ўрады', 'Сравнить Раду и правительства')} →</a><a href="#map" class="textlink">${t('Адкрыць карту', 'Открыть карту')} ↗</a></div>`
  collection(
    root,
    'timeline',
    head + overview(),
    sbox(t('Падзея, імя або горад', 'Событие, имя или город'), p) +
      filter(
        'year',
        t('Год', 'Год'),
        byYear.map((y) => [String(y), String(y)]),
        p,
      ) +
      filter(
        'topic',
        t('Тэма', 'Тема'),
        Object.entries(topics).map(([k, v]) => [k, t(...v)]),
        p,
      ) +
      filter(
        'rating',
        t('Ацэнка ў запісе', 'Оценка в записи'),
        Object.entries(labels).map(([, v]) => [v[2], t(v[0], v[1])]),
        p,
      ),
    (params) => {
      const year = params.get('year'),
        topic = params.get('topic'),
        rating = params.get('rating')
      const filtered = events.filter(
        (e) =>
          (!year || String(e.y) === year) &&
          (!topic || topic === e.c) &&
          (!rating || e.ratings.some((r) => labels[r][2] === rating)) &&
          wideSearch([e.id, e.d, e.dB, e.e, e.eB, e.y, e.s].join(' '), params.get('q') || ''),
      )
      return [
        byYear
          .map((y) => {
            const same = filtered.filter((e) => e.y === y)
            return same.length
              ? `<section class="year"><h2>${y}</h2><div>${same.map((e) => row(e)).join('')}</div></section>`
              : ''
          })
          .join(''),
        count(filtered.length, events.length),
      ]
    },
  )
}
const orgNames: Record<string, [string, string]> = {
  lead: ['Рада і ўрады', 'Рада и правительства'],
  exec: ['Выканаўцы даручэнняў', 'Исполнители поручений'],
  ally: ['Саюзнікі', 'Союзники'],
  other: ['Іншыя сувязі', 'Другие связи'],
}
function roles(p: Person) {
  const result: string[] = []
  if (/член (органа БНР|правительства|Рады БНР)/i.test(p.роли_в_БНР)) result.push('lead')
  if (/исполнит/.test(p.роли_в_БНР)) result.push('exec')
  if (/союзник/.test(p.роли_в_БНР)) result.push('ally')
  return result.length ? result : ['other']
}
// Filters describe what a record contains. A place of death cannot establish exile.
function fate(p: Person, filter: string) {
  if (filter === 'rep') return !!p.репрессии_и_следственные_дела
  if (filter === 'emi') return /эмиграц/i.test(JSON.stringify(p))
  if (filter === 'after') return !!p.судьба_после_1945
  return true
}
const country: Record<string, string> = {
  Литва: 'Літва',
  Польша: 'Польшча',
  Германия: 'Германія',
  Латвия: 'Латвія',
  Чехословакия: 'Чэхаславакія',
  Франция: 'Францыя',
  США: 'ЗША',
  Россия: 'Расія',
  Эстония: 'Эстонія',
  Финляндия: 'Фінляндыя',
  Украина: 'Украіна',
  Швейцария: 'Швейцарыя',
  Канада: 'Канада',
  Турция: 'Турцыя',
  Болгария: 'Балгарыя',
  Югославия: 'Югаславія',
  Великобритания: 'Вялікабрытанія',
  Бельгия: 'Бельгія',
  Австралия: 'Аўстралія',
  Дания: 'Данія',
  Австрия: 'Аўстрыя',
  Венгрия: 'Венгрыя',
  Италия: 'Італія',
  СССР: 'СССР',
}
const countryName = (x: string) => t(country[x] || x, x)
const years = (p: Person) => (p.год_рождения || '?') + '–' + (p.год_смерти || '?')
function activity(p: Person) {
  const raw = p.годы_активности
  if (!raw) return ''
  const span = /^(\d{4})(?:-(\d{4}))?$/.exec(raw)
  const [from, to] = span ? [Number(span[1]), Number(span[2] || span[1])] : [0, 0]
  const mark =
    from >= 1900 && to <= 1980 && from <= to
      ? '<i aria-hidden="true" style="--from:' +
        ((from - 1900) / 81) * 100 +
        '%;--span:' +
        ((to - from + 1) / 81) * 100 +
        '%"></i><small aria-hidden="true">1900<span>1980</span></small>'
      : ''
  return (
    '<span class="activity">' +
    t('Актыўнасць', 'Активность') +
    ' · ' +
    esc(field(p, 'годы_активности').replace(/(\d)-(\d)/, '$1–$2')) +
    mark +
    '</span>'
  )
}
const countries = [...new Set(people.flatMap((p) => p.страны_деятельности.split('|').filter(Boolean)))].sort()
export function renderPeople(root: HTMLElement, p: URLSearchParams) {
  const all = people.map((person) => ({ person, blob: JSON.stringify(person) }))
  collection(
    root,
    'persons',
    navTitle(t('Асобы', 'Люди'), t('Біяграфічны паказальнік', 'Биографический указатель')) + rigaLink() + visitingLink() +
      `<a class="textlink" href="#rada-tickets">${ticketsTitle()} →</a>`,
    sbox(t('Прозвішча, пасада, горад', 'Фамилия, должность, город'), p) +
      filter(
        'role',
        t('Роля', 'Роль'),
        Object.entries(orgNames).map(([k, v]) => [k, t(...v)]),
        p,
      ) +
      filter(
        'country',
        t('Краіна', 'Страна'),
        countries.map((c) => [c, countryName(c)]),
        p,
      ) +
      filter(
        'fate',
        t('У картцы', 'В карточке'),
        [
          ['rep', t('Рэпрэсіі і следчыя справы', 'Репрессии и следственные дела')],
          ['emi', t('Згадка пра эміграцыю', 'Упоминание эмиграции')],
          ['after', t('Звесткі пасля 1945', 'Сведения после 1945')],
        ],
        p,
      ),
    (params) => {
      const c = params.get('country'),
        r = params.get('role'),
        f = params.get('fate')
      const found = all.filter(
        ({ person: a, blob }) =>
          (!c || a.страны_деятельности.split('|').includes(c)) &&
          (!r || roles(a).includes(r)) &&
          (!f || fate(a, f)) &&
          wideSearch(blob, params.get('q') || ''),
      )
      return [
        found.length
          ? `<div class="people">${found
              .map(
                ({
                  person: a,
                }) => `<a class="profile" href="#p-${a.id}"><span class="code">${a.id} · ${esc(years(a))}</span>
    <h2>${esc(name(a))}</h2><span class="mute">${esc(name(a, lang === 'be' ? 'ru' : 'be'))}</span>
    <p>${esc((field(a, 'органы_и_должности') || field(a, 'роли_в_БНР')).split('|')[0])}</p>
    ${activity(a)}<span>${badge(a.достоверность)}</span></a>`,
              )
              .join('')}</div>`
          : '',
        count(found.length, people.length),
      ]
    },
  )
}
const titleFields: [string, string, string][] = [
  ['место_рождения', 'Месца нараджэння', 'Место рождения'],
  ['место_смерти', 'Месца смерці', 'Место смерти'],
  ['причина_смерти', 'Прычына смерці', 'Причина смерти'],
  ['место_захоронения', 'Месца пахавання', 'Место захоронения'],
  ['роли_в_БНР', 'Роля ў БНР', 'Роль в БНР'],
  ['органы_и_должности', 'Пасады', 'Должности'],
  ['годы_активности', 'Гады актыўнасці', 'Годы активности'],
  ['страны_деятельности', 'Краіны', 'Страны'],
  ['военная_роль', 'Вайсковая роля', 'Военная роль'],
  ['репрессии_и_следственные_дела', 'Рэпрэсіі', 'Репрессии'],
  ['судьба_после_1945', 'Пасля 1945', 'После 1945'],
  ['варианты_написания', 'Варыянты імя', 'Варианты имени'],
  ['псевдонимы', 'Псеўданімы', 'Псевдонимы'],
]
function documentLinks(field: 'people' | 'events', id: string) {
  const rows = diplomacy.records.filter((row) => row[field].some((key) => key === id))
  if (!rows.length) return ''
  const links = rows.map(
    (r) =>
      `<li><a href="${r.id === 'bulletin-1919' ? '#bulletin-1919' + (field === 'people' ? '?person=' + id : '') : '#documents?id=' + esc(r.id)}"><b>${esc(t(r.date[0], r.date[1]))}</b> ${esc(t(r.title[0], r.title[1]))}</a></li>`,
  )
  const heading = rows.every((r) => r.format === 'press' || r.id === 'bulletin-1919')
    ? t('Прэса', 'Пресса')
    : rows.some(r => r.id === 'bulletin-1919') ? t('Дакументы і прэса', 'Документы и пресса') : t('Дыпламатыя і ліставанне', 'Дипломатия и переписка')
  return `<h2>${heading}</h2><ul class="related">${links.join('')}</ul>`
}
function passportLinks(ref: string) {
  return passportIndex
    .filter((p) => p.links.includes(ref))
    .map(
      (p) =>
        `<a class="textlink" href="#${passportRoute(p)}">${t('Пашпарт БНР', 'Паспорт БНР')} · ${esc(passportTitle(p))} →</a>`,
    )
    .join(' ')
}
const profileLinks: Record<string, Record<string, string>> = {
  P075: {
    'Лявон Заяц': 'P012',
    'Антону Луцкевічу': 'P004', 'Антону Луцкевичу': 'P004',
    'Антону Барыку': 'P026', 'Антону Борику': 'P026',
    'Леанід Баркоў': 'P024', 'Леонид Барков': 'P024',
  },
  P074: {
    'Клаўдзія Дуж-Душэўскага': 'P017', 'Клавдия Дуж-Душевского': 'P017',
    'Вацлаву Ластоўскаму': 'P006', 'Вацлаву Ластовскому': 'P006',
  },
  P073: {
    'Кузьме Цярэшчанку': 'P054', 'Кузьме Терещенко': 'P054',
    'Язэпу Лёсіку': 'P003', 'Язэпу Лёсику': 'P003',
    'Антон Луцкевіч': 'P004', 'Антон Луцкевич': 'P004',
    'Яўгену Ладнову': 'P031', 'Евгению Ладнову': 'P031',
    'Вацлаў Ластоўскі': 'P006', 'Вацлав Ластовский': 'P006',
    'Кастусю Езавітаву': 'P016', 'Кастусю Езовитову': 'P016',
  },
  P072: {
    'Язэпу Мамоньку': 'P055', 'Иосифу Мамонько': 'P055',
    'Васіля Захаркі': 'P010', 'Василия Захарко': 'P010',
    'Пётрам Крачэўскім': 'P007', 'Петром Кречевским': 'P007',
    'Тамаш Грыб': 'P013', 'Тамаш Гриб': 'P013',
  },
  P069: { 'Л. Гендэліёвіча': 'P070', 'Л. Генделиовича': 'P070' },
  P070: { 'Ісак Лур’е': 'P069', 'Исак Лурье': 'P069' },
  P071: {
    'Язэп Лёсік': 'P003', 'Язэп Лёсик': 'P003',
    'Аркадзь Смоліч': 'P009', 'Аркадий Смолич': 'P009',
    'Антону Луцкевічу': 'P004', 'Антону Луцкевичу': 'P004',
    'Вацлаў Ластоўскі': 'P006', 'Вацлав Ластовский': 'P006',
    'Кастуся Езавітава': 'P016', 'Константина Езовитова': 'P016',
    'Язэпа Мамонькі': 'P055', 'Язэпа Мамоньки': 'P055',
    'Палута Бадунова': 'P014', 'Полута Бодунова': 'P014',
    'Янка Чарапук': 'P030', 'Янка Черепук': 'P030',
  },
}

const pragueCity: Record<string, string> = { P004: 'warsaw', P024: 'berlin', P016: 'riga', P031: 'paris', P032: 'prague' }

export function profile(p: Person) {
  const bio = lang === 'be' && p.bioB ? p.bioB : p.bio,
    card = lang === 'be' && p.cardB ? p.cardB : p.card
  const places = field(p, 'города_проживания_по_годам').split('|').filter(Boolean)
  const terms = titleFields
    .map(([key, be, ru]) => {
      const val = field(p, key)
      return val
        ? `<dt>${t(be, ru)}</dt><dd>${val
            .split('|')
            .map((v) => esc(key === 'страны_деятельности' ? countryName(v) : v))
            .join('<br>')}</dd>`
        : ''
    })
    .join('')
  const group = related(p.id)
  const correspondence = league.records.filter((row) => row.people.some((id) => id === p.id))
  const details = bio
    ? prose(bio.b, profileLinks[p.id])
    : card
      ? card
          .slice(1)
          .map((x, i) =>
            x
              ? `<p><b>${t(['Сувязь з БНР', 'Функцыі', 'Даты', 'Ацэнка і крыніцы'][i], ['Связь с БНР', 'Функции', 'Даты', 'Оценка и источники'][i])}</b> · ${inline(x)}</p>`
              : '',
          )
          .join('')
      : ''
  const panel = atlas.periods
    .filter((s) => s.people.includes(p.id))
    .map((s) => `<a class="textlink" href="#atlas?era=${s.id}&person=${p.id}">${s.year} →</a>`)
    .join(' ')
  return `<a class="back" href="#persons">← ${t('Усе асобы', 'Все люди')}</a>
 ${navTitle(name(p), p.id + ' · ' + years(p))}
 <p class="lede">${esc(name(p, lang === 'be' ? 'ru' : 'be'))} · ${badge(p.достоверность)}</p>
 ${panel ? `<div class="actions"><b>${t('Сувязі', 'Связи')}</b> ${panel}</div>` : ''}
 ${printPortrait(p)}
 ${['P012', 'P004'].includes(p.id) ? `<a class="textlink" href="#p-P075">${t('Афроім Паўлоўскі і ліст № 814 з Берліна', 'Афроим Павловский и письмо № 814 из Берлина')} →</a><br>` : ''}
 ${p.id === 'P075' ? `<a class="textlink" href="#map?period=1919&city=berlin&topic=missions">${t('Берлінская місія на карце', 'Берлинская миссия на карте')} →</a><br>
 <a class="textlink" href="#league?id=mediation">${t('Карта БНР у справе Лігі Нацый', 'Карта БНР в деле Лиги Наций')} · PDF 45 →</a>` : ''}
 ${p.id === 'P017' ? `<a class="textlink" href="#finland-1919">${t('Фінляндыя і прызнанне ўрада БНР', 'Финляндия и признание правительства БНР')} →</a><br><a class="textlink" href="#p-P074">${t('Ад’ютант у Фінляндыі · Густаў Корд', 'Адъютант в Финляндии · Густав Корд')} →</a><br>` : ''}
 ${p.id === 'P074' ? `<div id="kord"></div><a class="textlink" href="#baltic-1919?step=helsinki">${t('Балтыйская місія · Хельсінкі', 'Балтийская миссия · Хельсинки')} →</a>` : ''}
 ${p.id === 'P031' ? `<a class="textlink" href="#ladnov-1920">${t('Выступ у Жэневе', 'Выступление в Женеве')} · 1920-12-14 →</a><br>` : ''}
 ${pragueCity[p.id] ? `<a class="textlink" href="#prague-1919?city=${pragueCity[p.id]}">${t('Перапіска з Прагай', 'Переписка с Прагой')} · 1920 →</a><br>` : ''}
 ${['P006', 'P076', 'P008'].includes(p.id) ? `<a class="textlink" href="#geneva-1921">${t('Беларускае прэс-бюро ў Жэневе', 'Белорусское пресс-бюро в Женеве')} · 1921 →</a><br>` : ''}
 ${['P055', 'P024'].includes(p.id) ? `<a class="textlink" href="#luzino-1920${p.id === 'P024' ? '?doc=appeal' : ''}">${t('Зніклыя сто тысяч марак', 'Пропавшие сто тысяч марок')} · 1920 →</a><br>` : ''}
 ${['P032', 'P008'].includes(p.id) ? `<a class="textlink" href="#odesa-1919${p.id === 'P008' ? '?stop=warsaw' : ''}">${t('Консульства БНР у Адэсе', 'Консульство БНР в Одессе')} · 1918–1919 →</a>` : ''}
 ${p.id === 'P004' || p.id === 'P017' ? `<a class="textlink" href="#vilnia-1920?node=${p.id === 'P004' ? 'luckevic' : 'duseuski'}">${t('Вільня · дзевяць подпісаў', 'Вильня · девять подписей')} · 1920-04-30 →</a>` : ''}
 ${diplomacy.records.some(d => ['supreme-1919', 'cabinet-1919', 'bulletin-1919'].includes(d.id) && d.people.some(id => p.id === id)) ? `<a class="textlink" href="#rada-1919?day=${['P002','P040','P054','P073','P003','P007','P010','P014','P072','P055'].includes(p.id) ? '14' : '28'}">${t('Дзве Рады, два ўрады', 'Две Рады, два правительства')} · 1919 →</a>` : ''}
 ${p.id === 'P004' ? `<a class="textlink" href="#belvedere-1919">${t('Два дні ў Бельведэры', 'Два дня в Бельведере')} · 1919-11-20 →</a>` : ''}
 ${p.id === 'P008' ? `<a class="textlink" href="#galewski">${t('«Беларусь» і друкарня Галеўскага', '«Беларусь» и типография Галевского')} · 1919 →</a>` : ''}
 ${['P006','P010'].includes(p.id) ? `<a class="textlink" href="#telegram-1919">${t('Тэлеграма ў Берлін', 'Телеграмма в Берлин')} · 1919-12-14 →</a>` : ''}
 ${p.id === 'P069' ? `<figure class="nc-portrait">
   <a href="${base}photos/lurie/portrait.webp"><img width="600" height="868" src="${base}photos/lurie/portrait.webp" alt="${esc(name(p))}"></a>
   <figcaption>${t('Фота з асабістай анкеты. Фатограф і дата здымкі невядомыя.', 'Фото из личной анкеты. Фотограф и дата съёмки неизвестны.')}
     <div class="nc-credit"><a href="https://eais.archyvai.lt/repo-ext/view/313420306">LCVA 582/1/62 · ${t('арк.', 'л.')} 6 · 00007 ↗</a><br>EAIS · Viešoji sritis</div></figcaption></figure>` : ''}
 ${['P006','P007','P008','P016'].includes(p.id) ? `<a class="textlink" href="#mail-kaunas${p.id === 'P006' ? '' : '?person=' + p.id}">${t('Перапіска Вацлава Ластоўскага з Коўна','Переписка Вацлава Ластовского из Ковно')} · 1921–1922 →</a>` : ''}
 ${['P016','P004','P006','P041','P069'].includes(p.id) ? `<a class="textlink" href="#mail-riga${p.id === 'P016' ? '' : '?person=' + p.id}">${t('Перапіска Кастуся Езавітава', 'Переписка Константина Езовитова')} · 1919–1921 →</a>` : ''}
 ${['P069', 'P070', 'P006', 'P016'].includes(p.id) ? `<a class="textlink" href="#lurie">${t('Ісак Лур’е і беларускі лён', 'Исак Лурье и белорусский лён')} · 1920–1921 →</a>` : ''}
 ${['P017','P061','P016','P060','P062'].includes(p.id) ? `<a class="textlink" href="#baltic-1919${p.id === 'P061' ? '?step=tampere' : ''}">${t('Балтыйская місія Дуж-Душэўскага', 'Балтийская миссия Дуж-Душевского')} · 1919–1920 →</a><br>` : ''}
 ${rigaLink(p.id)}
 ${identityDocuments(p.id) || visitingLink(p.id)}
 ${passportLinks(p.id)}
 ${p.id === 'P010' ? `<a class="textlink" href="#zacharka-1928">${t('Ліст у Лугана', 'Письмо в Лугано')} · 1928 →</a>` : ''}
 ${p.id === 'P010' ? `<a class="textlink" href="#zacharka-1932">${t('Мемарандум у Лігу Нацый', 'Меморандум в Лигу Наций')} · 1932 →</a>` : ''}
 ${p.id === 'P052' ? `<a class="textlink" href="#prometheus-1936">${t('Выступ на кангрэсе «Праметэя»', 'Выступление на конгрессе «Прометея»')} · 1936 →</a>` : ''}
 ${p.id === 'P017' ? `<a class="textlink" href="#centre-lithuania?part=kaunas">${t('Беларускі цэнтр у Літве', 'Белорусский центр в Литве')} · 1933–1940 →</a>` : ''}
 ${correspondence.length ? `<a class="textlink" href="#league?person=${p.id}">${t('Ліга Нацый · згадкі ў дакументах', 'Лига Наций · упоминания в документах')} (${correspondence.length}) →</a>` : ''}
 ${places.length ? `<ol class="route">${places.map((s) => '<li>' + esc(s) + '</li>').join('')}</ol>` : ''}
 <div class="columns"><div class="prose">${details ? `<h2>${bio ? t('Біяграфія', 'Биография') : t('Кароткая картка', 'Краткая карточка')}</h2>${details}` : ''}
 ${documentLinks('people', p.id)}
 ${group.length ? `<h2>${t('Згадкі ў храналогіі', 'Упоминания в хронологии')}</h2><ul class="related">${group.map(itemLink).join('')}</ul>` : ''}
 ${reply(name(p) + ' · ' + p.id)}</div>
 <aside><dl class="facts">${terms}<dt>${t('Крыніцы', 'Источники')}</dt><dd>${p.ключевые_источники.split('|').map(sourceLink).join(' ')}</dd></dl></aside></div>`
}
const evidenceLabels: Record<string, [string, string]> = {
  published_text: ['Апублікаваны тэкст', 'Опубликованный текст'],
  published_excerpt: ['Апублікаваны ўрывак', 'Опубликованный фрагмент'],
  study: ['Даследаванне', 'Исследование'],
  chronology: ['Паслядоўнасць падзей', 'Последовательность событий'],
}
function citation(ref: { id: string; page?: number; end_page?: number; points?: string }) {
  const page = ref.page ? ', с. ' + ref.page + (ref.end_page ? '–' + ref.end_page : '') : ''
  const points = ref.points ? ', п. ' + esc(ref.points) : ''
  return `<span>${sourceLink(ref.id)}${page}${points}</span>`
}
function relatedEvents(id: string) {
  // One assertion with two reading directions. An incoming link never reverses the claim.
  return relationships
    .filter((r) => r.subject === id || r.object === id)
    .map((r) => {
      const forward = r.subject === id
      const target = eventById.get(forward ? r.object : r.subject)!
      const label = (forward ? r.label : r.reverse)[lang]
      const note =
        r.evidence === 'published_excerpt' && !r.original_checked
          ? t(' · без зверкі з арыгіналам', ' · без сверки с оригиналом')
          : ''
      return `<p data-relationship="${r.id}"><a href="#event-${target.id}">${esc(label)} · ${esc(date(target))}</a>
    <span class="meta"><span>${t(...evidenceLabels[r.evidence])}${note}</span>${r.sources.map(citation).join(' ')}</span></p>`
    })
    .join('')
}
export function eventPage(e: Entry) {
  const aid = atlas.periods
    .flatMap<{ id: string; event: string | null }>((s) => s.episodes)
    .find((ep) => ep.event === e.id)
  const nearby = relatedEvents(e.id)
  const documents = league.records
    .filter((record) => record.event === e.id)
    .map(
      (record) =>
        `<li><a href="#league?id=${esc(record.id)}"><b>${esc(t(record.date[0], record.date[1]))}</b> ${esc(t(record.title[0], record.title[1]))}</a></li>`,
    )
  const idx = Object.keys(legacy.current).find((k) => legacy.current[k] === e.id)
  const other = idx && legacy['695d21d'][idx]
  return `<a class="back" href="#timeline?year=${e.y}">← ${t('Храналогія', 'Хронология')} · ${e.y}</a>
 ${navTitle(date(e), e.id + ' · ' + t(...topics[e.c]))}
 <div class="document">${row(e, true)}
 ${passportLinks(e.id)}
 ${e.id === 'E041' ? `<a class="textlink" href="#rada-1919">${t('Параўнаць два ўрады', 'Сравнить два правительства')} →</a>` : ''}
 ${eventStory(e.id)}
 ${e.id === 'E044' ? `<br><a class="textlink" href="#mail-1920">${t('Карта перапіскі 5 лютага', 'Карта переписки 5 февраля')} →</a>` : ''}
 ${aid ? `<a class="textlink" href="#atlas?episode=${aid.id}">${t('Ролі ўдзельнікаў', 'Роли участников')} ↗</a>` : ''}
 ${nearby ? `<h2>${t('Сувязі падзей', 'Связанные события')}</h2>${nearby}` : ''}
 ${e.id === 'E010' ? `<a class="textlink" href="#charters">${t('Паглядзець грамату', 'Посмотреть грамоту')} →</a>` : ''}
 ${e.id === 'E069' ? `<a class="textlink" href="#hymans">${t('Перамовы 1921', 'Переговоры 1921')} →</a>` : ''}
 ${documentLinks('events', e.id)}
 ${documents.length ? `<h2>${t('Ліга Нацый · дакументы', 'Лига Наций · документы')}</h2><ul class="related">${documents.join('')}</ul>` : ''}
 ${reply(date(e) + ' · ' + eventTitle(e) + ' · ' + e.id + ' · ' + e.s)}
 ${other && other !== e.id ? `<details><summary>${t('Спасылка са старой версіі?', 'Ссылка из старой версии?')}</summary><p>${t('8 снежня 2026 года адрас', '8 декабря 2026 года адрес')} #e-${idx} ${t('вёў да іншага запісу', 'вёл к другой записи')}.</p><ul class="related">${itemLink(eventById.get(other)!)}</ul></details>` : ''}</div>`
}
const srcUsage = (id: string) => events.filter((e) => sourceCodes(e.s).includes(id))
export function sourcesPage(root: HTMLElement, p: URLSearchParams) {
  const all = Object.entries(registry)
  collection(
    root,
    'sources',
    navTitle(t('Крыніцы', 'Источники'), t('Бібліяграфія і архівы', 'Библиография и архивы')) +
      `<div class="actions">
        <a class="textlink" href="#documents">${t('Дыпламатыя і ліставанне', 'Дипломатия и переписка')} →</a>
        <a class="textlink" href="#wanted">${t('Шукаем дакументы', 'Ищем документы')} →</a>
      </div>`,
    sbox(t('Код, аўтар, выданне', 'Код, автор, издание'), p),
    (params) => {
      const result = all.filter(([k, v]) => wideSearch(k + ' ' + v.t + ' ' + v.l, params.get('q') || ''))
      return [
        result
          .map(
            ([k, v]) =>
              `<a class="source" href="#source-${k}"><strong>${k}</strong><span>${esc(excerpt(v.t.replace(/https?:\/\/\S+/g, ''), 184) || v.t)}<small>${esc(v.l)}</small></span><i>↗</i></a>`,
          )
          .join(''),
        count(result.length, all.length),
      ]
    },
  )
}
export function sourcePage(id: string) {
  const source = registry[id],
    matches = srcUsage(id)
  const linked = people.filter((p) => sourceCodes(JSON.stringify(p)).includes(id))
  const other = [
    ['passport', passport, t('Пашпарт БНР', 'Паспорт БНР')],
    ['hymans', hymans, t('Перамовы 1921', 'Переговоры 1921')],
    ['r-1', papers, t('Гісторыя', 'История')],
  ].filter(([, obj]) => sourceCodes(JSON.stringify(obj)).includes(id))
  return `<a class="back" href="#sources">← ${t('Усе крыніцы', 'Все источники')}</a>
 ${navTitle(id, source.l || t('Крыніца', 'Источник'))}
 <div class="document"><p class="lede">${inline(source.t)}</p>${passportLinks(id)}${reply(id + ' · ' + source.t)}
 ${matches.length ? `<h2>${t('Падзеі', 'События')}</h2><ul class="related">${matches.map(itemLink).join('')}</ul>` : ''}
 ${linked.length ? `<h2>${t('Асобы', 'Люди')}</h2><div class="actions">${linked.map((p) => `<a class="pl" href="#p-${p.id}">${esc(name(p))}</a>`).join('')}</div>` : ''}
 ${other.length ? `<h2>${t('Матэрыялы', 'Материалы')}</h2><div class="actions">${other.map(([route, , title]) => `<a class="pl" href="#${route}">${title}</a>`).join('')}</div>` : ''}</div>`
}
