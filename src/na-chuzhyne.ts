import { base, esc, name, navTitle, personById, t, type Person } from './archive'
import './na-chuzhyne.css'

const issue = 'https://knihi.com/none/Na_cuzynie_pdf.zip.html'
const photos = base + 'photos/na-chuzhyne/'
export const credits = (
  page: number,
) => `<div class="nc-credit"><cite lang="be">«На чужыне»</cite>, ${t('Рыга, сакавік', 'Рига, март')} 1920, № 1, с. ${page}.
  ${t('Фатограф не пазначаны.', 'Фотограф не указан.')}
  ${t('Скан Нацыянальнай бібліятэкі Беларусі', 'Скан Национальной библиотеки Беларуси')} · <a href="${issue}" lang="be">Беларуская Палічка ↗</a></div>`

type Portrait = [number, number, number, string, string]
const portraits: Record<string, Portrait> = {
  P004: [
    13,
    543,
    669,
    'У «Вестках з Бацькаўшчыны» пад партрэтам пералічаны дзве пасады Луцкевіча. Ён узначальваў Раду народных міністраў і кіраваў замежнымі справамі.',
    'В рубрике «Весткі з Бацькаўшчыны» под портретом названы две должности Луцкевича. Он возглавлял Раду народных министров и руководил внешними делами.',
  ],
  P040: [
    13,
    534,
    664,
    'Побач з партрэтам Антона Луцкевіча рэдакцыя змясціла здымак Рак-Міхайлоўскага як старшыні Беларускай цэнтральнай вайсковай рады.',
    'Рядом с портретом Антона Луцкевича редакция поместила снимок Рак-Михайловского как председателя Белорусской центральной военной рады.',
  ],
  P013: [
    14,
    314,
    394,
    'Подпіс злучае дзве сферы дзейнасці Грыба. Член Рады БНР быў таксама рэдактарам газеты «Родны край».',
    'Подпись связывает две стороны деятельности Гриба. Член Рады БНР был также редактором газеты «Родны край».',
  ],
  P001: [
    10,
    1050,
    665,
    'Варонка за працоўным сталом. За яго спінай відаць «Пагоню». У артыкуле пра беларусаў у Літве ён прадстаўлены як міністр беларускіх спраў.',
    'Воронко за рабочим столом. За его спиной видна «Погоня». В статье о белорусах в Литве он представлен как министр белорусских дел.',
  ],
}

export function printPortrait(p: Person) {
  const photo = portraits[p.id]
  if (!photo) return ''
  const [page, width, height, be, ru] = photo
  const src = photos + page + '-' + p.id + '.webp'
  return `<figure class="nc-portrait${width > height ? ' nc-wide' : ''}">
    <a href="${src}" aria-label="${t('Адкрыць фота', 'Открыть фото')} · ${esc(name(p))}"><img width="${width}" height="${height}" src="${src}" alt="${esc(name(p))}"></a>
    <figcaption>${t(be, ru)}${credits(page)}</figcaption></figure>`
}

