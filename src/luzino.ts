import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import data from '../data/luzino-1920.json'
import { esc, t } from './archive'
import './luzino.css'

const { stops, timeline, items, stated } = data
const label = (pair: string[]) => esc(t(pair[0], pair[1]))
const amount = (n: number) => n.toLocaleString('ru-RU')
const link = (href: string, title: string) =>
  `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`
const book = (page?: number) => 'https://knihi-online.com/' + (page
  ? 'archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.html?page=' + page
  : 'assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-2.pdf#page=33')

function route() {
  const width = 660, height = 362
  const projection = geoMercator().fitExtent([[65, 92], [586, 310]], {
    type: 'MultiPoint', coordinates: stops.map(s => s.point),
  }).clipExtent([[0, 0], [width, height]])
  const path = geoPath(projection)
  const points = stops.map(s => projection([s.point[0], s.point[1]])!)
  const layers = (['land', 'rivers', 'lakes'] as const).map(k =>
    `<path class="lz-${k}" d="${path(geography[k] as GeoPermissibleObjects) || ''}"/>`)
  return `<div class="lz-map" role="group" aria-label="${t('Пункты маршруту', 'Пункты маршрута')}">
    <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
      ${layers.join('')}
      <text x="192" y="52">${t('Балтыйскае мора','Балтийское море')}</text>
      <path d="M${points.slice(0,3).join('L')}" class="lz-rail"/>
      <path d="M${points.slice(0,3).join('L')}" class="lz-sleepers"/>
      <path d="M${points.slice(2).join('L')}" class="lz-plan"/>
    </svg>
    ${stops.map((s,i) => `<button type="button" class="lz-pin" data-stop="${s.id}" aria-controls="lz-stop"
      style="left:${100*points[i][0]/width}%;top:${100*points[i][1]/height}%">
      <b>${i+1}</b><span>${label(s.city)}</span></button>`).join('')}
  </div>`
}

function ledger() {
  const total = items.reduce((sum, item) => sum + item.amount, 0)
  return `<table><caption>${t('Нямецкія маркі','Немецкие марки')}</caption>
    <tbody>${items.map(row => `<tr><th scope="row">${label(row.label)}</th><td>${amount(row.amount)}</td></tr>`).join('')}</tbody>
    <tfoot>${[
      [t('Разам паводле пераліку','Сумма по перечню'), total],
      [t('Вынік у заяве','Итог в заявлении'), stated],
      [t('Розніца','Разница'), total - stated],
    ].map(([title,value]) => `<tr><th scope="row">${title}</th><td>${amount(Number(value))}</td></tr>`).join('')}</tfoot></table>`
}

