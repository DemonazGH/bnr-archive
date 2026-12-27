import { geoConicConformal, geoPath, geoGraticule, type GeoPermissibleObjects } from 'd3-geo'
import { esc, t, lang, name, personById } from './archive'
import { places } from '../data/locations.json'
import geography from '../data/europe.json'
import mail from '../data/mail-1920.json'
import './mail-1920.css'

const { legs } = mail
type Leg = typeof legs[number]
type Point = [number, number]
const label = (pair: string[]) => esc(t(pair[0], pair[1]))
const city = (id: string) => esc(places[id as keyof typeof places][lang])
const key = (leg: Leg) => leg.from + '-' + leg.to
const route = (leg: Leg) => city(leg.from) + ' → ' + city(leg.to)
const order = (leg: Leg) => leg.kind === 'order'
const cities = [...new Set(legs.flatMap(l => [l.from, l.to]))]
const book = 'https://knihi-online.com/assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.pdf#page='
const back = (id: string) => '#map?period=1919&city=' + id + '&topic=missions'

function person(id: string) {
  if (id === 'vershinin')
    return `<a href="#prague-1919?city=prague">${t('Мікалай Вяршынін','Николай Вершинин')}</a>`
  if (id === 'representative') return t('Прадстаўнік у Берліне','Представитель в Берлине')
  return `<a href="#p-${id}">${esc(name(personById.get(id)!))}</a>`
}

function detail(leg: Leg) {
  const alternate = legs.find(l => l.to === leg.to && l.from !== leg.from)
  const type = order(leg) ? t('Даручэнне з ліста № 63','Поручение из письма № 63')
    : leg.kind === 'letter' ? t('Ліст','Письмо') : t('Тэлеграма','Телеграмма')
  return `<div class="ml-kicker">${type}</div>
    <h2>${route(leg)}</h2>
    <div class="ml-names">${person(leg.sender)} → ${person(leg.recipient)}</div>
    <h3>${label(leg.title)}</h3>
    ${leg.quote ? `<blockquote><span lang="fr">«${esc(leg.quote)}»</span><br>${label(leg.translation!)}</blockquote>` : ''}
    <p>${label(leg.text)}</p>
    <p class="ml-note">${order(leg) ? t('5 лютага — дата даручэння. Ці была тэлеграма адпраўлена з Прагі і ці дайшла яна, не ўстаноўлена.', '5 февраля — дата поручения. Отправили ли телеграмму из Праги и дошла ли она, не установлено.') : label(leg.note!)}</p>
    <div class="ml-sources">${leg.refs.map(ref => `<a target="_blank" rel="noopener noreferrer" href="${book}${ref.page}">Архівы БНР · № ${ref.doc} ↗</a>
      <small>LCVA 582/2/${esc(ref.shelf)}</small>`).join('')}</div>
    ${alternate ? `<button type="button" class="ml-compare" data-leg="${key(alternate)}">${t('Параўнаць', 'Сравнить')} · ${route(alternate)}</button>` : ''}`
}

// Curvature, and the position of the numbered target, are purely cartographic.
const curves: Record<string, [number, number]> = {
  'warsaw-prague': [-0.24, 0.57], 'warsaw-berlin': [0.29, 0.64],
  'warsaw-paris': [0.64, 0.68], 'prague-berlin': [-0.34, 0.38],
  'prague-riga': [0.05, 0.69], 'prague-paris': [-0.18, 0.54],
}

