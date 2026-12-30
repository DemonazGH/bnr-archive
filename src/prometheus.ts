import story from '../data/prometheus.json'
import { records } from '../data/league.json'
import { esc, t } from './archive'
import art from './assets/prometheus.svg?url'
import './prometheus.css'

const show = (pair: string[]) => esc(t(pair[0], pair[1]))
const [archive, printed] = records.find(r => r.id === 'prometheus-1936')!.refs
const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`

function congress() {
  return `<section aria-labelledby="prom-press">
    <h2 id="prom-press" tabindex="-1">${t('Хто выступаў ад Беларусі?', 'Кто выступал от Беларуси?')}</h2>
    <p>${show(story.opening)}</p>
    <div class="prom-clips">
      ${story.press.map(s => `<figure>
        <figcaption><cite lang="${s.language}">${external(s.url, s.journal)}</cite><span>${esc(s.issue)}</span></figcaption>
        <blockquote cite="${esc(s.url)}" lang="${s.language}">${esc(s.name)}</blockquote>
        <p>${show(s.note)}</p>
      </figure>`).join('')}
    </div>
    <div class="prom-split">
      <div>
        <p>${show(story.identity)}</p>
        <a class="textlink" href="#p-P052">${t('Біяграфія Яна Станкевіча', 'Биография Яна Станкевича')} →</a>
      </div>
      <aside>
        <h3>${t('Ці меў ён мандат Рады БНР?', 'Был ли у него мандат Рады БНР?')}</h3>
        <p>${show(story.mandate)}</p>
      </aside>
    </div>
  </section>`
}

function geneva() {
  return `<section aria-labelledby="prom-geneva">
    <h2 id="prom-geneva" tabindex="-1">${t('Што дайшло да Жэневы?', 'Что дошло до Женевы?')}</h2>
    <p>${show(story.resolution)}</p>
    <p class="prom-ref">${external(printed.url, printed.label)} · ${external(story.sources.vilna, 'Życie Tatarskie · 1936 · № 8 · 184')}</p>
    <div class="prom-papers">
      <h3>${t('Два тэксты, дзве назвы Беларусі', 'Два текста, два названия Беларуси')}</h3>
      <dl>
        ${story.documents.map(d => `<div>
          <dt lang="${d.language}">${esc(d.name)}</dt>
          <dd>${show(d.note)}<small>PDF · ${esc(d.pages)}</small></dd>
        </div>`).join('')}
      </dl>
    </div>
    <ol class="prom-dates">
      ${story.timeline.map(row => `<li>
        <div><time datetime="${row.date}">${row.date}</time><small>PDF · ${esc(row.pages)}</small></div>
        <div><h3>${show(row.heading)}</h3><p>${show(row.text)}</p></div>
      </li>`).join('')}
    </ol>
    <p class="prom-ref">${external(archive.url, archive.label)}<br>
      ${t('Старонкі ў справе лічым ад вокладкі PDF.', 'Страницы дела считаем от обложки PDF.')}</p>
  </section>`
}

function sources() {
  const [pl, uk] = story.press
  return `<section class="prom-split" aria-labelledby="prom-sources">
    <div>
      <h2 id="prom-sources" tabindex="-1">${t('Дзе тэкст даклада?', 'Где текст доклада?')}</h2>
      <p>${show(story.end)}</p><p>${show(story.search)}</p>
    </div>
    <aside>
      <h3>${t('Пра друк дакладаў', 'О публикации докладов')}</h3>
      <p>${external(pl.url.split('#')[0] + '#page=60', 'Wschód · 1936 · № 2–3 · 58')}<br>
      ${external(uk.url.split('#')[0] + '#page=22', 'Тризуб · 1936 · № 23–24 · 22')}<br>
      ${external(story.sources.jakubowski, 'Biuletyn Polsko-Ukraiński · 1936 · № 28 · 286')}</p>
      <h3>${t('Пра Станкевіча', 'О Станкевиче')}</h3>
      <p>${external(story.sources.rada, 'Рада БНР · Ян Станкевіч')}<br>
      ${external(story.sources.ipsb, 'Polski słownik biograficzny · Jan Stankiewicz')}</p>
    </aside>
  </section>`
}

export function prometheus() {
  return `<article class="prom-story">
    <a class="back" href="#league">← ${t('БНР і Ліга Нацый', 'БНР и Лига Наций')}</a>
    <header>
      <div>
        <div class="eyebrow"><span class="rule"></span>${show(story.route)} · 1936</div>
        <h1>${show(story.title)}</h1>
        <p class="lede">${show(story.lead)}</p>
        <nav aria-label="${t('Раздзелы', 'Разделы')}">
          <a class="primary" href="#prometheus-1936?part=press">${t('Параўнаць сведчанні', 'Сравнить свидетельства')} ↓</a>
          <a class="textlink" href="#prometheus-1936?part=geneva">${t('Справа ў Жэневе', 'Дело в Женеве')} ↓</a>
        </nav>
      </div>
      <img src="${esc(art)}" width="600" height="360" alt="">
    </header>
    ${congress()}${geneva()}${sources()}
    <footer>
      <a class="back" href="#prometheus-1936">↑ ${t('Да пачатку', 'К началу')}</a>
      <a class="textlink" href="#vilna-1934?part=registry">${t('Як у Лізе разглядалі пратэст з Вільні', 'Как в Лиге рассматривали протест из Вильны')} · 1934 →</a>
      <a class="textlink" href="#league?id=prometheus-1936">${t('Картка рэзалюцыі', 'Карточка резолюции')} · 1936 →</a>
    </footer>
  </article>`
}