type Member = {
  label: string
  x: number
  y: number
  id?: string
  role?: [string, string]
}
// The caption on p. 3 starts at 1 on the viewer's right in each row.
// Coordinates refer to the unrotated 957 × 714 photograph, below the faces.
const seated: Member[] = [
  {
    label: 'Б. Шымковіч',
    x: 88.9,
    y: 53.4,
    id: 'P028',
    role: ['Консул БНР у Рызе, штабс-капітан', 'Консул БНР в Риге, штабс-капитан'],
  },
  {
    label: 'А. Сцепура',
    x: 70.1,
    y: 51.3,
    id: 'P066',
    role: [
      'Намеснік старшыні Рады беларускай калоніі ў Латвіі',
      'Заместитель председателя Рады белорусской колонии в Латвии',
    ],
  },
  {
    label: 'К. Езавітаў',
    x: 53.1,
    y: 51.4,
    id: 'P016',
    role: [
      'Кіраўнік вайскова-дыпламатычнай місіі БНР у Латвіі і Эстоніі, палкоўнік',
      'Глава военно-дипломатической миссии БНР в Латвии и Эстонии, полковник',
    ],
  },
  {
    label: 'Я. Данілюк',
    x: 36.9,
    y: 51.8,
    id: 'P065',
    role: ['Старшыня Рады калоніі', 'Председатель Рады колонии'],
  },
  {
    label: 'Мінгрэльскі',
    x: 18.7,
    y: 54.6,
    id: 'P058',
    role: [
      'Прадстаўнік Асобнага атрада БНР у Эстоніі пры місіі, падпалкоўнік',
      'Представитель Особого отряда БНР в Эстонии при миссии, подполковник',
    ],
  },
]
const standing: Member[] = [
  { label: 'Я. Спіцын', x: 89.9, y: 37.3 },
  { label: 'В. Найдзенаў', x: 78.5, y: 38.1 },
  { label: 'П. Цветкоў', x: 66.5, y: 36.5, id: 'P062' },
  { label: 'В. Быкоў', x: 54.2, y: 33.9 },
  {
    label: 'Г. Казячы',
    x: 41.4,
    y: 34.8,
    id: 'P067',
    role: [
      'Сябар Рады калоніі і рэдактар гэтага нумара «На чужыне»',
      'Член Рады колонии и редактор этого номера «На чужыне»',
    ],
  },
  { label: 'Д. Кадоўба', x: 29.5, y: 31.1, id: 'P068' },
  { label: 'В. Дзюўбаноў (?)', x: 16.6, y: 34.7 },
  { label: 'А. Калмановіч', x: 9.4, y: 36.3 },
]
const members = [seated, standing].flatMap((row, r) =>
  row.map((m, i) => ({ ...m, row: r, number: i + 1, key: (r ? 'b' : 'a') + (i + 1) })),
)
type Sitter = (typeof members)[number]

export function rigaLink(id?: string) {
  const member = members.find((m) => id && m.id === id)
  if (id && !member) return ''
  const label = member
    ? t('На здымку з Рыгі', 'На снимке из Риги') + ' · ' + position(member)
    : t('Хто на здымку з Рыгі?', 'Кто на снимке из Риги?')
  return `<a class="textlink nc-link" href="#riga-photo${member ? '?seat=' + member.key : ''}">${id === 'P062' ? t('Магчымая сувязь', 'Возможная связь') + ' · ' : ''}${label} <span>«На чужыне» · 1920 →</span></a>`
}

function position(m: Sitter) {
  return (
    (m.row ? t('Стаіць', 'Стоит') : t('Сядзіць', 'Сидит')) + ' · № ' + m.number + ' ' + t('справа', 'справа')
  )
}

function detail(m: Sitter) {
  const person = m.id && personById.get(m.id)
  const probable = m.id === 'P062'
  const role = m.role
    ? t(...m.role)
    : t('Член Рады беларускай калоніі ў Латвіі', 'Член Рады белорусской колонии в Латвии')
  const note = probable
    ? t(
        'На с. 4 згаданы П. Цветкоў з пашпартнага аддзела ў Лібаве. У подпісе да фота ёсць толькі ініцыял і прозвішча.',
        'На с. 4 упомянут П. Цветков из паспортного отдела в Либаве. В подписи к фото есть только инициал и фамилия.',
      )
    : ''
  return `<span class="nc-place">${position(m)}</span>
    <strong lang="be">${m.label}</strong> · ${role}.
    ${note}
    ${person ? `<a href="#p-${person.id}">${probable ? t('Магчыма', 'Возможно') + ' · ' : ''}${esc(name(person))} →</a>` : ''}`
}