function arc(leg: Leg, point: (id: string) => Point, picked: boolean) {
  const [x,y] = point(leg.from), [u,v] = point(leg.to)
  const [bend,k] = curves[key(leg)]
  const cx = (x+u)/2 - (v-y)*bend, cy = (y+v)/2 + (u-x)*bend
  const at = (a: number, b: number, c: number) => (1-k)**2*a + 2*k*(1-k)*b + k*k*c
  const length = Math.hypot(u-cx, v-cy)
  const end = [u - (u-cx)*13/length, v - (v-cy)*13/length]
  const d = `M${x},${y} Q${cx},${cy} ${end.join(',')}`
  const index = legs.indexOf(leg) + 1
  const kind = order(leg) ? 'order' : 'sent'
  return `<a href="#mail-1920?leg=${key(leg)}" data-leg="${key(leg)}" class="ml-arc ml-${kind}" tabindex="-1"
    aria-label="${index}. ${route(leg)}" ${picked ? 'aria-current="true"' : ''}>
    <title>${route(leg)} · ${label(leg.title)}</title>
    <path d="${d}" class="ml-hit"/><path d="${d}" class="ml-halo"/>
    <path d="${d}" class="ml-line" marker-end="url(#ml-${kind})"/>
    <g transform="translate(${at(x,cx,u)},${at(y,cy,v)})"><circle r="14"/><text y="5">${index}</text></g>
  </a>`
}

