import data from '../data/hadleuski.json'
import { pages } from '../data/memorial.json'
import { base, esc, t } from './archive'
import { bindMemorialPages } from './memorial'
import './hadleuski.css'

const show = (pair: string[]) => esc(t(pair[0], pair[1]))
const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
const jump = (part: string, label: string) =>
  `<a href="#hadleuski-1926?part=${part}">${label}</a>`

function verdict() {
  return `<dl class="hd-verdict">${data.verdict.map(v => `<div>
    <dt><span>${t('Арт.', 'Ст.')} ${v.article}</span> ${show(v.result)}</dt>
    <dd>${show(v.description)}</dd>
  </div>`).join('')}</dl>`
}

function concordat() {
  const page = pages.find(p => p.page === 6)!
  return `<aside class="hd-compare" aria-labelledby="hd-articles">
    <figure>
      <a data-leaf="6" aria-haspopup="dialog" href="${base}images/memorial-1929/6.webp">
        <img loading="lazy" src="${base}images/memorial-1929/6-sm.webp" width="${page.width}" height="${page.height}" alt="">
        <span>${t('Разгледзець старонку 6','Рассмотреть страницу 6')} ↗</span>
      </a>
      <figcaption>Biblioteka Narodowa · DŻS IK 2a</figcaption>
    </figure>
    <div><h3 id="hd-articles">${t('Дзе ў канкардаце згаданы кляштар?', 'Где в конкордате упомянут монастырь?')}</h3>
      ${data.concordat.map(p => `<p>${show(p)}</p>`).join('')}
      <a href="#memorial-1929?part=pages">${t('Усе восем старонак', 'Все восемь страниц')} →</a>
    </div>
  </aside>`
}

function chapter(c: typeof data.chapters[number]) {
  const supplementary = c.id === 'court' ? verdict() : c.id === 'geneva' ? concordat() : ''
  const body = c.body.map((p, index) =>
    `<p>${show(p)}</p>${index === (c.id === 'court' ? 0 : 1) ? supplementary : ''}`).join('')
  return `<section class="hd-row" id="hd-${c.id}" aria-labelledby="hd-${c.id}-title" tabindex="-1">
    <header><span class="code">${c.date}</span><h2 id="hd-${c.id}-title">${show(c.title)}</h2></header>
    <div class="hd-text">${body}
      ${c.note ? `<p class="hd-note">${show(c.note)}</p>` : ''}
      <details>
        <summary>${t('Крыніцы да раздзела', 'Источники к разделу')} · ${c.refs.length}</summary>
        <ul>${c.refs.map(([label, url]) => `<li>${external(url, label)}</li>`).join('')}</ul>
      </details>
    </div>
  </section>`
}

function files() {
  return `<section id="hd-files" aria-labelledby="hd-files-title" tabindex="-1">
    <div class="eyebrow"><span class="rule"></span>LCVA · Vilnius</div>
    <h2 id="hd-files-title">${t('Чатыры справы ў віленскіх вопісах', 'Четыре дела в виленских описях')}</h2>
    <div class="hd-files">${data.files.map(f => `<div>
      <h3>${f.id}<span>${show(f.name)}</span></h3>
      <p>${show(f.text)}</p>
      <div>${external('https://eais.archyvai.lt/repo-ext/view/' + f.record, t('Картка','Карточка'))}
      ${external('https://eais.archyvai.lt/repo-ext-api/inventories/attachments/' + f.inventory + '#page=' + f.page, t('Вопіс','Опись') + ' · PDF ' + f.page + (f.endPage ? '–' + f.endPage : ''))}</div>
    </div>`).join('')}</div>
    <p class="hd-note">${t('Нумар I. A. K. 387/1926 належыць апеляцыі Гадлеўскага. Копію прысуду з папер Віленскай курыі (LMAVB F318-10967) апублікавала Малгажата Мароз у 1998 годзе.', 'I. A. K. 387/1926 — номер апелляции Годлевского. Копию приговора из бумаг Виленской курии (LMAVB F318-10967) опубликовала Малгожата Мороз в 1998 году.')}
      ${external('https://kamunikat.com/bialoruskie-zeszyty-historyczne-belaruski-gistarychny-zbornik-10', 'Białoruskie Zeszyty Historyczne · 10 · 137–143')}
    </p>
  </section>`
}

export function renderHadleuski(view: HTMLElement) {
  view.innerHTML = `<article class="hd-story">
    <a class="back" href="#memorial-1929">← ${t('Віленскі мемарыял','Виленский меморандум')} · 1929</a>
    <header class="hd-hero">
      <div>
        <div class="eyebrow"><span class="rule"></span>${show(data.subtitle)} · 1924–1931</div>
        <h1>${show(data.title)}</h1>
        <p class="lede">${show(data.lead)}</p>
        <nav aria-label="${t('Раздзелы артыкула','Разделы статьи')}">
          ${jump('court', t('Прысуд','Приговор'))}
          ${jump('bell', t('Справа рэдактара','Дело редактора'))}
          ${jump('geneva', t('Ліга Нацый','Лига Наций'))}
          ${jump('files', t('Вопісы','Описи'))}
        </nav>
      </div>
      <figure>
        <img src="${base}images/hadleuski-bell.svg" width="460" height="420" alt="">
        <figcaption>${external('https://elibrary.mab.lt/server/api/core/bitstreams/012e6832-2c55-4c1b-8fa1-10cb5453bc54/content', t('Чытаць «Званіцу ў Жодзішках»','Читать «Званіцу ў Жодзішках»'))}
          <span>Krynica · № 32 · 26 VII 1925</span>
        </figcaption>
      </figure>
    </header>
    ${data.chapters.map(chapter).join('')}
    ${files()}
    <footer><a class="back" href="#hadleuski-1926">↑ ${t('Да пачатку','К началу')}</a>
      <a class="textlink" href="#league?id=deputies-review">${t('Як Ліга Нацый разглядала мемарыял','Как Лига Наций рассматривала меморандум')} →</a>
    </footer>
  </article>`
  return bindMemorialPages(view)
}
