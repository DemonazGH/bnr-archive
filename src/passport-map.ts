import { geoConicConformal, geoGraticule, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import { esc, t, type Language } from './archive'
import './passport-map.css'

type Place = {
  label: string
  lat: number
  lon: number
  role: 'issue' | 'visa' | 'destination' | 'record' | 'residence'
  detail: string
  url: string
  stop?: {
    date: string
    evidence: string[]
    trace: boolean
    refs: { label: string[]; url: string }[]
    // Pages of this archive. They stay apart from refs, which always lead to an outside original.
    links?: { label: string[]; href: string }[]
  }
  reveal?: () => void
}
type Point = Pick<Place, 'lon' | 'lat' | 'stop'>
type Journey = { route: string; index: number }
type Box = { x: number; y: number; w: number; h: number }

// Keep the anchor fixed, even when two entries refer to the same city.
function fitLabel(x: number, y: number, w: number, h: number, W: number, H: number, taken: Box[]) {
  let best: Box | undefined
  let distance = Infinity
  for (const dy of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
    const top = y - h / 2 + dy * (h + 4)
    if (top < 5 || top + h > H - 5) continue
    for (const dx of [18, -w - 18, -w / 2, 42, -w - 42, 74, -w - 74]) {
      const left = Math.max(5, Math.min(x + dx, W - w - 5))
      const score = Math.hypot(left + w / 2 - x, top + h / 2 - y) + 1.6 * Math.abs(top + h / 2 - y)
      if (score >= distance) continue
      if (
        taken.some(
          (b) => left < b.x + b.w + 3 && left + w + 3 > b.x && top < b.y + b.h + 3 && top + h + 3 > b.y,
        )
      )
        continue
      distance = score
      best = { x: left, y: top, w, h }
    }
  }
  return best
}

function draw(canvas: HTMLElement, markers: HTMLButtonElement[], places: Point[]) {
  const W = canvas.clientWidth
  const H = canvas.clientHeight
  if (W < 70 || H < 70 || !markers.length) return
  const sites = markers.map((marker) => places[Number(marker.dataset.place)])
  const lons = sites.map((p) => p.lon)
  const projection = geoConicConformal()
    .parallels([45, 60])
    .rotate([-(Math.max(...lons) + Math.min(...lons)) / 2, 0])
    .scale(1)
    .translate([0, 0])
  const point = (p: Point) => projection([p.lon, p.lat])!
  const bounds = sites.map(point)
  const xs = bounds.map(([x]) => x)
  const ys = bounds.map(([, y]) => y)
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs)
  const y0 = Math.min(...ys),
    y1 = Math.max(...ys)
  // Limit zoom to retain geographic context when there is only one entry.
  const scale = Math.min(
    places.some((p) => p.stop) ? W / 0.25 : Math.max(W / 0.72, H / 0.45),
    (W - 68) / (x1 - x0 || 0.001),
    // A dense route keeps a label row free above and below its outermost places.
    (H - (places.some((p) => p.stop) ? 120 : 68)) / (y1 - y0 || 0.001),
  )
  projection
    .scale(scale)
    .translate([(W - (x1 + x0) * scale) / 2, (H - (y1 + y0) * scale) / 2])
    .clipExtent([
      [0, 0],
      [W, H],
    ])
  const path = geoPath(projection)
  const graticule = geoGraticule()
    .step([5, 5])
    .extent([
      [-28, 25],
      [74, 78],
    ])()
  const layers = (['land', 'rivers', 'lakes'] as const).map(
    (key) => `<path class="pm-${key}" d="${path(geography[key] as GeoPermissibleObjects) || ''}"/>`,
  )
  const points = sites.map(point)
  const taken = points.map(([x, y]) => ({ x: x - 13, y: y - 13, w: 26, h: 26 }))
  const leaders: string[] = []
  markers.forEach((marker, index) => {
    const [x, y] = points[index]
    marker.style.left = x + 'px'
    marker.style.top = y + 'px'
    const label = marker.querySelector<HTMLElement>('.pm-label')!
    label.hidden = false
    label.style.maxWidth = ''
    let box = fitLabel(x, y, label.offsetWidth, label.offsetHeight, W, H, taken)
    if (!box && label.offsetWidth > 96) {
      label.style.maxWidth = '96px'
      box = fitLabel(x, y, label.offsetWidth, label.offsetHeight, W, H, taken)
    }
    if (!box) {
      // The control below the map always includes the full name and role.
      label.hidden = true
      return
    }
    taken.push(box)
    label.style.left = box.x - x + 13 + 'px'
    label.style.top = box.y - y + 13 + 'px'
    const endX = Math.max(box.x, Math.min(box.x + box.w, x))
    const endY = Math.max(box.y, Math.min(box.y + box.h, y))
    leaders.push(`M${x},${y}L${endX},${endY}`)
  })
  // Repeated visits share a pin, but the path follows the evidence in date order.
  const trail = places.flatMap((p, i) => p.stop?.trace ? [{ xy: point(p), i }] : [])
  const legs = trail.slice(1).map(({ xy: [x, y], i }, j) => {
    const [a, b] = trail[j].xy
    // Offset return journeys to the opposite side of the outward leg.
    const length = Math.hypot(x - a, y - b)
    const bend = Math.min(42, Math.max(12, length * 0.3)) / (length || 1)
    // A long arc can otherwise suggest a visit to an unrelated town under its midpoint.
    const mx = (a + x) / 2, my = (b + y) / 2
    const dx = (y - b) * bend, dy = (a - x) * bend
    const blocked = length > 80 && points.some(([px, py]) =>
      Math.hypot(px - mx - dx / 2, py - my - dy / 2) < 22)
    const cx = mx + (blocked ? -2 : 1) * dx
    const cy = my + (blocked ? -2 : 1) * dy
    return `<path class="pm-leg" data-leg="${i}" d="M${a},${b}Q${cx},${cy} ${x},${y}"/>`
  })
  canvas.querySelector('svg')!.innerHTML = `${layers.join('')}
    <path class="pm-grid" d="${path(graticule) || ''}"/>
    ${legs.join('')}
    <path class="pm-leaders" d="${leaders.join(' ')}"/>`
}

