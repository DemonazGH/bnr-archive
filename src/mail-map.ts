import { geoConicConformal, geoPath, geoGraticule, type GeoPermissibleObjects } from 'd3-geo'
import { places } from '../data/locations.json'
import geography from '../data/europe.json'

export type Point = [number, number]

export function mailMap(cities: string[], w: number, h: number, mx: number, my: number, meridian: number) {
  const coordinates = cities.map(id => places[id as keyof typeof places].point)
  const projection = geoConicConformal().rotate([-meridian,0]).parallels([45,60])
    .fitExtent([[mx,my],[w-mx,h-my]], {type:'MultiPoint',coordinates})
    .clipExtent([[0,0],[w,h]])
  const geo = geoPath(projection)
  const point = (id: string) => projection(places[id as keyof typeof places].point as Point)!
  const base = (['land','rivers','lakes'] as const).map(k =>
    `<path class="ml-${k}" d="${geo(geography[k] as GeoPermissibleObjects)}"/>`).join('')
  return { point, backdrop: `<g aria-hidden="true">${base}<path class="ml-grid" d="${geo(geoGraticule().step([5,5])())}"/></g>` }
}
