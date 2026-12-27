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
const url = (period: Period, city: string) =>
  '#map?period=' + period.from + '&amp;city=' + encodeURIComponent(city)
const present = (p: Period) =>
  catalog.episodes.filter((item) => {
    const y = eventById.get(item.event)?.y
    return y !== undefined && y >= p.from && y <= p.to
  })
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

function draw(canvas: HTMLElement, period: Period, cities: string[], city: string, lang: Language) {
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
  const route = period.route
    ? '<path class="bm-route" d="M' + period.route.cities.map((id) => point(id).join(',')).join(' L') + '"/>'
    : ''
  const points = cities.map((id) => ({ id, xy: point(id) }))
  const occupied = points.map(({ xy: [x, y] }) => ({ x: x - 8, y: y - 8, w: 16, h: 16 }))
  const fontSize = W < 480 ? 12 : W < 710 ? 14 : 16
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
    const box = labelBox(x, y, width, fontSize + 12, W, H, occupied, west)
    if (box) {
      occupied.push(box)
      const endX = Math.max(box.x, Math.min(box.x + box.w, x))
      const endY = Math.max(box.y, Math.min(box.y + box.h, y))
      leaders.push('<path class="bm-leader" d="M' + x + ',' + y + ' L' + endX + ',' + endY + '"/>')
      labels.push(`<a href="${url(period, id)}" class="bm-label" ${active ? 'aria-current="location"' : ''}>
        <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="3"/>
        <text x="${box.x + box.w / 2}" y="${box.y + box.h / 2 + fontSize * 0.34}" font-size="${fontSize}" text-anchor="middle">${esc(title)}</text>
      </a>`)
    }
    dots.push(`<a href="${url(period, id)}" aria-label="${esc(title)}" class="bm-pin" ${active ? 'aria-current="location"' : ''}
        ${box ? 'tabindex="-1"' : ''}>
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
  const period =
    catalog.periods.find((p) => String(p.from) === params.get('period')) ??
    catalog.periods.find((p) => present(p).some((item) => item.city === requested)) ??
    catalog.periods[1]
  const entries = present(period)
  const cities = [...new Set(entries.map((r) => r.city))].sort((a, b) =>
    places[a][lang].localeCompare(places[b][lang], lang),
  )
  const city = cities.includes(requested) ? requested : period.city
  const selected = places[city]
  const today = selected.today?.[lang === 'be' ? 0 : 1]
  const items = entries.filter((item) => item.city === city)
  const route = period.route
  const cityLabel = local('Выбраць горад', 'Выбрать город')
  const periods = catalog.periods
    .map((p) => {
      const next = present(p).some((item) => item.city === city) ? city : p.city
      return `<a href="${url(p, next)}" ${p === period ? 'aria-current="true"' : ''}>
      <strong>${p.from}–${p.to}</strong><span>${esc(p[lang])}</span></a>`
    })
    .join('')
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
  root.innerHTML = `<div class="bm-map">
    <h1>${local('Геаграфія БНР', 'География БНР')}</h1>
    <p class="bm-intro">${local('Дзе збіралася Рада, дзе выдавалі пашпарты і куды пераязджалі дзеячы БНР? Выберы перыяд і горад.', 'Где собиралась Рада, где выдавали паспорта и куда переезжали деятели БНР? Выбери период и город.')}</p>
    <div class="bm-periods" role="group" aria-label="${local('Перыяды', 'Периоды')}">${periods}</div>
    <div class="bm-layout">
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
    </div>
  </div>`
  const select = root.querySelector<HTMLSelectElement>('#bm-city')!
  select.addEventListener('change', () => {
    location.hash = 'map?period=' + period.from + '&city=' + select.value
  })
  const canvas = root.querySelector<HTMLElement>('.bm-chart')!
  const observer = new ResizeObserver(() => draw(canvas, period, cities, city, lang))
  observer.observe(canvas)
  return () => observer.disconnect()
}
