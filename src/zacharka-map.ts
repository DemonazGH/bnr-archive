import { geoConicConformal, geoGraticule, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import { places } from '../data/locations.json'
import { esc, lang, t } from './archive'
import './zacharka-map.css'

// City centres use the archive's Natural Earth 5.1.2 layer. References count
// the PDF cover and interleaved slips, not the memorandum's typed pagination.
const towns = [
  {
    id: 'vilnius',
    ...places.vilnius,
    pages: '14, 33',
    detail: [
      'Калі адразу аб’яднаць усе землі немагчыма, Захарка прапаноўваў стварыць дзяржаву ў Заходняй Беларусі са сталіцай у Вільні.',
      'Если объединить все земли сразу невозможно, Захарка предлагал создать государство в Западной Беларуси со столицей в Вильне.',
    ],
  },
  {
    id: 'minsk',
    ...places.minsk,
    pages: '9, 14',
    detail: [
      'У аповедзе пра пачаткі беларускай дзяржаўнасці Захарка згадвае Усебеларускі з’езд у Мінску ў снежні 1917 года.',
      'В рассказе об истоках белорусской государственности Захарка упоминает Всебелорусский съезд в Минске в декабре 1917 года.',
    ],
  },
  {
    id: 'hrodna',
    ...places.hrodna,
    pages: '12, 14',
    detail: [
      'Захарка аспрэчваў вынікі перапісаў насельніцтва. Адзін з яго прыкладаў датычыцца Сакольскага павета Гродзенскай губерні.',
      'Захарка оспаривал результаты переписей населения. Один из его примеров касается Сокольского уезда Гродненской губернии.',
    ],
  },
  {
    id: 'brest',
    be: 'Брэст',
    ru: 'Брест',
    point: [23.7, 52.1],
    pages: '13–14',
    detail: [
      'Брэст адкрывае пералік гарадоў, праз якія аўтар праводзіць заходнюю мяжу этнаграфічнай Беларусі. Побач у тэксце названыя Буг і Нараў.',
      'Брест открывает список городов, через которые автор проводит западную границу этнографической Беларуси. Рядом в тексте названы Буг и Нарев.',
    ],
  },
  {
    id: 'daugavpils',
    be: 'Дынабург',
    ru: 'Динабург',
    point: places.daugavpils.point,
    pages: '13–14',
    detail: [
      'Пад назвай «Дынабург» у пераліку гарадоў згаданы сённяшні Даўгаўпілс. На схеме ён пазначаны на паўночны захад ад Полацка.',
      'Под названием «Динабург» в перечне городов упоминается современный Даугавпилс. На схеме он отмечен к северо-западу от Полоцка.',
    ],
  },
  {
    id: 'smolensk',
    be: 'Смаленск',
    ru: 'Смоленск',
    point: [32.047, 54.783],
    pages: '6, 14',
    detail: [
      'У гістарычным нарысе Захарка згадвае Смаленскае княства побач з Полацкім. На карце Смаленск пазначаны на ўсход ад Оршы.',
      'В историческом очерке Захарка упоминает Смоленское княжество рядом с Полоцким. На карте Смоленск отмечен к востоку от Орши.',
    ],
  },
  {
    id: 'pinsk',
    be: 'Пінск',
    ru: 'Пинск',
    point: [26.094, 52.128],
    pages: '6, 14',
    detail: [
      'У пачатку гістарычнага нарыса згадваецца Турава-Пінскае княства. На схеме Пінск знаходзіцца паміж Брэстам і Мазыром.',
      'В начале исторического очерка упомянуто Турово-Пинское княжество. На схеме Пинск находится между Брестом и Мозырем.',
    ],
  },
  {
    id: 'homel',
    be: 'Гомель',
    ru: 'Гомель',
    point: [31, 52.43],
    pages: '14',
    detail: [
      'На паўднёвым усходзе схемы Захаркі Гомель пазначаны паміж Мазыром і Бранскам. У табліцы пад картай асобных звестак пра насельніцтва гарадоў няма.',
      'На юго-востоке схемы Захарки Гомель отмечен между Мозырем и Брянском. В таблице под картой отдельных данных о населении городов нет.',
    ],
  },
]

const width = 730
const height = 480
const project = geoConicConformal()
  .parallels([51, 57])
  .rotate([-28, 0])
  .center([0, 54])
  .scale(5300)
  .translate([width / 2, height / 2])
  .clipExtent([
    [0, 0],
    [width, height],
  ])
const path = geoPath(project)
const grid = geoGraticule()
  .extent([
    [20, 50],
    [36, 58],
  ])
  .step([2, 2])
const physical = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
  <path class="zm-grid" d="${path(grid())}"/>
  <path class="zm-river" d="${path(geography.rivers as GeoPermissibleObjects) || ''}"/>
  <g class="zm-compass" transform="translate(52 64)">
    <text y="-30">N</text><circle r="15"/>
    <path d="M0 -25L8 16L0 9L-8 16Z M-21 0H21"/>
    <path fill="currentColor" d="M0 -25L8 16L0 9Z"/>
  </g>
  <g class="zm-scale" transform="translate(575 444)">
    <path d="M0 -6V0H83V-6 M41.5 0V-4"/>
    <text x="41.5" y="-13">100 км</text>
  </g>
</svg>`

function description(city: (typeof towns)[number]) {
  return `<p>${esc(city.detail[lang === 'be' ? 0 : 1])}</p>
    <small>PDF · ${t('стар.', 'с.')} ${city.pages}</small>`
}

export function mapMarkup(): string {
  const prompt = t('Выбраць горад', 'Выбрать город')
  const buttons = towns.map(({ id, point, ...label }, i) => {
    const [x, y] = project([point[0], point[1]])!
    return `<button type="button" class="zm-city" data-zcity="${id}" aria-pressed="${i === 0}"
      style="left:${((x * 100) / width).toFixed(2)}%;top:${((y * 100) / height).toFixed(2)}%">
      <span>${esc(label[lang])}</span></button>`
  })
  return `<figure class="zm">
    <div class="zm-frame">
      <div class="zm-plot" role="group" aria-label="${prompt}">${physical}${buttons.join('')}</div>
      <div class="zm-aside">
        <label>${t('Горад у мемарандуме', 'Город в меморандуме')}
          <select data-zpick>${towns.map((city) => `<option value="${city.id}">${esc(city[lang])}</option>`).join('')}</select>
        </label>
        <div data-zdetail aria-live="polite" aria-atomic="true">${description(towns[0])}</div>
      </div>
    </div>
    <figcaption>${t(
      'Кропкі паказваюць асобныя гарады са схемы на с. 14 PDF. Межы не нанесеныя. Рэчышчы паводле',
      'Точки показывают отдельные города со схемы на с. 14 PDF. Границы не нанесены. Русла рек по данным',
    )} <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth ↗</a></figcaption>
  </figure>`
}

export function bindMap(root: HTMLElement, city?: string): void {
  const picker = root.querySelector<HTMLSelectElement>('[data-zpick]')!
  const detail = root.querySelector<HTMLElement>('[data-zdetail]')!
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-zcity]')
  function choose(id: string) {
    const city = towns.find((row) => row.id === id)!
    picker.value = city.id
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.zcity === id)))
    detail.innerHTML = description(city)
  }
  buttons.forEach((b) => b.addEventListener('click', () => choose(b.dataset.zcity!)))
  picker.addEventListener('change', () => choose(picker.value))
  if (city) choose(city)
}
