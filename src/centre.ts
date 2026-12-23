import { base, esc, t } from './archive'
import { names, offices, refs, terms, type Person, type Post, type Ref, type Term } from './centre-data'
import { chapters } from './centre-story'
import './centre.css'

const label = (pair: [string, string]) => esc(t(...pair))
const link = ([title, url]: Ref) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}${url.includes('download.php') ? t(' · спампаваць PDF', ' · скачать PDF') : ''} <span aria-hidden="true">↗</span></a>`
const jump = (part: string, title: string) => `<a href="#centre-lithuania?part=${part}">${title}</a>`
const group = (post: Post) => post === 'audit' || post === 'candidate' ? post : 'board'
const person = (id: Person) => label(names[id])
const profile = () => `<a href="#p-P017">${t('Клаўдзій Дуж-Душэўскі', 'Клавдий Дуж-Душевский')} →</a>`

function hero() {
  return `<a href="#stories" class="back">← ${t('Гістарычныя сюжэты', 'Исторические сюжеты')}</a>
    <header class="ct-hero">
      <div>
        <div class="eyebrow"><span class="rule"></span><span lang="lt">Gudų veikimo centras Lietuvoje · <span class="ct-dates">1933–1940</span></span></div>
        <h1>${t('Беларускі цэнтр у Літве', 'Белорусский центр в Литве')}</h1>
        <p class="lede">${t(
          'У Каўнасе сябры Цэнтра зладзілі свята да дваццацігоддзя БНР. У Вільні яны вялі перамовы пра беларускія школы і збіралі заявы новых сяброў. Хто звязваў два гарады і як мянялася праўленне Цэнтра?',
          'В Каунасе участники Центра устроили праздник к двадцатилетию БНР. В Вильне они вели переговоры о белорусских школах и собирали заявления новых членов. Кто связывал два города и как менялось правление Центра?',
        )}</p>
        <nav aria-label="${t('Раздзелы артыкула', 'Разделы статьи')}">
          ${jump('network', t('Схема сувязяў', 'Схема связей'))}
          ${jump('kaunas', t('Каўнас', 'Каунас'))}
          ${jump('vilnius', t('Вільня', 'Вильна'))}
          ${jump('register', t('Спіс сяброў', 'Список членов'))}
          ${jump('sources', t('Архіўныя справы', 'Архивные дела'))}
        </nav>
      </div>
      <figure>
        <img src="${base}images/centre-cities.svg" alt="" width="490" height="330">
        <figcaption><div>${t('Каўнас', 'Каунас')} <span>1939-12-29</span> ${t('Вільня', 'Вильна')}</div>
          ${t('Барысовіч і Матач прыехалі на пасяджэнне праўлення.', 'Борисович и Матач приехали на заседание правления.')}
          ${link(refs.train)}
        </figcaption>
      </figure>
    </header>`
}

function chapter(c: typeof chapters[number]) {
  return `<section class="ct-chapter" id="centre-${c.id}" tabindex="-1" aria-labelledby="ct-${c.id}-title">
    <header><span class="code">${c.date}</span><h2 id="ct-${c.id}-title">${label(c.title)}</h2>
      ${c.id === 'kaunas' ? profile() : ''}
    </header>
    <div>
      ${c.id === 'kaunas' ? `<aside class="ct-statute">
        <b lang="be-Latn">«Centr Biełaruskaha Ruchu ŭ Litvie»</b>
        <p>${t(
          'Так у статуце, надрукаваным у снежні 1939 года, названы Цэнтр беларускага руху ў Літве. Таварыства ставіла за мэту гуртаваць беларусаў краіны, развіваць беларускую культуру, паляпшаць прававое і матэрыяльнае становішча людзей, збліжаць беларусаў і літоўцаў.',
          'Так в уставе, напечатанном в декабре 1939 года, назван Центр белорусского движения в Литве. Общество ставило целью объединять белорусов страны, развивать белорусскую культуру, улучшать правовое и материальное положение людей, сближать белорусов и литовцев.',
        )}</p>
        ${link(refs.aims)} · §§ 1–3
      </aside>` : ''}
      ${c.paragraphs.map(p => `<p>${label(p)}</p>`).join('')}
      <details>
        <summary>${t('Крыніцы да раздзела', 'Источники к разделу')} · ${c.sources.length}</summary>
        <ul>${c.sources.map(ref => `<li>${link(ref)}</li>`).join('')}</ul>
      </details>
    </div>
  </section>`
}

function files() {
  return `<section id="centre-sources" class="ct-chapter" tabindex="-1" aria-labelledby="ct-archive-title">
    <header><span class="code">LCVA · Vilnius</span><h2 id="ct-archive-title">${t('Дзе шукаць імёны', 'Где искать имена')}</h2></header>
    <div>
      <p>${t(
        'У апублікаваных матэрыялах пакуль няма поўнага спіса пяцідзесяці сяброў. Вопісы Літоўскага цэнтральнага дзяржаўнага архіва дазваляюць звузіць пошук да трох спраў.',
        'В доступных публикациях пока нет полного списка пятидесяти членов. Описи Литовского центрального государственного архива позволяют сузить поиск до трёх дел.',
      )}</p>
      <dl>
        <dt>${link(refs.file1)} · 1933</dt>
        <dd>${t(
          'У фондзе самога Цэнтра разам са статутам і пратаколамі захоўваюцца «звесткі пра асабовы склад». Вопіс не ўдакладняе, ці ахопліваюць яны ўсіх сяброў.',
          'В фонде самого Центра вместе с уставом и протоколами хранятся «сведения о личном составе». Опись не уточняет, охватывают ли они всех членов.',
        )} ${link(refs.list1)}</dd>
        <dt>1367/1/1989 · 1938–1939</dt>
        <dd>${t(
          'У перапісцы МУС ёсць спісы сяброў розных таварыстваў. Ці ёсць сярод іх Цэнтр, яшчэ трэба высветліць. Арыенцір для пошуку — рэгістрацыйны № 2001.',
          'В переписке МВД есть списки членов разных обществ. Входит ли в их число Центр, предстоит выяснить. Ориентир для поиска — регистрационный № 2001.',
        )} ${link(refs.list2)}</dd>
        <dt>${link(refs.file3)} · 48 ${t('аркушаў', 'листов')}</dt>
        <dd>${t(
          'Паводле спасылак у кнізе Блашчака, на аркушы 1 згадваецца пераезд, на аркушы 11 — статыстыка за 1938 год, на аркушы 12 — паведамленне пра выбары. У адкрытым доступе ўдалося прачытаць вопіс. Самі аркушы і дадаткі да паведамлення патрабуюць праверкі.',
          'По ссылкам в книге Блащака на листе 1 упомянут переезд, на листе 11 приведена статистика за 1938 год, на листе 12 находится уведомление о выборах. В открытом доступе удалось прочитать опись. Сами листы и приложения к уведомлению требуют проверки.',
        )} ${link(refs.list3)}</dd>
      </dl>
      <p class="ct-book">Tomasz Błaszczak. <a lang="pl" href="https://kamunikat.org/bialorusini-w-republice-litewskiej-blaszczak-tomasz" target="_blank" rel="noopener noreferrer">Białorusini w Republice Litewskiej 1918–1940</a>. Białystok, 2017. ${t('Старонкі', 'Страницы')} 289, 321, 323, 358.</p>
    </div>
  </section>`
}

function column(term: Term) {
  return `<div class="ct-term" data-year="${term.year}">
    <h3>${term.year} <small>${label(term.caption)}</small></h3>
    <ul>${term.entries.map(([id, post]) => `<li><button type="button" class="ct-node" data-id="${id}" data-office="${group(post)}" aria-haspopup="dialog">
      <b>${person(id)}</b><span>${label(offices[post])}</span>
    </button></li>`).join('')}</ul>
    <div class="ct-ref">${link(term.source)}</div>
  </div>`
}

function network() {
  return `<section id="centre-network" tabindex="-1" aria-labelledby="ct-net-title">
    <span class="code">1933–1940 · ${t('Схема сувязяў', 'Схема связей')}</span>
    <h2 id="ct-net-title">${t('Хто з кім працаваў', 'Кто с кем работал')}</h2>
    <p>${t(
      'Кожны слупок паказвае склад, вядомы з адной публікацыі. Лініі злучаюць згадкі адной асобы ў розныя гады. Выберы імя, каб убачыць пасады, калег і напісанне прозвішча ў крыніцы.',
      'Каждый столбец показывает состав по одной публикации. Линии соединяют упоминания одного человека в разные годы. Выбери имя, чтобы увидеть должности, коллег и написание фамилии в источнике.',
    )}</p>
    <div class="ct-tools">
      <ul class="ct-legend">
        <li data-office="board">${t('Праўленне', 'Правление')}</li>
        <li data-office="candidate">${t('Кандыдаты ў праўленне', 'Кандидаты в правление')}</li>
        <li data-office="audit">${t('Рэвізійная камісія', 'Ревизионная комиссия')}</li>
      </ul>
      <button type="button" class="ct-reset" disabled>${t('Усе сувязі', 'Все связи')} ↺</button>
    </div>
    <div class="ct-ranges" role="group" aria-label="${t('Параўнаць гады', 'Сравнить годы')}">
      ${terms.slice(0, -1).map((term, i) => `<button type="button" data-pair="${i}" aria-pressed="${i === 0}">${term.year}–${terms[i + 1].year}</button>`).join('')}
    </div>
    <div class="ct-chart" data-start="0">
      <svg class="ct-lines" aria-hidden="true" focusable="false"></svg>
      ${terms.map(column).join('')}
    </div>
    <p class="ct-caveat">${t(
      'На схеме толькі пасады ў грамадскім таварыстве. Звестак пра ўсе гады яго працы няма. Адсутнасць імя ў публікацыі не азначае выхаду з Цэнтра. Сяброўства ў ім само па сабе не сведчыць пра пасаду ў Радзе ці ўрадзе БНР.',
      'Схема показывает должности в общественной организации. Сведения есть лишь за отдельные годы. Отсутствие имени в публикации не означает выхода из Центра. Членство в нём само по себе не свидетельствует о должности в Раде или правительстве БНР.',
    )}</p>
    <dialog aria-labelledby="ct-who" class="ct-person" closedby="any"></dialog>
  </section>`
}

function note(id: Person) {
  if (id === 'duz') return profile()
  if (id === 'barys') return `${t(
    'У студзеньскай нататцы пра паездку з Матачам надрукавана B. Barysevič. У ліпені газета дае поўнае імя. Імянны паказальнік Блашчака аб’ядноўвае згадкі пра сакратара і сябра праўлення пад імем Borysowicz Wasyl.',
    'В январской заметке о поездке с Матачем напечатано B. Barysevič. В июле газета даёт полное имя. Именной указатель Блащака объединяет упоминания секретаря и члена правления под именем Borysowicz Wasyl.',
  )} ${link(refs.train)} · ${link(refs.juneNote)} · ${link(refs.index)}`
  if (id === 'jas' || id === 'jozef') return t(
    'Я. Ясінскі і Józef Jasiński, магчыма, адна асоба. У ранніх публікацыях пададзены толькі ініцыял. Пакуль запісы паказаны асобна.',
    'Я. Ясинский и Józef Jasiński, возможно, один человек. В ранних публикациях указан только инициал. Пока записи показаны отдельно.',
  )
  if (id === 'sp33' || id === 'sp38') return t(
    'У друку сустракаюцца дзве формы, М. Спірыдовічава і М. Спірыдовіч. Падстаў аб’яднаць запісы пакуль няма.',
    'В печати встречаются две формы, М. Спірыдовічава и М. Спірыдовіч. Оснований объединить записи пока нет.',
  )
  return ''
}

function detail(id: Person) {
  const hint = note(id)
  const together = {
    board: t('Разам у праўленні', 'Вместе в правлении'),
    candidate: t('Іншыя кандыдаты', 'Другие кандидаты'),
    audit: t('Разам у камісіі', 'Вместе в комиссии'),
  }
  return `<form method="dialog">
      <h2 id="ct-who" tabindex="-1" autofocus>${person(id)}</h2>
      <button aria-label="${t('Закрыць', 'Закрыть')}">×</button>
    </form>
    ${hint ? `<div class="ct-hint">${hint}</div>` : ''}
    ${terms.map(term => {
      const row = term.entries.find(([key]) => key === id)
      if (!row) return ''
      const [, post, printed] = row
      const colleagues = term.entries.filter(([key, office]) => key !== id && group(office) === group(post))
      return `<section class="ct-post">
        <h3>${term.year} · ${label(offices[post])}</h3>
        <p>${t('У крыніцы', 'В источнике')} — <i>${esc(printed)}</i></p>
        ${colleagues.length ? `<div>${together[group(post)]}</div>
          <div class="ct-peers">${colleagues.map(([key]) => `<button data-peer="${key}" type="button">${person(key)}</button>`).join('')}</div>` : ''}
        ${link(term.source)}
      </section>`
    }).join('')}`
}

// Lines follow the actual, wrapped button positions. All information is also
// available in the named buttons and the chronological record inside the dialog.
function draw(chart: HTMLElement) {
  const svg = chart.querySelector('svg')!
  const origin = chart.getBoundingClientRect()
  const columns = [...chart.querySelectorAll<HTMLElement>('.ct-term')].filter(col => col.offsetWidth)
  const paths: string[] = []
  columns.slice(1).forEach((col, i) => {
    col.querySelectorAll<HTMLButtonElement>('.ct-node').forEach(next => {
      const id = next.dataset.id!
      const prev = columns[i].querySelector<HTMLButtonElement>(`[data-id="${id}"]`)
      if (!prev) return
      const a = prev.getBoundingClientRect(), b = next.getBoundingClientRect()
      const x = a.right - origin.x, y = a.top + a.height / 2 - origin.y
      const x2 = b.left - origin.x, y2 = b.top + b.height / 2 - origin.y
      const dx = (x2 - x) * 0.58
      paths.push(`<path data-line="${id}" d="M${x},${y} C${x + dx},${y} ${x2 - dx},${y2} ${x2},${y2}"/>`)
    })
  })
  svg.innerHTML = paths.join('')
}

function bindNetwork(section: HTMLElement) {
  const chart = section.querySelector<HTMLElement>('.ct-chart')!
  const dialog = section.querySelector('dialog')!
  const reset = section.querySelector<HTMLButtonElement>('.ct-reset')!
  let selected: Person | undefined
  function highlight(active = selected) {
    reset.disabled = !selected
    chart.classList.toggle('ct-filter', !!active)
    chart.querySelectorAll<HTMLElement | SVGPathElement>('[data-id], [data-line]').forEach(node => {
      node.classList.toggle('ct-chosen', !!active && (node.dataset.id ?? node.dataset.line) === active)
    })
  }
  function redraw() {
    draw(chart)
    highlight()
  }
  function inspect(id: Person) {
    selected = id
    highlight()
    dialog.innerHTML = detail(id)
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    dialog.querySelector<HTMLElement>('#ct-who')!.focus({ preventScroll: true })
  }
  chart.querySelectorAll<HTMLButtonElement>('.ct-node').forEach(button => {
    const show = () => highlight(button.dataset.id as Person)
    button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show() })
    button.addEventListener('pointerleave', () => highlight())
    button.addEventListener('focusin', () => { if (button.matches(':focus-visible')) show() })
    button.addEventListener('focusout', () => highlight())
  })
  dialog.addEventListener('close', () => highlight())
  section.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest('button')
    if (!button) return
    const id = button.dataset.id ?? button.dataset.peer
    if (id && Object.hasOwn(names, id)) inspect(id as Person)
    else if (button === reset) {
      selected = undefined
      highlight()
      section.focus({ preventScroll: true })
    } else if (button.dataset.pair) {
      chart.dataset.start = button.dataset.pair
      section.querySelectorAll('[data-pair]').forEach(b => b.setAttribute('aria-pressed', String(b === button)))
      selected = undefined
      redraw()
    }
  })
  const observer = new ResizeObserver(redraw)
  chart.querySelectorAll('.ct-node').forEach(node => observer.observe(node))
  observer.observe(chart)
  redraw()
  return () => {
    observer.disconnect()
    if (dialog.open) dialog.close()
  }
}

export function renderCentre(view: HTMLElement, params: URLSearchParams) {
  view.innerHTML = `<article class="ct-story" id="centre-lithuania" tabindex="-1">
      ${hero()}
      ${network()}
      ${chapters.map(chapter).join('')}
      ${files()}
      <footer>
        <a href="#centre-lithuania" class="back">↑ ${t('Да пачатку', 'К началу')}</a>
        ${jump('network', t('Да схемы сувязяў', 'К схеме связей'))}
      </footer>
    </article>`
  // Repeated visits to the current chapter do not fire hashchange.
  const article = view.querySelector<HTMLElement>('.ct-story')!
  const current = params.get('part')
  if (current) article.querySelectorAll<HTMLAnchorElement>('a[href^="#centre-lithuania?part="]').forEach(a => {
    if (a.hash !== '#centre-lithuania?part=' + current) return
    a.onclick = () => {
      const target = document.getElementById('centre-' + current)
      target?.scrollIntoView()
      target?.focus({ preventScroll: true })
    }
  })
  return bindNetwork(article.querySelector('#centre-network')!)
}
