import { geoConicConformal, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import locations from '../data/locations.json'
import { esc, lang, t } from './archive'
import './league-map.css'

type Entry = { id: string; places: string[]; title: string; date: string }
type Town = { be: string; ru: string; point: number[] }
type Box = { x: number; y: number; w: number; h: number }
const towns: Record<string, Town> = {
  ...locations.places,
  lausanne: { be: 'Лазана', ru: 'Лозанна', point: [6.632, 46.52] },
  lugano: { be: 'Лугана', ru: 'Лугано', point: [8.952, 46.004] },
  rome: { be: 'Рым', ru: 'Рим', point: [12.496, 41.903] },
  bern: { be: 'Берн', ru: 'Берн', point: [7.447, 46.948] },
  london: { be: 'Лондан', ru: 'Лондон', point: [-0.128, 51.507] },
  hague: { be: 'Гаага', ru: 'Гаага', point: [4.3, 52.08] },
  warsaw: { be: 'Варшава', ru: 'Варшава', point: [21.012, 52.23] },
}
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi))

// Put the clickable labels near their actual points, leaving room for close pairs
// such as Geneva and Lausanne. Previously placed labels supply candidate edges.
function fit(x: number, y: number, w: number, h: number, width: number, height: number, taken: Box[]) {
  const gap = 5
  const xs = [x - w / 2, gap, width - w - gap]
  const ys = [y - h / 2, gap, height - h - gap]
  for (const b of taken) {
    xs.push(b.x - w - gap, b.x + b.w + gap)
    ys.push(b.y - h - gap, b.y + b.h + gap)
  }
  let best: Box | undefined,
    score = Infinity
  for (const left of xs)
    for (const top of ys) {
      if (left < gap || top < gap || left + w > width - gap || top + h > height - gap) continue
      const distance =
        Math.hypot(x - clamp(x, left, left + w), y - clamp(y, top, top + h)) +
        0.23 * Math.hypot(x - left - w / 2, y - top - h / 2)
      if (
        distance >= score ||
        taken.some(
          (b) =>
            left < b.x + b.w + gap && left + w + gap > b.x && top < b.y + b.h + gap && top + h + gap > b.y,
        )
      )
        continue
      best = { x: left, y: top, w, h }
      score = distance
    }
  return best
}

function draw(plot: HTMLElement, buttons: HTMLButtonElement[]) {
  const width = plot.clientWidth,
    height = plot.clientHeight
  if (width < 100 || height < 100) return
  const coords = buttons.map((b) => towns[b.dataset.city!].point)
  // Use a stable regional extent even for a single result.
  const projection = geoConicConformal()
    .rotate([-15, 0])
    .parallels([45, 60])
    .fitExtent(
      [
        [30, 40],
        [width - 30, height - 40],
      ],
      {
        type: 'MultiPoint',
        coordinates: [[3, 45.5], [26, 57.5], ...coords],
      },
    )
    .clipExtent([
      [0, 0],
      [width, height],
    ])
  const path = geoPath(projection)
  const layers = (['land', 'rivers', 'lakes'] as const).map(
    (key) => `<path class="lnm-${key}" d="${path(geography[key] as GeoPermissibleObjects) || ''}"/>`,
  )
  const points = coords.map(([lon, lat]) => projection([lon, lat])!)
  const taken: Box[] = points.map(([x, y]) => ({ x: x - 6, y: y - 6, w: 12, h: 12 }))
  const labels = buttons.map((button) => [button.offsetWidth, button.offsetHeight])
  const leaders: string[] = []
  buttons.forEach((button, i) => {
    const [x, y] = points[i],
      [w, h] = labels[i]
    const box = fit(x, y, w, h, width, height, taken)
    // Every city is also available in the selector at high text zoom.
    button.style.visibility = box ? 'visible' : 'hidden'
    if (!box) return
    taken.push(box)
    button.style.left = box.x + 'px'
    button.style.top = box.y + 'px'
    leaders.push(`M${x},${y}L${clamp(x, box.x, box.x + w)},${clamp(y, box.y, box.y + h)}`)
  })
  plot.querySelector('svg')!.innerHTML =
    layers.join('') +
    `<path class="lnm-guides" d="${leaders.join(' ')}"/>` +
    points
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" data-point="${esc(buttons[i].dataset.city)}"/>`)
      .join('')
}