function observeMap(canvas: HTMLElement, points: Point[], afterDraw?: () => void) {
  const markers = Array.from(canvas.querySelectorAll<HTMLButtonElement>('.pm-pin'))
  const observer = new ResizeObserver(() => {
    draw(canvas, markers, points)
    afterDraw?.()
  })
  observer.observe(canvas)
  return () => observer.disconnect()
}

function pin(i: number, role: Place['role'], label: string, title: string) {
  return `<button class="pm-pin" type="button" data-place="${i}" data-role="${role}"
    aria-label="${esc(title)}">
    <span class="pm-sign"></span><span class="pm-label">${esc(label)}</span>
  </button>`
}

// The catalogue map only filters by issue place. Visas and destinations belong to the record map.
export function mountIssueMap(
  canvas: HTMLElement,
  cities: (Point & { label: string })[],
  choose: (label: string) => void,
) {
  canvas.innerHTML = '<svg aria-hidden="true" width="100%" height="100%"></svg>' +
    cities.map((city, i) => pin(i, 'issue', city.label, city.label)).join('')
  const markers = Array.from(canvas.querySelectorAll<HTMLButtonElement>('.pm-pin'))
  markers.forEach((marker, i) => {
    marker.onclick = () => choose(cities[i].label)
  })
  return {
    select(label: string) {
      markers.forEach((marker, i) => marker.setAttribute('aria-pressed', String(cities[i].label === label)))
    },
    destroy: observeMap(canvas, cities),
  }
}

