import { geoConicConformal, geoGraticule, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import catalog from '../data/locations.json'
import { eventStory } from './event-stories'
import {
  badge,
  date,
  esc,
  eventById,
  name,
  personById,
  sourceCodes,
  sourceLink,
  type Language,
} from './archive'
import './map.css'

type Place = { be: string; ru: string; point: number[]; today?: string[] }
type Period = (typeof catalog.periods)[number]
type Rect = { x: number; y: number; w: number; h: number }
const places: Record<string, Place> = catalog.places
const allYears: Period = {
  from: catalog.periods[0].from, to: catalog.periods[catalog.periods.length - 1].to,
  city: 'minsk', camera: [22, 51.4, 1460], be: 'Усе гады', ru: 'Все годы',
}
const periods = [allYears, ...catalog.periods]
const periodKey = (p: Period) => p === allYears ? 'all' : String(p.from)
const url = (period: Period, city: string, topic: string) => {
  const params = new URLSearchParams({period: periodKey(period)})
  if (city) params.set('city', city)
  if (topic) params.set('topic', topic)
  return '#map?' + params
}
const present = (p: Period, topic: string) =>
  catalog.episodes.filter((item) => {
    const y = eventById.get(item.event)?.y
    return y !== undefined && y >= p.from && y <= p.to && (!topic || item.topics.includes(topic))
  })

function selection(p: Period, topic: string, requested: string) {
  const entries = present(p, topic)
  const cities = [...new Set(entries.map(r => r.city))]
  // Choose a fallback before sorting the menu, so switching languages keeps the city.
  const city = cities.includes(requested) ? requested : cities.includes(p.city) ? p.city : cities[0] ?? ''
  const route = p.route
  const showRoute = route && route.cities.every(id => entries.some(e => e.city === id && e.event === route.event))
  return { entries, cities, city, route: showRoute ? route : undefined }
}

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

// Keep anchors at city centres. Move only the labels, adding leaders in the crowded Baltic region.
function labelBox(
  x: number,
  y: number,
  w: number,
  h: number,
  W: number,
  H: number,
  occupied: Rect[],
  west: boolean,
) {
  const slots: { box: Rect; score: number }[] = []
  const sign = west ? -1 : 1
  for (const gap of [11, 22, 36, 55, 80]) {
    for (const dy of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) {
      for (const offset of [sign * (gap + w / 2), -sign * (gap + w / 2), 0]) {
        const left = Math.max(3, Math.min(W - w - 3, x + offset - w / 2))
        const box = { x: left, y: y - h / 2 + dy * (h / 2 + 4), w, h }
        if (box.y < 4 || box.y + h > H - 4 || occupied.some((other) => overlaps(other, box))) continue
        const score =
          Math.hypot(Math.max(0, Math.abs(left + w / 2 - x) - w / 2), box.y + h / 2 - y) +
          (offset * sign < 0 ? 8 : offset === 0 ? 6 : 0)
        slots.push({ box, score })
      }
    }
  }
  // On narrow screens the nearby slots can all be taken. Search the remaining
  // gaps along existing label edges before falling back to the city selector.
  if (!slots.length) {
    const xs = new Set([3, W - w - 3, ...occupied.flatMap(r => [r.x - w - 2, r.x + r.w + 2])])
    const ys = new Set([4, H - h - 4, ...occupied.flatMap(r => [r.y - h - 2, r.y + r.h + 2])])
    for (const left of xs) {
      if (left < 3 || left + w > W - 3) continue
      for (const top of ys) {
        const box = { x: left, y: top, w, h }
        if (top < 4 || top + h > H - 4 || occupied.some(r => overlaps(r, box))) continue
        slots.push({ box, score: Math.hypot(left + w / 2 - x, top + h / 2 - y) })
      }
    }
  }
  return slots.sort((a, b) => a.score - b.score)[0]?.box
}

function draw(canvas: HTMLElement, period: Period, topic: string, current: ReturnType<typeof selection>, lang: Language) {
  const { city, cities, route: journey } = current
  const W = canvas.clientWidth,
    H = canvas.clientHeight
  if (!W || !H) return
  const [lon, lat, scale] = period.camera
  const projection = geoConicConformal()
    .parallels([45, 60])
    .rotate([-lon, 0])
    .center([0, lat])
    .translate([W / 2, H / 2])
    .scale(scale * Math.min(W / 960, H / 620))
    .clipExtent([
      [0, 0],
      [W, H],
    ])
  const geo = geoPath(projection)
  const grid = geoGraticule()
    .step([5, 5])
    .extent([
      [-22, 25],
      [74, 78],
    ])()
  const layers = ['land', 'lakes', 'rivers'] as const
  const point = (id: string) => projection(places[id].point as [number, number])!
  const base = layers
    .map((key) => '<path class="bm-' + key + '" d="' + geo(geography[key] as GeoPermissibleObjects) + '"/>')
    .join('')
  const route = journey
    ? '<path class="bm-route" d="M' + journey.cities.map((id) => point(id).join(',')).join(' L') + '"/>'
    : ''
  const points = cities.map((id) => ({ id, xy: point(id) }))
  const occupied = points.map(({ xy: [x, y] }) => ({ x: x - 8, y: y - 8, w: 16, h: 16 }))
  const fontSize = W < 480 ? 12 : W < 710 ? 14 : 16
  const crowded = period === allYears && cities.length > 12 && W < 570
  const ctx = document.createElement('canvas').getContext('2d')
  if (ctx) ctx.font = 'bold ' + fontSize + 'px Georgia, serif'
  const leaders: string[] = [],
    dots: string[] = [],
    labels: string[] = []
  // Place the selected label first, then the most crowded sites. All cities remain in the selector.
  const priority = [
    city,
    'tartu',
    'narva',
    'tallinn',
    'tampere',
    'riga',
    'kaunas',
    'liepaja',
    'brussels',
    'moscow',
  ]
  const rank = (id: string) => (priority.includes(id) ? priority.indexOf(id) : priority.length)
  for (const {
    id,
    xy: [x, y],
  } of points.sort((a, b) => rank(a.id) - rank(b.id))) {
    const active = id === city,
      title = places[id][lang]
    const width = Math.ceil(ctx?.measureText(title).width || fontSize * title.length * 0.74) + 12
    const west =
      ['liepaja', 'tallinn', 'tampere', 'hrodna', 'vilnius', 'berlin', 'brussels'].includes(id) ||
      (id === 'riga' && period.from === 1921)
    const candidate = labelBox(x, y, width, fontSize + 12, W, H, occupied, west)
    const endX = candidate ? Math.max(candidate.x, Math.min(candidate.x + candidate.w, x)) : x
    const endY = candidate ? Math.max(candidate.y, Math.min(candidate.y + candidate.h, y)) : y
    // Avoid long leaders across unrelated capitals on the full, small-screen map.
    // Every pin remains accessible by name, and the selected city always takes priority.
    const box = active || !crowded || Math.hypot(endX - x, endY - y) < 33 ? candidate : undefined
    if (box) {
      occupied.push(box)
      leaders.push('<path class="bm-leader" d="M' + x + ',' + y + ' L' + endX + ',' + endY + '"/>')
      labels.push(`<a href="${esc(url(period, id, topic))}" class="bm-label" ${active ? 'aria-current="location"' : ''}>
        <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="3"/>
        <text x="${box.x + box.w / 2}" y="${box.y + box.h / 2 + fontSize * 0.34}" font-size="${fontSize}" text-anchor="middle">${esc(title)}</text>
      </a>`)
    }
    dots.push(`<a href="${esc(url(period, id, topic))}" aria-label="${esc(title)}" class="bm-pin" ${active ? 'aria-current="location"' : ''}
        ${box ? 'tabindex="-1"' : ''}>
        <title>${esc(title)}</title>
        <circle cx="${x}" cy="${y}" r="12" fill="transparent"/>
        ${active ? `<circle class="bm-halo" cx="${x}" cy="${y}" r="10"/>` : ''}
        <circle class="bm-dot" cx="${x}" cy="${y}" r="${active ? 6 : 4.5}"/>
      </a>`)
  }
  const title = lang === 'be' ? 'Гарады ў архіве' : 'Города в архиве'
  canvas.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="${title}">
    <g aria-hidden="true">${base}<path class="bm-grid" d="${geo(grid)}"/>${route}${leaders.join('')}</g>
    ${dots.reverse().join('')}${labels.join('')}
  </svg>`
}

export function renderMap(root: HTMLElement, lang: Language, params: URLSearchParams) {
  const local = (be: string, ru: string) => (lang === 'be' ? be : ru)
  const requested = params.get('city') || ''
  const filter = params.get('topic') || ''
  const topic = Object.hasOwn(catalog.topics, filter) ? filter : ''
  const period =
    periods.find(p => periodKey(p) === params.get('period')) ??
    (topic ? allYears : catalog.periods.find(p => present(p, '').some(item => item.city === requested))) ??
    catalog.periods[1]
  const current = selection(period, topic, requested)
  const { entries, cities, city, route } = current
  cities.sort((a, b) => places[a][lang].localeCompare(places[b][lang], lang))
  const selected = places[city]
  const today = selected?.today?.[lang === 'be' ? 0 : 1]
  const items = entries.filter(item => item.city === city)
  const cityLabel = local('Выбраць горад', 'Выбрать город')
  const themeLabel = local('Тэма', 'Тема')
  const topics = [
    { id: '', label: local('Усе тэмы', 'Все темы') },
    ...Object.entries(catalog.topics).map(([id, name]) => ({ id, label: name[lang] })),
  ].map(item => {
    const next = selection(period, item.id, city)
    return { ...item, count: next.cities.length, href: esc(url(period, next.city, item.id)) }
  })
  const periodLinks = periods.map(p => {
    const next = selection(p, topic, city)
    const range = p.from + '–' + p.to
    return `<a href="${esc(url(p, next.city, topic))}" ${p === period ? 'aria-current="true"' : ''}>
      <strong>${p === allYears ? p[lang] : range}</strong><span>${p === allYears ? range : esc(p[lang])}</span></a>`
  }).join('')
  const themeLinks = topics.map(item =>
    `<a href="${item.href}" data-topic="${item.id}" ${item.id === topic ? 'aria-current="true"' : ''}>
      ${esc(item.label)} <span>${item.count}</span></a>`
  ).join('')
  const themeOptions = topics.map(item =>
    `<option value="${item.id}" ${item.id === topic ? 'selected' : ''}>${esc(item.label)} · ${item.count}</option>`
  ).join('')
  const eventCount = new Set(entries.map(item => item.event)).size
  const summary = `${local('Гарадоў', 'Городов')} · ${cities.length} &nbsp; ${local('Падзей', 'Событий')} · ${eventCount}`
  const previous = root.contains(document.activeElement) ? document.activeElement : null
  const mapFocus = previous?.closest('.bm-pin, .bm-label')
  // People are attached explicitly to each place, never inferred from a joint mention.
  const rows = items
    .map((item) => {
      const e = eventById.get(item.event)!
      const people = (item.people || [])
        .map((id) => `<a href="#p-${id}">${esc(name(personById.get(id)!, lang))}</a>`)
        .join(' · ')
      return `<li>
      <span class="bm-date">${esc(date(e))}</span>
      <a class="bm-event" href="#event-${e.id}">${esc(item[lang])}</a>
      ${people ? `<div class="bm-people">${people}</div>` : ''}
      <div class="bm-meta">${e.ratings.map(badge).join(' ')} ${sourceCodes(e.s).map(sourceLink).join(' ')}</div>
      ${eventStory(e.id, true)}
    </li>`
    })
    .join('')
  const empty = `<section class="bm-empty">
    <h2>${local('За гэты перыяд па тэме няма падзей', 'За этот период по теме нет событий')}</h2>
    <a href="${esc(url(allYears, selection(allYears, topic, '').city, topic))}">${local('Паказаць тэму за ўсе гады', 'Показать тему за все годы')} →</a>
    <a href="${topics[0].href}">${local('Усе тэмы за гэты перыяд', 'Все темы за этот период')} →</a>
  </section>`
  const filters = `<div class="bm-filters">
    <div class="bm-topics" role="group" aria-label="${themeLabel}">${themeLinks}</div>
    <label class="bm-mobile" for="bm-topic">${themeLabel}
      <select id="bm-topic">${themeOptions}</select>
    </label>
    <div class="bm-status" role="status">${summary}${topic && city ? `<a href="${topics[0].href}">${local('Скінуць тэму', 'Сбросить тему')} ×</a>` : ''}</div>
  </div>`
  root.innerHTML = `<div class="bm-map${period === allYears ? ' bm-all-years' : ''}" data-theme="${topic}">
    <h1>${local('Геаграфія БНР', 'География БНР')}</h1>
    <p class="bm-intro">${local('Дзе збіралася Рада, дзе выдавалі пашпарты і куды пераязджалі дзеячы БНР? Выберы перыяд і тэму. Лічбы побач з тэмамі паказваюць колькасць гарадоў.', 'Где собиралась Рада, где выдавали паспорта и куда переезжали деятели БНР? Выбери период и тему. Числа рядом с темами показывают количество городов.')}</p>
    <div class="bm-periods" role="group" aria-label="${local('Перыяды', 'Периоды')}">${periodLinks}</div>
    ${filters}
    ${entries.some(item => item.event === 'E044') ? `<a class="bm-mail bm-network" href="#mail-1920">
      <time datetime="1920-02-05">1920-02-05</time>
      <span><strong>${local('Дыпламатычная перапіска БНР', 'Дипломатическая переписка БНР')}</strong>
      <small>${local('Варшава, Прага, Берлін, Рыга і Парыж', 'Варшава, Прага, Берлин, Рига и Париж')}</small></span>
      <b>${local('Адкрыць карту', 'Открыть карту')} →</b></a>` : ''}
    ${(!topic || topic === 'missions' || topic === 'international') && entries.some(item => ['E033','E133','E056','E066'].includes(item.event)) ? `<a class="bm-riga bm-network" href="#mail-riga">
      <div class="bm-years">1919–1921</div>
      <span><strong>${local('Перапіска Кастуся Езавітава', 'Переписка Константина Езовитова')}</strong>
      <small>${local('Рыга, Капенгаген, Варшава і Коўна', 'Рига, Копенгаген, Варшава и Ковно')}</small></span>
      <b>${local('Адкрыць карту', 'Открыть карту')} →</b></a>` : ''}
    ${(!topic || topic === 'missions') && entries.some(item => item.event === 'E070') ? `<a class="bm-network bm-kaunas" href="#mail-kaunas">
      <div class="bm-years">1921–1922</div>
      <span><strong>${local('Перапіска Вацлава Ластоўскага з Коўна', 'Переписка Вацлава Ластовского из Ковно')}</strong>
      <small>${local('Берлін, Прага і Рыга', 'Берлин, Прага и Рига')}</small></span>
      <b>${local('Адкрыць карту', 'Открыть карту')} →</b></a>` : ''}
    ${!city ? empty : `<div class="bm-layout">
      <figure>
        <div class="bm-chart"></div>
        <figcaption>
          ${route ? `<a class="bm-journey" href="#event-${route.event}">${esc(route[lang])} · ${route.cities.map((id) => esc(places[id][lang])).join(' → ')}</a>` : ''}
          <span>${local('Выбраныя падзеі ў Еўропе. Кропкі пазначаюць гарады. Межы і тэрытарыяльны кантроль не паказаны.', 'Избранные события в Европе. Точки обозначают города. Границы и территориальный контроль не показаны.')}</span>
          <span>${local('Сучасная геаграфічная аснова', 'Современная географическая основа')} · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></span>
        </figcaption>
      </figure>
      <section class="bm-notes" aria-labelledby="bm-title">
        <label for="bm-city">${cityLabel} · ${cities.length}</label>
        <select id="bm-city">${cities.map((id) => `<option value="${id}" ${id === city ? 'selected' : ''}>${esc(places[id][lang])}</option>`).join('')}</select>
        <h2 id="bm-title" aria-live="polite">${esc(selected[lang])}${today ? ' <small>' + local('цяпер ', 'сейчас ') + esc(today) + '</small>' : ''}</h2>
        <ol>${rows}</ol>
      </section>
    </div>`}
  </div>`
  const picker = root.querySelector<HTMLSelectElement>('#bm-topic')!
  picker.addEventListener('change', () => {
    const next = selection(period, picker.value, city)
    location.hash = url(period, next.city, picker.value)
  })
  const focus = previous?.closest('.bm-periods') ? '.bm-periods [aria-current]'
    : previous?.closest('.bm-topics') ? '.bm-topics [aria-current]'
    : previous?.closest('.bm-empty, .bm-status') ? '.bm-periods [aria-current]'
    : previous?.id === 'bm-topic' ? '#bm-topic'
    : previous?.id === 'bm-city' ? '#bm-city' : ''
  if (focus) root.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true })
  if (!city) return
  const select = root.querySelector<HTMLSelectElement>('#bm-city')!
  select.addEventListener('change', () => {
    location.hash = url(period, select.value, topic)
  })
  const canvas = root.querySelector<HTMLElement>('.bm-chart')!
  let restoreFocus = !!mapFocus
  const observer = new ResizeObserver(() => {
    draw(canvas, period, topic, current, lang)
    if (restoreFocus) {
      canvas.querySelector<SVGAElement>('.bm-label[aria-current]')?.focus({ preventScroll: true })
      restoreFocus = false
    }
  })
  observer.observe(canvas)
  return () => observer.disconnect()
}