export function renderRiga(view: HTMLElement, params: URLSearchParams) {
  const initial = members.find((m) => m.key === params.get('seat')) || members[0]
  const controls = (m: Sitter) =>
    `data-seat="${m.key}" aria-pressed="${m === initial}" aria-label="${m.label}, ${position(m)}"`
  const list = (
    row: number,
  ) => `<section><h2>${row ? t('Стаяць', 'Стоят') : t('Сядзяць', 'Сидят')} · ${t('справа налева', 'справа налево')}</h2>
    <ol>${members
      .filter((m) => m.row === row)
      .map(
        (m) => `<li><button ${controls(m)} class="nc-line nc-r${row}">
    <span>${m.number}</span><b lang="be">${m.label}</b>${m.id ? '<small>' + m.id + (m.id === 'P062' ? ' ?' : '') + '</small>' : ''}</button></li>`,
      )
      .join('')}</ol></section>`
  view.innerHTML = `<article class="nc-riga">
    <a class="back" href="#persons">← ${t('Усе асобы', 'Все люди')}</a>
    ${navTitle(t('Хто на здымку з Рыгі?', 'Кто на снимке из Риги?'), t('«На чужыне» · сакавік 1920 · с. 3', '«На чужыне» · март 1920 · с. 3'))}
    <p class="lede">${t('Палкоўнік Канстанцін Езавітаў сядзіць у цэнтры сярод членаў Рады беларускай калоніі ў Латвіі. Выберы нумар на фота ці прозвішча ў спісе.', 'Полковник Константин Езовитов сидит в центре среди членов Рады белорусской колонии в Латвии. Выбери номер на фото или фамилию в списке.')}</p>
    <div class="nc-layout">
      <figure><div class="nc-stage">
        <img src="${photos}03-riga.webp" width="957" height="714" fetchpriority="high" alt="${t('Езавітаў і Рада калоніі. Пяцёра сядзяць, восем стаяць за імі.', 'Езовитов и Рада колонии. Пятеро сидят, восемь стоят за ними.')}">
        <div id="nc-pins">${members.map((m) => `<button class="nc-pin nc-r${m.row}" ${controls(m)} style="--x:${m.x}%;--y:${m.y}%">${m.number}</button>`).join('')}</div>
      </div>
      <figcaption>
        <div class="nc-tools"><button aria-controls="nc-pins" aria-expanded="true"></button>
        <a href="${photos}03-riga.webp">${t('Адкрыць здымак', 'Открыть снимок')} ↗</a></div>
        <div class="nc-detail" aria-live="polite" aria-atomic="true">${detail(initial)}</div>
        ${credits(3)}
      </figcaption></figure>
      <div class="nc-lists">${list(0)}${list(1)}</div>
    </div>
    <div class="nc-note"><h2>${t('Як чытаць подпіс', 'Как читать подпись')}</h2>
    <p>${t('Рэдакцыя назвала кожнага з трынаццаці чалавек. У кожным радзе лік пачынаецца справа ад гледача. Мы дадалі нумары паводле подпісу. Кругі пазначаюць тых, хто сядзіць, квадраты — тых, хто стаіць.', 'Редакция назвала всех тринадцать человек. В каждом ряду отсчёт начинается справа от зрителя. Мы добавили номера по подписи. Круги обозначают сидящих, квадраты — стоящих.')}</p>
    <p>${t('Частку напісанняў мы асучаснілі. Прозвішча сёмага ў другім радзе чытаецца няпэўна. Сакавік 1920 года — дата выпуску часопіса. Дата здымка невядомая.', 'Часть написаний мы осовременили. Фамилия седьмого во втором ряду читается неуверенно. Март 1920 года — дата выпуска журнала. Дата съёмки неизвестна.')}</p>
    <h2>${t('Партрэты з гэтага нумара', 'Портреты из этого номера')}</h2>
    <div class="nc-related">${Object.keys(portraits)
      .map((id) => `<a href="#p-${id}">${esc(name(personById.get(id)!))} →</a>`)
      .join('')}</div></div>
  </article>`
  const pins = view.querySelector<HTMLElement>('#nc-pins')!
  const toggle = view.querySelector<HTMLButtonElement>('[aria-controls="nc-pins"]')!
  const info = view.querySelector<HTMLElement>('.nc-detail')!
  function show(on: boolean) {
    pins.hidden = !on
    toggle.setAttribute('aria-expanded', String(on))
    toggle.textContent = on ? t('Схаваць нумары', 'Скрыть номера') : t('Паказаць нумары', 'Показать номера')
  }
  show(true)
  toggle.addEventListener('click', () => show(pins.hidden))
  const buttons = view.querySelectorAll<HTMLButtonElement>('[data-seat]')
  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const m = members.find((s) => s.key === button.dataset.seat)!
      show(true)
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.seat === m.key)))
      info.innerHTML = detail(m)
      history.replaceState(null, '', '#riga-photo?seat=' + m.key)
      if (button.classList.contains('nc-line') && info.getBoundingClientRect().top < 80) {
        view.querySelector('.nc-stage')!.scrollIntoView({ block: 'start' })
        pins.querySelector<HTMLButtonElement>('[aria-pressed=true]')!.focus({ preventScroll: true })
      }
    }),
  )
}