export function renderPassportMap(root: HTMLElement, lang: Language, places: Place[], journey?: Journey): () => void {
  if (journey) return renderJourney(root, places, journey)
  const t = (be: string, ru: string) => (lang === 'be' ? be : ru)
  const roles = {
    issue: t('Месца выдачы', 'Место выдачи'),
    visa: t('Віза', 'Виза'),
    destination: t('Пункт прызначэння', 'Пункт назначения'),
    record: t('Згадка ў дакуменце', 'Упоминание в документе'),
    residence: t('Месца жыхарства', 'Место жительства'),
  }
  const outside = t('Па-за картай', 'Вне карты')
  const onMap = (p: Place) => p.lon >= -28 && p.lon <= 74 && p.lat >= 25 && p.lat <= 78
  const hasMap = places.some(onMap)
  const warning = places.some((p) => p.role === 'visa' || p.role === 'destination')
    ? t(
        'Віза ці пазначаны пункт прызначэння не пацвярджаюць саму паездку.',
        'Виза или указанный пункт назначения не подтверждают саму поездку.',
      )
    : ''
  const marker = (p: Place, i: number) =>
    onMap(p) ? pin(i, p.role, p.label, p.label + ' · ' + roles[p.role]) : ''
  const item = (p: Place, i: number) => `
    <button type="button" class="pm-item" data-place="${i}" data-role="${p.role}">
      <span class="pm-sign"></span><span>${esc(p.label)}
      <small>${roles[p.role]}${onMap(p) ? '' : ' · ' + outside}</small></span>
    </button>`
  if (!places.length) {
    root.replaceChildren()
    return () => {}
  }
  root.innerHTML = `<div class="pm-widget">
    <div class="pm-layout">
      ${
        hasMap
          ? `<div class="pm-map" role="group" aria-label="${t('Карта Еўропы', 'Карта Европы')}">
        <svg aria-hidden="true" width="100%" height="100%"></svg>${places.map(marker).join('')}
      </div>`
          : ''
      }
      <div class="pm-panel">
        <div class="pm-info" role="status" aria-atomic="true"></div>
        <div class="pm-list" role="group" aria-label="${t('Месцы ў дакуменце', 'Места в документе')}">${places.map(item).join('')}</div>
      </div>
    </div>
    <div class="pm-note">${warning}
      ${hasMap ? `${t('Сучасная геаграфічная аснова', 'Современная географическая основа')} · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>` : ''}
    </div>
  </div>`

  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.pm-widget [data-place]'))
  const info = root.querySelector<HTMLElement>('.pm-info')!
  function select(index: number) {
    const place = places[index]
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.place) === index))
    }
    const source = /^(https?:\/\/|#)/i.test(place.url)
      ? `<a href="${esc(place.url)}" target="_blank" rel="noopener noreferrer">${t('Крыніца', 'Источник')} ↗</a>`
      : ''
    info.innerHTML = `<strong>${esc(place.label)}</strong>
      <span>${roles[place.role]}${onMap(place) ? '' : ' · ' + outside}</span>
      <p>${esc(place.detail)}</p>${source}`
    if (place.reveal) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'textlink'
      button.textContent = t('Да запісу ў дакуменце ↑', 'К записи в документе ↑')
      button.onclick = place.reveal
      info.append(button)
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => select(Number(button.dataset.place)))
  }
  select(
    Math.max(
      0,
      places.findIndex((p) => p.role === 'issue'),
    ),
  )
  const canvas = root.querySelector<HTMLElement>('.pm-map')
  if (!canvas) return () => {}
  return observeMap(canvas, places)
}