export function mountLeagueMap(
  root: HTMLElement,
  entries: Entry[],
  active: string,
  pick: (id: string) => void,
): () => void {
  const grouped = new Map<string, Entry[]>()
  for (const entry of entries) {
    for (const id of new Set(entry.places)) {
      if (!Object.hasOwn(towns, id)) continue
      if (!grouped.has(id)) grouped.set(id, [])
      grouped.get(id)!.push(entry)
    }
  }
  const cities = [...grouped].sort(
    ([a, x], [b, y]) => y.length - x.length || towns[a][lang].localeCompare(towns[b][lang], lang),
  )
  if (!cities.length) {
    root.innerHTML = `<p class="lnm-empty">${t('Для выбраных запісаў гарады не пазначаныя.', 'Для выбранных записей города не указаны.')}</p>`
    return () => {}
  }
  const caption = t('Гарады ў дакументах', 'Города в документах')
  const count = t('Запісаў', 'Записей')
  root.innerHTML = `<div class="lnm">
    <div class="lnm-layout">
      <div class="lnm-plot" role="group" aria-label="${caption}">
        <svg width="100%" height="100%" aria-hidden="true"></svg>
        ${cities.map(([id, rows]) => `<button type="button" data-city="${id}" aria-label="${esc(towns[id][lang])} · ${count} ${rows.length}">${esc(towns[id][lang])} <b>${rows.length}</b></button>`).join('')}
      </div>
      <div class="lnm-panel">
        <select class="lnm-select" aria-label="${t('Выбраць горад', 'Выбрать город')}">
          ${cities.map(([id, rows]) => `<option value="${id}">${esc(towns[id][lang])} · ${rows.length}</option>`).join('')}
        </select>
        <div class="lnm-list" role="group"></div>
      </div>
    </div>
    <p class="lnm-note">${t(
      'Лічба паказвае колькасць запісаў, звязаных з горадам. Месца складання, працы дэлегацыі або адрас у лісце не пацвярджаюць дастаўку.',
      'Цифра показывает число записей, связанных с городом. Место составления, работы делегации или адрес в письме сами по себе не подтверждают доставку.',
    )}
    <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth ↗</a></p>
  </div>`
  const plot = root.querySelector<HTMLElement>('.lnm-plot')!
  const buttons = Array.from(plot.querySelectorAll<HTMLButtonElement>('button[data-city]'))
  const select = root.querySelector<HTMLSelectElement>('.lnm-select')!
  const list = root.querySelector<HTMLElement>('.lnm-list')!
  function highlight() {
    plot
      .querySelectorAll<SVGCircleElement>('[data-point]')
      .forEach((dot) => dot.classList.toggle('lnm-active', dot.dataset.point === select.value))
  }
  function show(id: string) {
    const rows = grouped.get(id)!
    select.value = id
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.city === id)))
    highlight()
    list.setAttribute('aria-label', towns[id][lang] + ' · ' + count + ' ' + rows.length)
    list.innerHTML = rows
      .map(
        (row) =>
          `<button type="button" data-entry="${esc(row.id)}" ${row.id === active ? 'aria-current="true"' : ''}><small>${esc(row.date)}</small>${esc(row.title)}</button>`,
      )
      .join('')
    const current = list.querySelector<HTMLElement>('[aria-current]')
    list.scrollTop = current ? current.offsetTop : 0
  }
  const events = new AbortController()
  const { signal } = events
  for (const b of buttons) b.addEventListener('click', () => show(b.dataset.city!), { signal })
  select.addEventListener('change', () => show(select.value), { signal })
  list.addEventListener(
    'click',
    (e) => {
      const button = (e.target as Element).closest<HTMLButtonElement>('[data-entry]')
      if (button) {
        active = button.dataset.entry!
        pick(active)
      }
    },
    { signal },
  )
  const initial = cities.find(([, rows]) => rows.some((row) => row.id === active)) || cities[0]
  show(initial[0])
  const observer = new ResizeObserver(() => {
    draw(plot, buttons)
    highlight()
  })
  observer.observe(plot)
  buttons.forEach((b) => observer.observe(b))
  return () => {
    observer.disconnect()
    events.abort()
  }
}
