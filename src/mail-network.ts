import { esc, lang } from './archive'
import { mailMap } from './mail-map'
import { places } from '../data/locations.json'
import './mail-1920.css'
import './mail-riga.css'

type Route = { from: string; to: string; uncertainFrom?: boolean }
export const city = (id: string) => esc(places[id as keyof typeof places][lang])
export const route = (row: Route) => city(row.from) + (row.uncertainFrom ? ' (?)' : '') + ' → ' + city(row.to)

// Offsets separate lines on the map. They do not model postal routes.
const bends: Record<string, [number, number]> = {
  warsaw: [-.33,0], kaunas: [.06,0], copenhagen: [0,-.19],
  berlin: [-.08,-.17], prague: [.08,.12], riga: [.05,0],
}

export function drawNetwork(chart: HTMLElement, hub: 'riga' | 'kaunas', cities: string[], row: Route, dashed: boolean) {
  const small = chart.clientWidth < 540
  const [w,h,mx,my] = small ? [420,338,70,53] : [720,460,100,60]
  const ids = [hub,...cities]
  const other = row.from === hub ? row.to : row.from
  const { point, backdrop } = mailMap(ids,w,h,mx,my,19)
  const accent = dashed ? 'ml-order' : 'ml-sent'
  const lines = cities.map(id => {
    const active = id === other
    const [x,y] = point(row.from === hub ? hub : id)
    const [u,v] = point(row.from === hub ? id : hub)
    const [dx,dy] = bends[id] ?? [0,0]
    const cx = (x+u)/2 + w*dx
    const cy = (y+v)/2 + h*dy
    const len = Math.hypot(u-cx,v-cy)
    const d = `M${x},${y} Q${cx},${cy} ${u-(u-cx)*14/len},${v-(v-cy)*14/len}`
    return `<a class="ml-arc ${active ? accent : 'rm-muted'}" href="#mail-${hub}?city=${id}" data-city="${id}" tabindex="-1" aria-label="${city(id)}">
      <path class="ml-hit" d="${d}"/><path class="ml-halo" d="${d}"/>
      <path class="ml-line" d="${d}" ${active ? 'marker-end="url(#rm-arrow)"' : ''}/></a>`
  }).join('')
  const labels = ids.map(id => {
    const [x,y] = point(id)
    const text = city(id) + (id === row.from && row.uncertainFrom ? ' ?' : '')
    const width = text.length*12 + 15
    const dy = id === 'riga' ? -28 : 30
    const dx = id === 'kaunas' && hub === 'kaunas' ? 36 : 0
    const active = id === hub || id === other
    return `<a href="#mail-${hub}${id === hub ? '' : '?city=' + id}" data-city="${id === hub ? '' : id}" tabindex="-1"
      class="ml-city${active ? ' ml-end' : ''}" transform="translate(${x},${y})">
      <circle r="${active ? 9 : 6}"/><rect x="${dx-width/2}" y="${dy-16}" width="${width}" height="32" rx="3"/>
      <text x="${dx}" y="${dy+6}">${text}</text></a>`
  }).join('')
  chart.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${route(row)}">
    <defs><marker id="rm-arrow" class="${accent}" markerWidth="16" markerHeight="16" refX="15" refY="8" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L16 8 L0 16 L4 8Z" fill="currentColor"/></marker></defs>
    ${backdrop}${lines}${labels}</svg>`
}