export function renderLuzino(view: HTMLElement, params: URLSearchParams) {
  view.innerHTML = `<article class="lz">
    <a class="back" href="#stories">← ${t('Сюжэты','Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${t('Берлінская місія БНР','Берлинская миссия БНР')} · 1920</div>
    <h1>${label(data.title)}</h1>
    <p class="lede">${label(data.lead)}</p>
    <section id="lz-route" tabindex="-1">
      <h2>${t('Дзе перарвалася паездка','Где прервалась поездка')}</h2>
      <div class="lz-grid">${route()}
        <div class="lz-desk"><div id="lz-stop" aria-live="polite" aria-atomic="true"></div>
          <div class="lz-nav"><button type="button" data-move="-1">← Назад</button>
            <span></span><button type="button" data-move="1">${t('Далей','Далее')} →</button></div>
        </div>
      </div>
      <div class="lz-legend"><span>${t('Шлях паводле заявы','Путь по заявлению')}</span><span>${t('Запланаваны шлях','План поездки')}</span></div>
      <p class="lz-note">${t('На схеме паказана паслядоўнасць пунктаў. Выберы станцыю, каб даведацца падрабязнасці.','Схема показывает последовательность пунктов. Выбери станцию, чтобы узнать подробности.')}</p>
    </section>
    <section class="lz-balance">
      <div><h2>${t('Колькі грошай забралі?','Сколько денег забрали?')}</h2>
        <p>${label(data.account)}</p><p>${label(data.difference)}</p>
        <small>${link(book(155), t('Заява Мамонькі · № 1924','Заявление Мамонько · № 1924'))}</small>
      </div>
      ${ledger()}
    </section>
    <section id="lz-letters" tabindex="-1">
      <h2>${t('Што адказаў польскі консул?','Что ответил польский консул?')}</h2>
      <div class="lz-docs">
        <div role="group" aria-label="${t('Храналогія перапіскі','Хронология переписки')}">
          ${timeline.map(d => `<button type="button" data-doc="${d.id}" aria-controls="lz-letter"><time>${d.date}</time><span>${label(d.title)}</span></button>`).join('')}
        </div>
        <div id="lz-letter" aria-live="polite" aria-atomic="true"></div>
      </div>
      <p class="lz-outcome">${label(data.outcome)}</p>
    </section>
    <footer><h2>${t('Дакументы і людзі','Документы и люди')}</h2>
      <p>${link('https://eais.archyvai.lt/repo-ext/view/313463980','LCVA 582/2/54 · '+t('арк. 337–341','л. 337–341'))}.
      ${t('У выданні Сяргея Шупы «Архівы Беларускай Народнай Рэспублікі» заява пададзена цалкам, астатнія чатыры дакументы апісаны. Дзень вераснёўскага ліста ўдакладнены паводле № 2375.', 'В издании Сергея Шупы «Архівы Беларускай Народнай Рэспублікі» заявление дано целиком, остальные четыре документа описаны. День сентябрьского письма уточнён по № 2375.')}</p>
      <p>${t('У сакавіцкай заяве няма нумара пашпарта. У чэрвені Мамоньку затрымалі пры іншых абставінах на латвійскай мяжы.', 'В мартовском заявлении номер паспорта не указан. В июне Мамонько задержали при других обстоятельствах на латвийской границе.')}</p>
      <div class="lz-links"><a href="#p-P055">${t('Язэп Мамонька','Иосиф Мамонько')} →</a>
      <a href="#p-P024">${t('Леанід Баркоў','Леонид Барков')} →</a>
      <a href="#passports?id=mamonka">${t('Пашпарт № 102','Паспорт № 102')} →</a></div>
    </footer>
  </article>`

  const pins = [...view.querySelectorAll<HTMLButtonElement>('.lz-pin')]
  const moves = [...view.querySelectorAll<HTMLButtonElement>('.lz-nav button')]
  const dates = [...view.querySelectorAll<HTMLButtonElement>('[data-doc]')]
  let stop = 0
  const state = new URLSearchParams()
  function remember(key: 'doc' | 'stop', id: string) {
    state.delete(key)
    state.set(key, id)
    history.replaceState(null, '', '#luzino-1920?' + state)
  }
  function selectStop(i: number, save = true) {
    const s = stops[i]
    if (!s) return
    stop = i
    pins.forEach((b,j) => b.setAttribute('aria-pressed',String(j === i)))
    moves[0].disabled = i === 0
    moves[1].disabled = i === stops.length - 1
    view.querySelector('.lz-nav span')!.textContent = (i+1)+' / '+stops.length
    view.querySelector('#lz-stop')!.innerHTML = `<strong>${label(s.when)}</strong><h3>${label(s.city)}</h3><p>${label(s.note)}</p>`
    if (save) remember('stop',s.id)
  }
  function selectDoc(i: number, save = true) {
    const doc = timeline[i]
    dates.forEach((b,j) => b.setAttribute('aria-pressed',String(j === i)))
    view.querySelector('#lz-letter')!.innerHTML = `<time>${doc.date}</time>
      <h3>${label(doc.title)}</h3><p>${label(doc.body)}</p>
      <small>LCVA 582/2/54 · ${t('арк.', 'л.')} ${label(doc.ref)}<br>
      ${link(book(doc.page),t('Выданне Шупы','Издание Шупы')+' · № '+doc.edition)}</small>`
    if (save) remember('doc',doc.id)
  }
  pins.forEach((b,i) => b.onclick = () => selectStop(i))
  moves.forEach(b => b.onclick = () => selectStop(stop + Number(b.dataset.move)))
  dates.forEach((b,i) => b.onclick = () => selectDoc(i))
  const station = stops.findIndex(s => s.id === params.get('stop'))
  const letter = timeline.findIndex(d => d.id === params.get('doc'))
  if (station >= 0) state.set('stop',stops[station].id)
  if (letter >= 0) state.set('doc',timeline[letter].id)
  selectStop(Math.max(0,station),false)
  selectDoc(letter < 0 ? timeline.findIndex(d => d.id === 'consul') : letter,false)
}