function renderJourney(root: HTMLElement, places: Place[], journey: Journey) {
  const local = (v: string[]) => esc(t(v[0], v[1]))
  const same = (a: Point, b: Point) => a.lat === b.lat && a.lon === b.lon
  const days = places.map((p) => p.stop!)
  const pins = places.map((p, i) => {
    if (places.findIndex((other) => same(other, p)) !== i) return ''
    const dates = places.flatMap((other, j) => same(other, p) ? [days[j].date] : [])
    // A pin with no confirmed visit is drawn hollow, so a visa alone never looks like a stop on the path.
    const off = p.role !== 'issue' && places.every((other, j) => !same(other, p) || !days[j].trace)
    return pin(i, p.role, p.label, [p.label, ...dates].join(' · ')).replace('<button', `<button data-trace="${!off}"`)
  })
  const issue = places.find((p) => p.role === 'issue')
  const untraced = places.some((p, i) => p.role !== 'issue' && !days[i].trace)
  const offPath = t('Па-за лініяй: прысутнасць не пацверджаная', 'Вне линии: присутствие не подтверждено')
  const roles = [
    ['issue', t('Выдача', 'Выдача')],
    ['visa', t('Візы і дазволы', 'Визы и разрешения')],
    ['destination', t('Пункт у візе', 'Пункт в визе')],
    ['record', t('Іншыя сведчанні', 'Другие свидетельства')],
  ].filter(([role]) => role !== 'destination' || places.some((p) => p.role === role))
  root.innerHTML = `<div class="pm-widget pm-journey">
    <p class="pj-intro">${t(
      'Пункцір злучае месцы ў парадку паездак. Дакладны шлях паміж імі невядомы.',
      'Пунктир соединяет места в порядке поездок. Точный путь между ними неизвестен.',
    )}${issue ? ' ' + t(`Месца выдачы (${esc(issue.label)}) пазначана асобна.`, `Место выдачи (${esc(issue.label)}) отмечено отдельно.`) : ''}${
      untraced
        ? ' ' + t(
            'Візы і дазволы без пацверджанага праезду не злучаныя лініяй і маюць пустую метку.',
            'Визы и разрешения без подтверждённого проезда не соединены линией и имеют пустую метку.',
          )
        : ''
    }</p>
    <div class="pj-grid">
      <div class="pj-main">
        <div class="pm-map" role="group" aria-label="${t('Карта паездак', 'Карта поездок')}">
          <svg aria-hidden="true" width="100%" height="100%"></svg>${pins.join('')}
        </div>
        <div class="pj-bar">
          <button type="button" data-back aria-label="${t('Папярэдняя дата', 'Предыдущая дата')}">←</button>
          <span class="pj-count"></span>
          <button type="button" data-forward aria-label="${t('Наступная дата', 'Следующая дата')}">→</button>
        </div>
        <div class="pm-info" role="status" aria-atomic="true"></div>
      </div>
      <ol class="pj-stops" aria-label="${t('Даты і месцы', 'Даты и места')}">${places.map((p, i) =>
        `<li><button type="button" data-step="${i}" data-trace="${days[i].trace}"><time>${days[i].date}</time>
        <span>${esc(p.label)}</span><small>${local(days[i].evidence)}</small></button></li>`,
      ).join('')}</ol>
    </div>
    <div class="pm-note pj-legend">${roles
      .map(([role, label]) => `<span data-role="${role}"><i class="pm-sign"></i>${label}</span>`)
      .join('')}${untraced ? `<span data-trace="false"><i class="pm-sign"></i>${t('Па-за лініяй', 'Вне линии')}</span>` : ''}
      <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></div>
  </div>`
  const canvas = root.querySelector<HTMLElement>('.pm-map')!
  const info = root.querySelector<HTMLElement>('.pm-info')!
  const back = root.querySelector<HTMLButtonElement>('[data-back]')!
  const forward = root.querySelector<HTMLButtonElement>('[data-forward]')!
  const steps = root.querySelectorAll<HTMLButtonElement>('[data-step]')
  const markers = root.querySelectorAll<HTMLButtonElement>('.pm-pin')
  let current = 0
  function highlight() {
    canvas.querySelectorAll<SVGPathElement>('[data-leg]').forEach((leg) =>
      leg.classList.toggle('pj-active', Number(leg.dataset.leg) === current))
  }
  function select(index: number, update = true) {
    current = days[index] ? index : 0
    const p = places[current]
    const day = days[current]
    markers.forEach((b) => b.setAttribute('aria-pressed', String(same(places[Number(b.dataset.place)], p))))
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)))
    back.disabled = current === 0
    forward.disabled = current === places.length - 1
    root.querySelector('.pj-count')!.textContent = `${current + 1} / ${places.length}  ·  ${day.date}`
    highlight()
    info.innerHTML = `<strong>${esc(p.label)} · ${local(day.evidence)}</strong>
      ${!day.trace && p.role !== 'issue' ? `<span class="pj-off">${offPath}</span>` : ''}
      <p>${esc(p.detail)}</p>
      ${day.refs.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${local(r.label)} ↗</a>`).join('')}
      ${day.links?.length ? `<div class="pj-links">${day.links.map((l) => `<a href="${esc(l.href)}">${local(l.label)} →</a>`).join('')}</div>` : ''}`
    if (p.reveal) {
      const open = document.createElement('button')
      open.type = 'button'
      open.className = 'textlink'
      open.textContent = t('Адкрыць запіс у пашпарце ↑', 'Открыть запись в паспорте ↑')
      open.onclick = p.reveal
      info.append(open)
    }
    const hash = journey.route + '&stop=' + (current + 1)
    root.closest('.pc')?.querySelector('.pc-journey-link')?.setAttribute('href', hash)
    if (update) {
      history.replaceState(null, '', hash)
      document.querySelector('#proposal')?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(hash.slice(1)))
    }
  }
  back.onclick = () => select(current - 1)
  forward.onclick = () => select(current + 1)
  steps.forEach((b, i) => {
    b.onclick = () => {
      select(i)
      if (canvas.getBoundingClientRect().top < 0 && b.getBoundingClientRect().top >= info.getBoundingClientRect().bottom)
        canvas.scrollIntoView({ block: 'start' })
    }
  })
  markers.forEach((b) => {
    const first = Number(b.dataset.place)
    b.onclick = () => {
      const again = same(places[current], places[first])
      const next = again ? places.findIndex((p, i) => i > current && same(p, places[first])) : -1
      select(next < 0 ? first : next)
    }
  })
  select(journey.index, false)
  return observeMap(canvas, places, highlight)
}
