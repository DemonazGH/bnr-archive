import { geoConicConformal, geoPath, geoGraticule10, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import data from '../data/odesa-1919.json'
import { esc, t } from './archive'
import './odesa.css'

const { stops, chapters, finances } = data
const label = (pair: string[]) => esc(t(pair[0], pair[1]))
const link = (url: string, title: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`
const book = (page: number, title: string) =>
  link('https://knihi-online.com/assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.pdf#page=' + page, title)
const cite = (page: number, ref: string) => `<small class="od-ref">LCVA 582/2/${ref} · ${book(page, t('Выданне С. Шупы', 'Издание С. Шупы'))}</small>`
const n = (i: number) => '0' + (i + 1)

function plot() {
  const width = 625, height = 468
  const coordinates = stops.map(s => s.point)
  const projection = geoConicConformal().rotate([-28, 0]).parallels([45, 52])
    .fitExtent([[68, 50], [557, 410]], { type: 'MultiPoint', coordinates })
    .clipExtent([[0, 0], [width, height]])
  const path = geoPath(projection)
  const points = coordinates.map(([x, y]) => projection([x, y])!)
  const layers = (['land', 'rivers', 'lakes'] as const).map(k =>
    `<path class="od-${k}" d="${path(geography[k] as GeoPermissibleObjects) || ''}"/>`)
  const routes = points.slice(1).map(([x, y], i) => {
    const [a, b] = points[i]
    const midX = (a+x)/2, midY = (b+y)/2
    const angle = Math.atan2(y-b, x-a) * 180/Math.PI
    return `<g data-leg="${i+1}"><path d="M${a} ${b}L${x} ${y}"/>
      <path transform="translate(${midX} ${midY}) rotate(${angle})" d="M-6 -6 L2 0 L-6 6"/></g>`
  })
  return `<div class="od-plot" role="group" aria-label="${t('Гарады на карце','Города на карте')}">
    <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
      ${layers.join('')}<path fill="none" stroke="#847763" opacity=".23" d="${path(geoGraticule10())}"/>
      <text x="217" y="445">${t('Чорнае мора','Чёрное море')}</text>
      <g class="od-route">${routes.join('')}</g>
    </svg>
    ${points.map(([x,y],i) =>
      `<button type="button" class="od-pin" data-stop="${i}" aria-controls="od-current"
         style="left:${100*x/width}%;top:${100*y/height}%"><b>${i+1}</b><span>${label(stops[i].city)}</span></button>`).join('')}
  </div>`
}

function chapter(c: typeof chapters[number]) {
  return `<section><h2>${label(c.title)}</h2>${c.body.map(p => `<p>${label(p)}</p>`).join('')}${cite(c.page,c.ref)}</section>`
}

export function renderOdesa(view: HTMLElement, params: URLSearchParams) {
  const rub = 'руб.'
  view.innerHTML = `<article class="od">
    <a class="back" href="#stories">← ${t('Сюжэты', 'Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${t('Дыпламатыя', 'Дипломатия')} · 1918–1919</div>
    <h1>${label(data.title)}</h1>
    <p class="lede">${label(data.intro)}</p>
    <section id="od-map" tabindex="-1">
      <h2>${t('Шлях Сцяпана Некрашэвіча','Путь Степана Некрашевича')}</h2>
      <div class="od-grid">
        ${plot()}
        <div class="od-desk">
          <div id="od-current" aria-live="polite" aria-atomic="true"></div>
          <div class="od-controls"><button data-move="-1">← Назад</button>
            <span class="od-count"></span><button data-move="1">${t('Далей','Далее')} →</button></div>
        </div>
      </div>
      <div class="od-legend"><span>${t('Рахунак № 547', 'Счёт № 547')}</span><span>${t('Дакладны шлях невядомы', 'Точный путь неизвестен')}</span></div>
      <p class="od-note">${t('Выберы горад. Лініі паказваюць паслядоўнасць пунктаў. Рахунак заканчваецца ў Камянцы. Цвікевіч згадвае Гусяцін у сувязі з пасольствам, але шлях самога консула да Варшавы не апісвае.', 'Выбери город. Линии показывают последовательность пунктов. Счёт заканчивается в Каменце. Цвикевич упоминает Гусятин в связи с посольством, но путь самого консула до Варшавы не описывает.')} ${book(649,'№ 1731')}</p>
    </section>
    <div class="od-body">
      <div>${chapters.map(chapter).join('')}
        <section><h2>${label(finances[0])}</h2>${finances.slice(1).map(p=>`<p>${label(p)}</p>`).join('')}
          ${cite(660, t('40 · 60–63 адв., 83, 95', '40 · 60–63 об., 83, 95'))}</section>
      </div>
      <aside>
        <blockquote lang="be">«К вялікай шкодзе, усе дакуманты консульства засталіся ў Адэсі…»
          <footer>${book(584,'№ 549 · 1919-12-19')}<br/>LCVA 582/2/34 · 27</footer></blockquote>
        <div class="od-bill">
          <small>№ 547 &nbsp; / &nbsp; LCVA 582/2/40 · 63</small>
          <h3>${t('Рахунак за дарогу', 'Счёт за дорогу')}</h3>
          ${stops.map((s,i)=>s.rub ? `<button type="button" data-fare="${i}"><span>${label(stops[i-1].city)} → ${label(s.city)}</span><b>${s.rub}</b></button>` : '').join('')}
          <strong>${t('Разам','Итого')} <span>1 711 ${rub}</span></strong>
          <p>${t('Унізе аркуша бачны лік 18, месяц чытаецца няпэўна. Дата рахунку не дазваляе вызначыць дзень ад’езду.', 'Внизу листа видно число 18, месяц читается неуверенно. По дате счёта нельзя определить день отъезда.')}</p>
        </div>
        <h3>${t('Асобы', 'Люди')}</h3>
        <a href="#p-P032">${t('Сцяпан Некрашэвіч', 'Степан Некрашевич')} →</a><br/>
        <a href="#p-P008">${t('Аляксандр Цвікевіч', 'Александр Цвикевич')} →</a>
        <h3>${t('Дзе шукаць спісы', 'Где искать списки')}</h3>
        <p>${t('У Дзяржаўным архіве Адэскай вобласці ёсць пасведчанні ўцекачоў (Р-62/1/67), пашпарты розных асоб (Р-62/1/168) і апісанні рэгістрацыйных картак (Р-62/3/5290, 5302). Сувязь з консульствам БНР пакуль не пацверджана.', 'В Государственном архиве Одесской области есть удостоверения беженцев (Р-62/1/67), паспорта разных лиц (Р-62/1/168) и описания регистрационных карточек (Р-62/3/5290, 5302). Связь с консульством БНР пока не подтверждена.')}</p>
        ${link('https://archive.od.gov.ua/wp-content/old-files/EL_ARH/R/r-fondi_najavni_daoo.pdf#page=18','Фонд Р-62 · с. 18')}
      </aside>
    </div>
    <footer class="od-sources"><h2>${t('Зверыць з дакументамі','Сверить с документами')}</h2>
      <p>${t('Цэнтральны дзяржаўны архіў Літвы · Фонд 582, вопіс 2. Нумары аркушаў указаны паводле архіўнай нумарацыі.', 'Центральный государственный архив Литвы · Фонд 582, опись 2. Листы указаны по архивной нумерации.')}</p>
      <ul><li>${link('https://eais.archyvai.lt/repo-ext/view/313460546','582/2/34 · 21–30')} — ${t('справаздача консула','доклад консула')} ${book(580,'№ 1590')}</li>
        <li>${link('https://eais.archyvai.lt/repo-ext/view/313460550','582/2/38 · 17–17v')} — ${t('справаздача пасла','отчёт посла')} ${book(649,'№ 1731')}</li>
        <li>${link('https://eais.archyvai.lt/repo-ext/view/313460552','582/2/40 · 60–63v, 76, 83, 90–91, 95')} — ${t('каштарыс, рахункі і пратакол','смета, счета и протокол')} ${book(580,'№ 1585–1588')}, ${book(660,'№ 1772')}</li></ul>
      <small>С. Шупа, «Архівы Беларускай Народнай Рэспублікі», т. 1, кн. 1 (1998). ${t('Сучасная фізічная аснова карты без межаў','Современная физическая основа карты без границ')} · ${link('https://www.naturalearthdata.com/','Natural Earth')}</small>
    </footer>
  </article>`
  const map = view.querySelector<HTMLElement>('#od-map')!
  const pins = [...map.querySelectorAll<HTMLButtonElement>('[data-stop]')]
  const moves = [...map.querySelectorAll<HTMLButtonElement>('[data-move]')]
  let current = Math.max(0, stops.findIndex(s=>s.id===params.get('stop')))
  function choose(i: number, update = true) {
    const s = stops[i]
    if (!s) return
    current = i
    pins.forEach((pin,j)=>pin.setAttribute('aria-pressed',String(j===i)))
    map.querySelectorAll<SVGGElement>('[data-leg]').forEach(el=>el.classList.toggle('od-active',Number(el.dataset.leg)===i))
    moves[0].disabled = !i
    moves[1].disabled = i===stops.length-1
    map.querySelector('.od-count')!.textContent = n(i)+' / '+n(stops.length-1)
    map.querySelector('#od-current')!.innerHTML = `<div class="od-when">${label(s.when)}</div>
      <h3>${label(s.city)}</h3>
      ${s.rub ? `<b>${s.rub} ${rub}</b>` : ''}
      <p>${label(s.note)}</p>${cite(s.page,s.ref)}`
    if (update) history.replaceState(null, '', '#odesa-1919?stop='+s.id)
  }
  pins.forEach((pin,i)=>pin.onclick=()=>choose(i))
  moves.forEach(b=>b.onclick=()=>choose(current+Number(b.dataset.move)))
  view.querySelectorAll<HTMLButtonElement>('[data-fare]').forEach(b=>b.onclick=()=>{
    choose(Number(b.dataset.fare))
    map.scrollIntoView({block:'start'})
    pins[current].focus({preventScroll:true})
  })
  choose(current,false)
}
