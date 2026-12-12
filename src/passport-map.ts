import { geoConicConformal, geoGraticule, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import { esc, type Language } from './archive'
import './passport-map.css'

type Place = {
  label: string
  lat: number
  lon: number
  role: 'issue' | 'visa' | 'destination' | 'record' | 'residence'
  detail: string
  url: string
  reveal?: () => void
}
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

function draw(canvas: HTMLElement, markers: HTMLButtonElement[], places: Place[]) {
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
  const point = (p: Place) => projection([p.lon, p.lat])!
  const bounds = sites.map(point)
  const xs = bounds.map(([x]) => x)
  const ys = bounds.map(([, y]) => y)
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs)
  const y0 = Math.min(...ys),
    y1 = Math.max(...ys)
  // Limit zoom to retain geographic context when there is only one entry.
  const scale = Math.min(
    Math.max(W / 0.72, H / 0.45),
    (W - 68) / (x1 - x0 || 0.001),
    (H - 68) / (y1 - y0 || 0.001),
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
  canvas.querySelector('svg')!.innerHTML = `${layers.join('')}
    <path class="pm-grid" d="${path(graticule) || ''}"/>
    <path class="pm-leaders" d="${leaders.join(' ')}"/>`
}

export function renderPassportMap(root: HTMLElement, lang: Language, places: Place[]): () => void {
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
    !onMap(p)
      ? ''
      : `
    <button class="pm-pin" type="button" data-place="${i}" data-role="${p.role}"
      aria-label="${esc(p.label)} · ${roles[p.role]}">
      <span class="pm-sign"></span><span class="pm-label">${esc(p.label)}</span>
    </button>`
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
  const markers = buttons.filter((button) => button.classList.contains('pm-pin'))
  const observer = new ResizeObserver(() => draw(canvas, markers, places))
  observer.observe(canvas)
  return () => observer.disconnect()
}
