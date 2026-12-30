import { esc, t } from './archive'
import { unScans } from './un-scans'
import passages from '../data/zacharka-passages.json'
import { mapMarkup, bindMap } from './zacharka-map'
import './zacharka.css'

const fileUrl = 'https://archives.ungeneva.org/petitions-for-the-independence-of-bielorussia'
const formsUrl =
  'https://archives.ungeneva.org/acknowledgment-of-receipt-of-correspondence-dossier-concerning-forms-to-be-used-in-acknowledging-correspondence'
const shelfmark = 'R1876/1A/39922/39922'
const local = (pair: string[]) => esc(t(pair[0], pair[1]))
const number = (n: number) => new Intl.NumberFormat('ru-RU').format(n)
const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`

function journey() {
  const prague = 'Прага'
  const geneva = t('Жэнева', 'Женева')
  const signed = t('Подпіс', 'Подпись')
  const received = t('Атрымана', 'Получено')
  return `<figure class="z-journey">
    <figcaption>${t('Архіў ААН у Жэневе', 'Архив ООН в Женеве')} <span>1932</span></figcaption>
    <svg viewBox="0 0 420 166" role="img" aria-label="${prague} · ${signed} 20.11.1932. ${geneva} · ${received} 23.11.1932.">
      <path d="M56 96 Q171 -18 363 74" stroke="#e5cda9" fill="none" stroke-width="1.8" stroke-dasharray="4 5"/>
      <path d="M196 37 l13 -4 -9 11 -1 -5 Z" fill="#e5cda9"/>
      <g stroke="#e5cda9" stroke-width="1.6" fill="none"><circle cx="56" cy="96" r="10"/><circle cx="363" cy="74" r="10"/></g>
      <g fill="#e5cda9"><circle cx="56" cy="96" r="4.3"/><circle cx="363" cy="74" r="4.3"/></g>
      <text x="0" y="52">${prague}</text><text x="420" y="38" text-anchor="end">${geneva}</text>
      <text class="z-sub" x="0" y="137">20.11 · ${signed}</text>
      <text class="z-sub" x="420" y="115" text-anchor="end">23.11 · ${received}</text>
    </svg>
    <div><span>Political · General</span><strong>${shelfmark}</strong></div>
  </figure>`
}

function chronology() {
  const steps = [
    [
      '20.11',
      '34, 36',
      t('Подпіс і пячатка', 'Подпись и печать'),
      t(
        'У канцы тэксту стаяць подпіс V. Zacharko і пячатка з выявай вершніка. Слова «Prague» у радку з датай закрэслена. Ніжэй ад рукі запісаны адрас у Модржанах пад Прагай.',
        'Под текстом стоят подпись V. Zacharko и печать с изображением всадника. Слово «Prague» в строке с датой зачёркнуто. Ниже от руки указан адрес в Модржанах под Прагой.',
      ),
    ],
    [
      '23.11',
      '4',
      t('Уваходны штамп', 'Входящий штамп'),
      t(
        'На першым аркушы мемарандума рэгістратура Лігі паставіла штамп «23 NOV 1932». Гэта дата атрымання дакумента.',
        'На первом листе меморандума регистратура Лиги поставила штамп «23 NOV 1932». Это дата поступления документа.',
      ),
    ],
    [
      '24.11',
      '1',
      t('Палітычная секцыя', 'Политическая секция'),
      t(
        'Першы запіс на вокладцы паказвае, у які аддзел перадалі справу. Яе зарэгістравалі ў секцыі 1A пад нумарам 39922.',
        'Первая запись на обложке показывает, куда передали дело. Его зарегистрировали в секции 1A под номером 39922.',
      ),
    ],
    [
      '03.12',
      '3, 5',
      t('Як адказаць?', 'Как ответить?'),
      t(
        'У службовай запісцы ад 3 снежня супрацоўнік Сакратарыята пагадзіўся з прапановай даслаць пацвярджэнне атрымання паводле формы A.',
        'В записке от 3 декабря сотрудник Секретариата согласился с предложением отправить подтверждение получения по форме A.',
      ),
    ],
  ]
  return `<ol class="z-steps">${steps
    .map(
      ([date, pages, title, body]) =>
        `<li><b>${date}</b><h3>${title}</h3><p>${body}</p><small>PDF · ${t('стар.', 'с.')} ${pages}</small></li>`,
    )
    .join('')}</ol>`
}

function registryForms() {
  return `<section class="z-chapter z-forms" aria-labelledby="z-form-a">
    <h2 tabindex="-1" id="z-form-a">${t('Што азначала Form A?', 'Что означала Form A?')}</h2>
    <p class="z-intro">${t(
      'Form A — пацвярджэнне атрымання звароту. У асобнай справе Лігі Нацый захаваліся два ўзоры бланкаў і інструкцыя для рэгістратуры.',
      'Form A — подтверждение получения обращения. В отдельном деле Лиги Наций сохранились два образца бланков и инструкция для регистратуры.',
    )}</p>
    <div class="z-form-pair">
      <figure class="z-form-sheet">
        <figcaption>${t('Тэкставая рэканструкцыя ўзору', 'Текстовая реконструкция образца')} · PDF 15</figcaption>
        <blockquote lang="en" cite="${formsUrl}">
          <div>Form A.</div>
          <p>LEAGUE OF NATIONS.<br>Registry</p>
          <p>No. ……………</p>
          <p>The Registry of the Secretariat of the League of Nations has the honour to acknowledge the receipt of M……………’s communication dated ……………</p>
          <div>GENEVA, the …… of ……</div>
        </blockquote>
        <small>${t('Пераклад асноўнага тэксту', 'Перевод основного текста')}</small>
        <p>${t(
          'Рэгістратура Сакратарыята Лігі Нацый мае гонар пацвердзіць атрыманне звароту спадара … ад …',
          'Регистратура Секретариата Лиги Наций имеет честь подтвердить получение обращения господина … от …',
        )}</p>
      </figure>
      <div>
        <h3>${t('Як выбіралі бланк', 'Как выбирали бланк')}</h3>
        <p>${t(
          '9 сакавіка 1927 года генеральны сакратар выдаў цыркуляр № 11. Калі секцыя даручала рэгістратуры пацвердзіць атрыманне ліста і не ўказвала, які бланк узяць, рэгістратура мусіла выбраць Form A (п. 2, PDF 10).',
          '9 марта 1927 года генеральный секретарь издал циркуляр № 11. Если секция поручала регистратуре подтвердить получение письма и не указывала, какой бланк взять, регистратура должна была выбрать Form A (п. 2, PDF 10).',
        )}</p>
        <p>${t(
          'У французскім узоры Form B (PDF 16) ёсць дадатковая фраза пра тое, што пытанне выходзіць за межы дзейнасці Сакратарыята. У тэксце Form A такой фразы няма.',
          'Во французском образце Form B (PDF 16) есть дополнительная фраза о том, что вопрос выходит за пределы деятельности Секретариата. В тексте Form A такой фразы нет.',
        )}</p>
        <h3>${t('Як выглядаў бланк у 1932 годзе?', 'Как выглядел бланк в 1932 году?')}</h3>
        <p>${t(
          'У запісцы ад 22 сакавіка 1927 года (PDF 7) ухвалілі прапанову прыбраць з бланкаў надпісы «Form A» і «Form B». Як выглядаў асобнік, які адправілі Захарку, невядома.',
          'В записке от 22 марта 1927 года (PDF 7) одобрили предложение убрать с бланков надписи «Form A» и «Form B». Как выглядел экземпляр, который отправили Захарке, неизвестно.',
        )}</p>
        <small>R1458/29/16250/16250 · Scope ID 227175</small><br>
        ${external(formsUrl, t('Узоры бланкаў у архіве ААН', 'Образцы бланков в архиве ООН'))}
      </div>
    </div>
    ${unScans('R1458/29/16250/16250')}
  </section>`
}

function reading() {
  const labels = [
    t('Мэта', 'Цель'),
    t('Тэрыторыя', 'Территория'),
    t('Незалежнасць', 'Независимость'),
    t('Вільня', 'Вильна'),
    t('Школы', 'Школы'),
  ]
  return `<div class="z-index" role="group" aria-label="${t('Выбраць фрагмент', 'Выбрать фрагмент')}">
    ${passages.map((_, i) => `<button type="button" data-zpart="${i}" aria-pressed="${i === 0}" aria-controls="z-fragments">${labels[i]}</button>`).join('')}
  </div>
  <div id="z-fragments" aria-live="polite">
    ${passages
      .map(
        (p, i) => `<section class="z-passage" ${i ? 'hidden' : ''}>
     <header><h3>${local(p.title)}</h3><small>PDF · ${t('стар.', 'с.')} ${p.page}</small></header>
     <div><blockquote lang="fr"><span>Français</span>${esc(p.fr)}</blockquote>
       <blockquote><span>${t('Па-беларуску', 'По-русски')}</span>${local(p.text)}</blockquote></div>
     ${
       i === 3
         ? `<p>${t(
             'У працяг гэтага пункта Захарка прапануе пачаць з Заходняй Беларусі ў складзе Польшчы. Паводле яго падлікаў, там жылі 4 458 700 чалавек на плошчы 101 990 км².',
             'Далее в этом пункте Захарка предлагает начать с Западной Беларуси в составе Польши. По его подсчётам, на этой территории площадью 101 990 км² жили 4 458 700 человек.',
           )}</p>`
         : ''
     }
    </section>`,
      )
      .join('')}
  </div>
  <p class="z-note">${t(
    'Пяць урыўкаў з французскай машынапіснай версіі. Прабелы, дыякрытыка і пунктуацыя ўпарадкаваныя. Прапускі ўнутры цытат пазначаныя […].',
    'Пять фрагментов французской машинописи. Пробелы, диакритика и пунктуация упорядочены. Пропуски внутри цитат обозначены знаком […].',
  )}</p>`
}

function estimates() {
  // Memorandum, typescript p. 10 (scan 14). These are the author's own estimates.
  const rows: [string, number, number][] = [
    [t('Польшча', 'Польша'), 101990, 4458700],
    [t('Літва', 'Литва'), 5433, 231000],
    [t('Латвія', 'Латвия'), 11870, 494000],
    [t('Беларуская ССР', 'Белорусская ССР'), 113115, 5246400],
    [t('Расія', 'Россия'), 183039, 6479200],
  ]
  const totals = [rows.reduce((sum, row) => sum + row[1], 0), rows.reduce((sum, row) => sum + row[2], 0)]
  function cell(n: number, i: number) {
    const pct = (100 * n) / totals[i]
    return `<td>${number(n)} <span>${pct.toFixed(1).replace('.', ',')} %</span><i style="--pct:${pct}%" aria-hidden="true"></i></td>`
  }
  return `<table class="z-table">
    <caption>${t('Тэрыторыя і насельніцтва паводле Захаркі', 'Территория и население по оценке Захарки')}</caption>
    <thead><tr><th scope="col">${t('У складзе', 'В составе')}</th><th scope="col">${t('Плошча, км²', 'Площадь, км²')}</th><th scope="col">${t('Насельніцтва', 'Население')}</th></tr></thead>
    <tbody>${rows.map(([title, a, b]) => `<tr><th scope="row">${title}</th>${cell(a, 0)}${cell(b, 1)}</tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">${t('Усяго', 'Всего')}</th>${totals.map((n) => `<td>${number(n)}</td>`).join('')}</tr></tfoot>
  </table>`
}

export function renderZacharka(view: HTMLElement) {
  const part = view.querySelector<HTMLButtonElement>('[data-zpart][aria-pressed="true"]')?.dataset.zpart
  const city = view.querySelector<HTMLSelectElement>('[data-zpick]')?.value
  const parts = ['z-trail', 'z-form-a', 'z-quotes', 'z-geography', 'z-notes']
  const nav = [
    t('Храналогія', 'Хронология'),
    'Form A',
    t('Чытаць фрагменты', 'Читать фрагменты'),
    t('Карта і лічбы', 'Карта и цифры'),
    t('Крыніцы', 'Источники'),
  ]
  view.innerHTML = `<article class="z-story">
    <a class="back" href="#league?id=presidium-1932">← ${t('Ліга Нацый', 'Лига Наций')}</a>
    <header class="z-hero">
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('20 лістапада 1932 года', '20 ноября 1932 года')}</div>
        <h1>${t('Мемарандум Васіля Захаркі ў Лігу Нацый', 'Меморандум Василия Захарки в Лигу Наций')}</h1>
        <p>${t(
          'Старшыня Рады БНР прасіў дапамагчы стварыць незалежную беларускую дзяржаву. Праз тры дні яго зварот зарэгістравалі ў Жэневе.',
          'Председатель Рады БНР просил помочь создать независимое белорусское государство. Через три дня его обращение зарегистрировали в Женеве.',
        )}</p>
        <a class="textlink" href="#p-P010">${t('Хто такі Васіль Захарка', 'Кто такой Василий Захарка')} →</a>
      </div>
      ${journey()}
    </header>
    <div class="z-skip" role="group" aria-label="${t('Раздзелы сюжэта', 'Разделы сюжета')}">
     ${parts.map((part, i) => `<button type="button" data-zjump="${part}">${nav[i]} ↓</button>`).join('')}
    </div>
    <section class="z-chapter">
      <h2 tabindex="-1" id="z-trail">${t('Што адбылося ў Жэневе', 'Что произошло в Женеве')}</h2>
      ${chronology()}
      <aside class="z-reply">
        <div><small>${t('Пазнака на палях', 'Пометка на полях')} · PDF 3</small>
        <strong lang="en">Form. A Sent.</strong><span>${t('Форма A адпраўленая', 'Форма A отправлена')}</span></div>
        <div><p>${t('Аўтар запіскі лічыў, што Захарка звяртаецца як прадстаўнік народа, які дамагаецца дзяржаўнасці. Ён спаслаўся на старонку 29 мемарандума і прапанаваў разглядаць зварот па-за працэдурай петыцый нацыянальных меншасцяў.', 'Автор записки считал, что обращение выходит за рамки петиции национального меньшинства. Он сослался на страницу 29 меморандума, где Захарка отстаивал право белорусов на собственное государство.')}</p>
        <p>${t('Пазнака сведчыць пра адпраўку пацвярджэння. Копіі формы ў справе няма. Калі яе адправілі і ці атрымаў яе Захарка, невядома. Рашэння Лігі па сутнасці звароту ў справе не выяўлена.', 'Пометка свидетельствует об отправке подтверждения. Копии формы в деле нет. Когда её отправили и получил ли её Захарка, неизвестно. Решения Лиги по существу обращения в деле не найдено.')}</p></div>
      </aside>
      ${unScans(shelfmark)}
    </section>
    ${registryForms()}
    <section class="z-chapter">
      <h2 tabindex="-1" id="z-quotes">${t('Пра што прасіў Захарка', 'О чём просил Захарка')}</h2>
      <p class="z-intro">${t('Калі адразу аб’яднаць усе землі немагчыма, Захарка прапаноўваў пачаць з Заходняй Беларусі са сталіцай у Вільні. Ён таксама прасіў накіраваць у Польшчу сталага міжнароднага прадстаўніка для нагляду за выкананнем абавязацельстваў перад меншасцямі і абараніць беларускія школы.', 'Если объединить все земли сразу невозможно, Захарка предлагал начать с Западной Беларуси со столицей в Вильне. Он также просил направить в Польшу постоянного международного представителя для наблюдения за соблюдением прав меньшинств и защитить белорусские школы.')}</p>
      ${reading()}
    </section>
    <section class="z-chapter">
      <h2 tabindex="-1" id="z-geography">${t('Беларусь на карце Захаркі', 'Беларусь на карте Захарки')}</h2>
      <p class="z-intro">${t('На дзясятай старонцы мемарандума (PDF 14) надрукаваная карта. Выберы горад, каб убачыць, як ён звязаны з тэкстам. На схеме паказаныя асобныя гарады з карты. Лічбы адлюстроўваюць погляд аўтара ў 1932 годзе.', 'На десятой странице меморандума (PDF 14) напечатана карта. Выбери город, чтобы увидеть его связь с текстом. На схеме отмечены отдельные города с карты. Цифры отражают представления автора в 1932 году.')}</p>
      ${mapMarkup()}
      ${estimates()}
      <p class="z-note">${t('Захарка апісваў тэрыторыю, якую лічыў этнаграфічна беларускай. Долі разлічаныя паводле яго лічбаў і акругленыя да дзясятай працэнта.', 'Захарка описывал территорию, которую считал этнографически белорусской. Доли рассчитаны по его цифрам и округлены до десятой доли процента.')}</p>
    </section>
    <section class="z-chapter z-notes">
     <div><h2 tabindex="-1" id="z-notes">${t('Як знайсці арыгінал', 'Как найти оригинал')}</h2>
      <p><b>United Nations Archives at Geneva</b><br><span lang="en">Petitions for the independence of Bielorussia.</span><br>${shelfmark} · Scope ID 228433</p>
      <p>${t('У справе 37 старонак. Французскі тэкст мемарандума пачынаецца на с. 4 PDF і працягваецца на с. 6–34. Паміж імі падшытая запіска.', 'В деле 37 страниц. Французский текст меморандума начинается на с. 4 PDF и продолжается на с. 6–34. Между ними подшита записка.')}</p>
      ${external(fileUrl, t('Адкрыць справу ў архіве ААН', 'Открыть дело в архиве ООН'))}
     </div>
     <div><h2>${t('Што засталося ў Рызе?', 'Что осталось в Риге?')}</h2>
     <p>${t('Паводле гісторыка Юрыя Грыбоўскага, у снежні Захарка перадаў асобнік беларускаму таварыству ў Латвіі. Даследчык згадвае Прэзідыум Рады. У жэнеўскім тэксце названы старшыня Рады. Каб параўнаць рэдакцыі, патрэбны рыжскі асобнік.', 'По данным историка Юрия Грибовского, в декабре Захарка передал экземпляр белорусскому обществу в Латвии. Историк упоминает Президиум Рады. В женевском тексте указан председатель Рады. Для сравнения редакций нужен рижский экземпляр.')}</p>
      ${external('https://www.belhistory.eu/archives/6471', t('Артыкул, заўвагі 70–71', 'Статья, примечания 70–71'))}
      <a href="#wanted?id=memorial-1932">${t('Дапамагчы ў пошуку', 'Помочь в поиске')} →</a>
     </div>
    </section>
    <footer class="z-related">
     <a href="#zacharka-1928">${t('Форма A ў справе 1928 года', 'Форма A в деле 1928 года')} →</a>
     <a href="#event-E127">${t('Падзея ў храналогіі', 'Событие в хронологии')} →</a>
     <a href="#atlas?era=1928&amp;episode=zacharka-memorandum">${t('Захарка ў атласе', 'Захарка в атласе')} →</a>
     <a href="#documents?id=presidium-1932">${t('Запіс у каталогу', 'Запись в каталоге')} →</a>
    </footer>
  </article>`
  const story = view.querySelector<HTMLElement>('.z-story')!
  bindMap(story, city)
  const buttons = story.querySelectorAll<HTMLButtonElement>('[data-zpart]')
  const fragments = story.querySelectorAll<HTMLElement>('.z-passage')
  function choose(i: number) {
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    fragments.forEach((f, j) => (f.hidden = i !== j))
  }
  buttons.forEach((button, i) => {
    button.onclick = () => choose(i)
  })
  if (part) choose(Number(part))
  story.querySelectorAll<HTMLButtonElement>('[data-zjump]').forEach((b) => {
    b.onclick = () => {
      const target = story.querySelector<HTMLElement>('#' + b.dataset.zjump)!
      const hash = b.dataset.zjump === 'z-form-a' ? '#zacharka-1932?part=form-a' : '#zacharka-1932'
      if (location.hash !== hash) {
        history.replaceState(null, '', hash)
        document.querySelector('#proposal')?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(hash.slice(1)))
      }
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
  })
}
