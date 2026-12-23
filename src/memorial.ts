import data from '../data/memorial.json'
import { records } from '../data/league.json'
import { base, esc, t } from './archive'
import { unScans } from './un-scans'
import { openViewer } from './scan-viewer'
import './memorial.css'

const show = (pair: string[]) => esc(t(pair[0], pair[1]))
const refs = records.find(r => r.id === 'deputies')!.refs
const ref = (prefix: string) => refs.find(r => r.label.startsWith(prefix))!
const source = (prefix: string, label = ref(prefix).label) =>
  `<a href="${esc(ref(prefix).url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
const polona = 'Biblioteka Narodowa'
const image = (page: number, small = false) => `${base}images/memorial-1929/${page}${small ? '-sm' : ''}.webp`
const pageLink = (page: number, label: string) =>
  `<a href="${image(page)}" data-leaf="${page}" aria-haspopup="dialog">${label}</a>`

function pages() {
  return `<section id="mem-pages" tabindex="-1" aria-labelledby="mem-reader">
    <div class="mem-split">
      <div><h2 id="mem-reader">${t('Восем старонак выдання', 'Восемь страниц издания')}</h2>
      <cite lang="be">${esc(data.originalTitle)}</cite></div>
      <p>${show(data.imprint)}</p>
    </div>
    <ol class="mem-grid">${data.pages.map(p => `<li>${pageLink(p.page, `<span class="mem-paper">
      <img loading="lazy" decoding="async" src="${image(p.page, true)}" width="${p.width}" height="${p.height}" alt="">
      <span>${t('Стар.', 'Стр.')} ${p.page}</span></span>${show(p.caption)}`)}</li>`).join('')}</ol>
    <div class="mem-credit">
      <span>${source(polona)} · <span lang="pl">Domena Publiczna</span></span>
      ${source('«Мэморыял»', t('PDF на Wikimedia Commons', 'PDF на Wikimedia Commons'))}
    </div>
  </section>`
}

function petition() {
  return `<section class="mem-split" aria-labelledby="mem-bnr">
    <div>
      <h2 id="mem-bnr">${t('Як у звароце згадалі БНР', 'Как в обращении упомянули БНР')}</h2>
      <figure class="mem-quote">
        <blockquote lang="be" cite="${esc(ref(polona).url)}">«…${esc(data.quote)}»</blockquote>
        <figcaption>${pageLink(3, t('«Мэморыял», старонка 3', '«Мэморыял», страница 3'))} · ${t('правапіс выдання','орфография издания')}</figcaption>
      </figure>
      <p>${show(data.context)}</p>
      <p>${show(data.request)}</p>
      <p><a href="#hadleuski-1926">${t('Старонка 6. Чаму ў мемарыяле згадалі ксяндза Гадлеўскага?', 'Страница 6. Почему в меморандуме упомянули ксендза Годлевского?')} →</a></p>
      ${source('R2169/4/14354', t('Тэкст па-французску · кадры 74–86', 'Текст по-французски · кадры 74–86'))}
    </div>
    <aside class="mem-names">
      <h3>${t('Хто падпісаў зварот', 'Кто подписал обращение')}</h3>
      <p>${t('У Жэневе захаваўся аркуш з подпісамі. У брашуры гэтыя ж імёны надрукаваныя ў тым самым парадку.', 'В Женеве сохранился лист с подписями. В брошюре те же имена напечатаны в том же порядке.')}</p>
      <dl>${data.names.map(person => `<div><dt lang="be">${esc(person.name)}</dt><dd>${show(person.role)}</dd></div>`).join('')}</dl>
      ${pageLink(8, t('Імёны ў брашуры · старонка 8', 'Имена в брошюре · страница 8'))}
      ${unScans('R2169/4/14354/14354')}
    </aside>
  </section>`
}

function seizure() {
  return `<section id="mem-case" tabindex="-1" aria-labelledby="mem-print">
    <h2 id="mem-print">${t('Колькі старонак было ў канфіскаванай брашуры?', 'Сколько страниц было в конфискованной брошюре?')}</h2>
    <div class="mem-compare">
      <div><h3><span>16</span> ${t('паводле газеты', 'по сообщению газеты')}</h3>
        <p>${show(data.press)}</p>${source('Dziennik Wileński', 'Dziennik Wileński · № 109, s. 3')}</div>
      <div><h3><span>8</span> ${t('паводле бібліятэкі', 'по данным библиотеки')}</h3>
        <p>${show(data.register)}</p>${source('Urzędowy', 'Urzędowy Wykaz Druków · № 19, s. 424, poz. 4756')}</div>
    </div>
    <p class="mem-question">${show(data.uncertainty)} ${pageLink(8, t('Разгледзець штамп', 'Рассмотреть штамп'))}</p>
  </section>
  <section class="mem-split" aria-labelledby="mem-file">
    <div><div class="eyebrow"><span class="rule"></span>LCVA · 131/8/82</div>
      <h2 id="mem-file">${t('Віленская справа і рашэнне ў Жэневе', 'Виленское дело и решение в Женеве')}</h2>
      <p>${show(data.case)}</p>
      ${source('LCVA · 131/8 ·', t('Вопіс 8 · кадр 9, радок 82', 'Опись 8 · кадр 9, строка 82'))}
    </div>
    <ol class="mem-dates">${data.chronology.map(row => `<li>
      <h3>${show(row.date)} <small>${show(row.place)}</small></h3>
      <p>${show(row.text)}</p>${source(row.ref)}</li>`).join('')}</ol>
  </section>`
}

export function renderMemorial(view: HTMLElement) {
  const cover = data.pages[0]
  view.innerHTML = `<article class="mem-story">
    <a class="back" href="#league?id=deputies">← ${t('Правы беларусаў у Польшчы', 'Права белорусов в Польше')}</a>
    <header class="mem-head">
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('Вільня · Жэнева', 'Вильна · Женева')} / 1929–1931</div>
        <h1>${show(data.title)}</h1>
        <p class="lede">${show(data.lead)}</p>
        <nav aria-label="${t('Раздзелы', 'Разделы')}">
          <a class="primary" href="#memorial-1929?part=pages">${t('Чытаць 8 старонак', 'Читать 8 страниц')} ↓</a>
          <a class="textlink" href="#memorial-1929?part=case">${t('Адкуль у газеце 16 старонак?', 'Откуда в газете 16 страниц?')} ↓</a>
        </nav>
      </div>
      <figure>${pageLink(1, `<img src="${image(1, true)}" width="${cover.width}" height="${cover.height}" fetchpriority="high"
         alt="${t('Адкрыць тытульную старонку мемарыяла Беларускага пасольскага клуба', 'Открыть титульный лист меморандума Белорусского депутатского клуба')}">`)}
        <figcaption>${source(polona, 'Biblioteka Narodowa · DŻS IK 2a')}</figcaption>
      </figure>
    </header>
    ${pages()}${petition()}${seizure()}
    <footer><a class="back" href="#memorial-1929">↑ ${t('Да пачатку', 'К началу')}</a>
    <a class="textlink" href="#league?id=deputies-review">${t('Выснова Камітэта трох', 'Вывод Комитета трёх')} →</a></footer>
  </article>`
  return bindMemorialPages(view)
}

// Share the eight-page edition and its credit with stories that quote it.
export function bindMemorialPages(view: HTMLElement) {
  const open = (event: MouseEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-leaf]')
    if (!link || !window.HTMLDialogElement?.prototype.showModal) return
    event.preventDefault()
    const credit = source(polona)
    openViewer(data.pages.map(p => ({
      number: t('Старонка ', 'Страница ') + p.page,
      caption: t(p.caption[0], p.caption[1]), src: image(p.page),
      credit, width: p.width, height: p.height,
    })), Number(link.dataset.leaf) - 1)
  }
  view.addEventListener('click', open)
  return () => view.removeEventListener('click', open)
}