function draw(el: HTMLElement, active: Leg, shown: Leg[]) {
  const small = el.clientWidth < 540
  const [w,h,mx,my] = small ? [440,356,63,59] : [760,488,90,68]
  const coordinates = cities.map(id => places[id as keyof typeof places].point)
  const projection = geoConicConformal().rotate([-13,0]).parallels([45,60])
    .fitExtent([[mx,my],[w-mx,h-my]], {type:'MultiPoint',coordinates})
    .clipExtent([[0,0],[w,h]])
  const geo = geoPath(projection)
  const point = (id: string) => projection(places[id as keyof typeof places].point as Point)!
  const base = (['land','rivers','lakes'] as const).map(k =>
    `<path class="ml-${k}" d="${geo(geography[k] as GeoPermissibleObjects)}"/>`).join('')
  const lines = [...shown.filter(l => l !== active), active].map(l => arc(l, point, l === active)).join('')
  const labels = cities.map(id => {
    const [x,y] = point(id)
    const involved = active.from === id || active.to === id
    const above = id === 'riga'
    const dx = id === 'berlin' ? -54 : id === 'warsaw' ? 34 : 0
    const dy = id === 'berlin' ? 3 : above ? -26 : 31
    const width = (small ? 12 : 11)*city(id).length + 15
    return `<g class="ml-city${involved ? ' ml-end' : ''}" transform="translate(${x},${y})">
      <circle r="${involved ? 8 : 6}"/><rect x="${dx-width/2}" y="${dy-15}" width="${width}" height="30" rx="3"/>
      <text x="${dx}" y="${dy+6}">${city(id)}</text></g>`
  }).join('')
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${label(mail.title)}">
    <defs>${['sent','order'].map(k => `<marker id="ml-${k}" class="ml-${k}" markerWidth="12" markerHeight="12" refX="11" refY="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L12 6 L0 12 L3 6Z" fill="currentColor"/></marker>`).join('')}</defs>
    <g aria-hidden="true">${base}<path class="ml-grid" d="${geo(geoGraticule().step([5,5])())}"/></g>
    ${lines}<g aria-hidden="true">${labels}</g></svg>`
}

export function renderMail(view: HTMLElement, params: URLSearchParams) {
  let active = legs.find(l => key(l) === params.get('leg')) ??
    legs.find(l => l.from === params.get('group')) ?? legs[0]
  let group = params.get('group') === active.from ? active.from : 'all'
  const choices = [
    ['all',t('Усе лініі','Все линии')],
    ['warsaw',t('З Варшавы','Из Варшавы')],
    ['prague',t('Даручана Празе','Поручено Праге')],
  ]
  view.innerHTML = `<article class="ml">
    <a class="back" href="${esc(back('warsaw'))}">← ${t('Геаграфія БНР','География БНР')}</a>
    <div class="eyebrow"><span class="rule"></span><time datetime="${mail.date}">${t('5 лютага 1920 года','5 февраля 1920 года')}</time></div>
    <h1>${label(mail.title)}</h1>
    <p class="lede">${label(mail.intro)}</p>
    <div class="ml-layout">
      <section class="ml-sheet">
        <div class="ml-switch" role="group" aria-label="${t('Адкуль','Откуда')}">
          ${choices.map(([id,text])=>`<button type="button" data-group="${id}">${text}</button>`).join('')}
        </div>
        <div class="ml-chart"></div>
        <div class="ml-key"><span>${t('Захаваўся тэкст','Сохранился текст')}</span>
          <span>${t('Даручэнне. Адпраўка не пацверджана','Поручение. Отправка не подтверждена')}</span></div>
        <div class="ml-list" role="group" aria-label="${t('Выберы кірунак','Выбери направление')}">
          ${legs.map((l,i)=>`<button type="button" class="ml-${order(l)?'order':'sent'}" data-leg="${key(l)}" aria-controls="ml-detail"><b>${i+1}</b>${route(l)}</button>`).join('')}
        </div>
      </section>
      <section id="ml-detail" aria-live="polite" aria-atomic="true"></section>
    </div>
    <div class="ml-context"><p>${t('Стрэлкі паказваюць, каму прызначалася вестка. Тэкст і квіт не пацвярджаюць атрымання. Нумары 1–6 служаць для выбару лініі, час адпраўкі невядомы.', 'Стрелки показывают, кому предназначалась весть. Текст и квитанция не подтверждают получения. Номера 1–6 служат для выбора линии, время отправки неизвестно.')}</p>
    <a href="#event-E044">${t('Забарона на выезд у храналогіі', 'Запрет на выезд в хронологии')} →</a>
    <a href="#prague-1919">${label(['Мікалай Вяршынін і прадстаўніцтва ў Празе','Николай Вершинин и представительство в Праге'])} →</a>
    <small>С. Шупа, «Архівы Беларускай Народнай Рэспублікі», т. 1, кн. 1, 1998, с. 649–651 · <a href="https://www.naturalearthdata.com/" rel="noopener noreferrer" target="_blank">Natural Earth ↗</a></small></div>
  </article>`
  const root = view.querySelector<HTMLElement>('.ml')!
  const chart = root.querySelector<HTMLElement>('.ml-chart')!
  const panel = root.querySelector<HTMLElement>('#ml-detail')!
  const visible = () => legs.filter(l => group === 'all' || l.from === group)
  function show(update: boolean) {
    const shown = visible()
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-group]'))
      button.setAttribute('aria-pressed',String(button.dataset.group === group))
    for (const button of root.querySelectorAll<HTMLButtonElement>('.ml-list button')) {
      button.hidden = !shown.some(l => key(l) === button.dataset.leg)
      button.setAttribute('aria-pressed', String(button.dataset.leg === key(active)))
    }
    panel.classList.toggle('ml-order', order(active))
    panel.innerHTML = detail(active)
    draw(chart,active,shown)
    if (update) {
      const query = new URLSearchParams({leg:key(active)})
      if (group !== 'all') query.set('group',group)
      history.replaceState(history.state,'','#mail-1920?' + query)
    }
  }
  root.addEventListener('click', e => {
    const target = (e.target as Element).closest<HTMLElement>('[data-group],[data-leg]')
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (target.dataset.group) {
      group = target.dataset.group
      if (!visible().includes(active)) active = visible()[0]
    } else {
      active = legs.find(l => key(l) === target.dataset.leg)!
      if (active.from !== group) group = 'all'
    }
    show(true)
    if (target.classList.contains('ml-compare'))
      root.querySelector<HTMLButtonElement>('.ml-compare')?.focus({preventScroll:true})
  })
  show(false)
  const observer = new ResizeObserver(() => draw(chart, active, visible()))
  observer.observe(chart)
  return () => observer.disconnect()
}
