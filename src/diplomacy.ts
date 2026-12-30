import { esc, t } from './archive'
import prague from '../data/prague-1919.json'
import ladnov from '../data/ladnov-1920.json'
import './diplomacy.css'

const label = (p: string[]) => esc(t(p[0], p[1]))
const external = (url: string, title: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`
const doc = ([number, page]: number[]) => external('https://knihi-online.com/assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.pdf#page=' + page, '№ ' + number)
const link = (href: string, text: string) => `<a href="${esc(href)}">${text} →</a>`
const prose = (paragraphs: string[][]) => paragraphs.map(p => `<p>${label(p)}</p>`).join('')
const option = (id: string, text: string) =>
  `<button type="button" aria-controls="dp-detail" data-id="${id}">${text}</button>`

function network() {
  return `<section id="dp-choice" tabindex="-1">
    <h2>${t('Адно паведамленне, пяць гарадоў', 'Одно сообщение, пять городов')}</h2>
    <p>${t('5 лютага 1920 года Луцкевіч прасіў Вяршыніна паведаміць пра забарону на выезд з Польшчы. Выберы горад, каб прачытаць дакумент.', '5 февраля 1920 года Луцкевич просил Вершинина сообщить о запрете на выезд из Польши. Выбери город, чтобы прочитать документ.')}</p>
    <div class="dp-grid">
      <div class="dp-sheet">
        <div class="dp-plot" role="group" aria-label="${t('Перапіска', 'Переписка')}">
          <svg aria-hidden="true" viewBox="0 0 500 340">
            <path data-leg="warsaw" d="M250 48 V119 m-7 -8 7 8 7 -8"/>
            <g stroke-dasharray="7 5">
              <path data-leg="berlin" d="M250 155 V192 Q250 213 225 213 H110 Q85 213 85 233 V260"/>
              <path data-leg="riga" d="M250 155 V260"/>
              <path data-leg="paris" d="M250 155 V192 Q250 213 275 213 H390 Q415 213 415 233 V260"/>
            </g>
            ${[85,250,415].map(x => `<path d="M${x-7} 252 l7 8 7 -8"/>`).join('')}
          </svg>
          ${prague.nodes.map(n => option(n.id, label(n.city))).join('')}
        </div>
        <div class="dp-key"><span>${t('Ліст № 63', 'Письмо № 63')}</span>
          <span>${t('Даручана перадаць. Дастаўка не пацверджана', 'Поручено передать. Доставка не подтверждена')}</span></div>
      </div>
      <div id="dp-detail" aria-live="polite" aria-atomic="true"></div>
    </div>
    <p><a class="textlink" href="#mail-1920">${t('Параўнаць ліст і тэлеграмы на карце','Сравнить письмо и телеграммы на карте')} →</a></p>
    <small>${t('Схема паводле ліста ад 5 лютага', 'Схема по письму от 5 февраля')} · LCVA 582/2/30 · 22 · ${doc([1824,682])}</small>
  </section>`
}

function pay() {
  const sums = [['1919-11-25','900',548],['1920-01-01','1 500',549],['1920-02-01','1 700',674]] as const
  return `<aside class="dp-pay"><h3>${t('Колькі крон у месяц?', 'Сколько крон в месяц?')}</h3>
    <div>${sums.map(([day, amount, page]) => `<div><time>${day}</time><strong>${amount}</strong>${doc([page === 674 ? 1804 : 1516,page])}</div>`).join('')}</div>
    <small>${t('Пра 900 крон Вяршынін піша як пра свой заробак. Наступныя дзве сумы яму прызначылі. Ці выплацілі іх, з гэтых дакументаў невядома.', 'О 900 кронах Вершинин пишет как о своём заработке. Следующие две суммы ему назначили. Выплатили ли их, из этих документов неизвестно.')}</small></aside>`
}

function pragueStory() {
  return network() + `<div class="dp-body">${prague.chapters.map((c,i) =>
    `<section><h2>${label(c.title)}</h2>${prose(c.paragraphs)}
      <small>Архівы БНР · ${c.refs.map(doc).join(' · ')}</small></section>${i === 0 ? pay() : ''}`).join('')}
    <h3>${t('Справы ў архіве Літвы', 'Дела в архиве Литвы')}</h3>
    <div class="dp-links">${[['30','313460542'],['39','313460550'],['48','313460609']].map(([n,id]) =>
      external('https://eais.archyvai.lt/repo-ext/view/' + id,'LCVA 582/2/' + n)).join('')}</div>
    <footer>${link('#p-P032',t('Сцяпан Некрашэвіч', 'Степан Некрашевич'))}
      ${link('#rada-1919',t('Два ўрады БНР', 'Два правительства БНР'))}
      ${link('#ladnov-1920',label(ladnov.title))}</footer></div>`
}

function genevaStory() {
  return `<figure class="dp-quote">
      <figcaption>Bulletin de l’Esthonie · Paris · № 14 · 1920 · p. 52–53</figcaption>
      <blockquote lang="fr" cite="${esc(ladnov.sources[0].url)}">«${esc(ladnov.quote)}»</blockquote>
      ${label(ladnov.translation)}
    </figure>
    <div class="dp-body"><p>${label(ladnov.returnNote)}</p>
      <small>${external(ladnov.letter, 'LCVA 582/1/45 · 86 · № 2542')} · ${link('#geneva-1920?step=3',t('Запіс ад 11 снежня','Запись от 11 декабря'))}</small>
    </div>
    <section id="dp-choice" class="dp-body" tabindex="-1">
      <h2>${t('Тры крыніцы пра адну вячэру', 'Три источника об одном ужине')}</h2>
      <div class="dp-options" role="group" aria-label="${t('Крыніцы', 'Источники')}">
        ${ladnov.sources.map(s => option(s.key,label(s.title))).join('')}
      </div>
      <div id="dp-detail" aria-live="polite" aria-atomic="true"></div>
    </section>
    <div class="dp-body">
      <h2>${t('Ад рэстарана да Сакратарыята', 'От ресторана до Секретариата')}</h2>
      <ol class="dp-days">${ladnov.days.map((p,i) => `<li><a href="#geneva-1920?step=${i+4}"><time>1920-12-${i+14}</time><span>${label(p)}</span> →</a></li>`).join('')}</ol>
      <h2>${t('Каго чакалі ў Жэневе годам раней?', 'Кого ждали в Женеве годом раньше?')}</h2>
      ${ladnov.context.map((p,i) => `<p>${label(p)}</p><small>${[
        'Архівы БНР · ' + doc([1558,562]) + ' · ' + doc([1575,575]),
        external('https://www.m-hrushevsky.name/uk/Publicistics/1920/V1jDelegaciji/10.html','М. Грушевський, В першій делегації') + ' · ' + external('https://www.dodis.ch/res/doc/SdD3-2.pdf#page=17','F. Läser · n. 101'),
        external('https://archives-etat-ge.ch/wp-content/uploads/2023/06/site_archives/files/imce/pdf/rapports_activites/2020_rapport_annuel_public_vf_copie.pdf#page=44','Archives d’État de Genève · Archives privées 13')
      ][i]}</small>`).join('')}
      <footer>${link('#p-P031',t('Яўген Ладноў','Евгений Ладнов'))}
        ${link('#p-P006',t('Вацлаў Ластоўскі','Вацлав Ластовский'))}
        ${link('#geneva-1920',t('Паўтары гадзіны ў Лізе Нацый','Полтора часа в Лиге Наций'))}
        ${link('#prague-1919',label(prague.title))}</footer>
    </div>`
}

function cityDetail(id: string) {
  const n = prague.nodes.find(n => n.id === id)!
  const caption = id === 'prague' ? t('Прызначэнне ў храналогіі', 'Назначение в хронологии')
    : id === 'berlin' ? t('Леанід Баркоў', 'Леонид Барков') : t('Біяграфія', 'Биография')
  return `<small>${n.date} · ${label(n.kind)}</small><h3>${label(n.person)}</h3><p>${label(n.note)}</p>
    <small>LCVA 582/2/${esc(n.ref)} · ${doc([n.doc,n.page])}</small>${link(n.href,caption)}`
}

function sourceDetail(id: string) {
  const s = ladnov.sources.find(s => s.key === id)!
  return `<p>${label(s.text)}</p>${external(s.url,s.source)}`
}

export function renderDiplomacy(view: HTMLElement, key: 'prague-1919' | 'ladnov-1920', params: URLSearchParams) {
  const isPrague = key === 'prague-1919'
  const param = isPrague ? 'city' : 'source'
  const story = isPrague ? prague : ladnov
  view.innerHTML = `<article class="dp">
    <a class="back" href="#stories">← ${t('Сюжэты', 'Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${t('Дыпламатыя', 'Дипломатия')} · ${isPrague ? '1919–1920' : '1920-12-14'}</div>
    <h1>${label(story.title)}</h1><p class="lede">${label(story.intro)}</p>
    ${isPrague ? pragueStory() : genevaStory()}</article>`
  const buttons = Array.from(view.querySelectorAll<HTMLButtonElement>('#dp-choice button'))
  const detail = view.querySelector<HTMLElement>('#dp-detail')!
  function select(button: HTMLButtonElement, update = false) {
    const id = button.dataset.id!
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b === button)))
    view.querySelectorAll<SVGElement>('[data-leg]').forEach(p => p.classList.toggle('dp-active',p.dataset.leg === id))
    detail.innerHTML = isPrague ? cityDetail(id) : sourceDetail(id)
    if (update) history.replaceState(history.state, '', `#${key}?${param}=${id}`)
  }
  buttons.forEach(b => b.onclick = () => select(b, true))
  select(buttons.find(b => b.dataset.id === params.get(param)) ?? buttons[0])
}
