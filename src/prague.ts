import data from '../data/prague.json'
import { records } from '../data/league.json'
import { esc, t } from './archive'
import { unScans } from './un-scans'
import routeArt from './assets/prague-geneva.svg?url'
import './prague.css'

type Chapter = (typeof data.chapters)[number]
const show = (pair: string[]) => esc(t(pair[0], pair[1]))
const jump = (c: Chapter) => `#prague-1931?part=${c.part}`

function source(c: Chapter) {
  const code = `R2170/4/${c.file}/14354`
  const record = records.find((r) => r.id === c.record)!
  const ref = record.refs.find((r) => r.label.startsWith(code + ' '))!
  return `<aside class="pg-file">
    <div class="code">${t('Архіў ААН у Жэневе', 'Архив ООН в Женеве')}</div>
    <a class="pg-id" href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${code} ↗</a>
    <dl>${c.leaves.map(([page, be, ru]) =>
      `<div><dt>${esc(t(be, ru))}</dt><dd>${esc(page)}</dd></div>`).join('')}</dl>
    <p>${t('Старонкі PDF ад вокладкі', 'Страницы PDF от обложки')}</p>
    <a class="textlink" href="#league?id=${c.record}">${t('Картка ў раздзеле Лігі', 'Карточка в разделе Лиги')} →</a>
  </aside>`
}

function chapter(c: Chapter) {
  return `<section class="pg-entry" aria-labelledby="prague-${c.part}">
    <div class="pg-text">
      <a class="pg-date" href="${jump(c)}">${show(c.date)}</a>
      <h2 tabindex="-1" id="prague-${c.part}">${show(c.heading)}</h2>
      ${c.body.map(p => `<p>${show(p)}</p>`).join('')}
      ${c.excerpt && c.caption ? `<figure class="pg-excerpt">
        <p${c.part === 'august' ? ' lang="be"' : ''}>${show(c.excerpt)}</p>
        <figcaption>${show(c.caption)}</figcaption></figure>` : ''}
      <p>${show(c.result)}</p>
      ${c.part === 'august' ? `<a class="textlink" href="#league?id=deputies-review">${t('Чым скончылася справа парламентарыяў', 'Чем закончилось дело парламентариев')} →</a>` : ''}
      <details><summary>${show(c.check)}</summary><p>${show(c.note)}</p></details>
    </div>
    ${source(c)}
    ${unScans(`R2170/4/${c.file}/14354`)}
  </section>`
}

export function prague() {
  return `<article class="pg-story">
    <a class="back" href="#league">← ${t('БНР і Ліга Нацый', 'БНР и Лига Наций')}</a>
    <header class="pg-head">
      <div>
        <div class="eyebrow">${show(data.subtitle)} · 1931–1932</div>
        <h1>${show(data.title)}</h1>
        <p class="lede">${show(data.lead)}</p>
      </div>
      <img src="${esc(routeArt)}" width="600" height="315" alt="">
    </header>
    <nav class="pg-track" aria-label="${t('Ход справы', 'Ход дела')}">
      ${data.chapters.map(c => `<a href="${jump(c)}">
        <span>${show(c.date)}</span><b>${show(c.step)}</b>
        <small>${t('Справа', 'Дело')} ${c.file} ↓</small></a>`).join('')}
    </nav>
    ${data.chapters.map(chapter).join('')}
    <footer class="pg-foot">
      <h2>${t('Крыніцы і далейшы пошук', 'Источники и дальнейший поиск')}</h2>
      <p>United Nations Archives Geneva · League of Nations Secretariat · Minorities · R2170.
        ${t('Спасылкі ў кожным раздзеле вядуць да вопісаў спраў. У назвах файлаў дзве апошнія групы лічбаў памяняныя месцамі.',
            'Ссылки в каждом разделе ведут к описаниям дел. В именах файлов две последние группы цифр стоят в обратном порядке.')}</p>
      <p>${t('Для параўнання', 'Для сравнения')} ·
        <a href="https://pawet.net/files/hadavik8.pdf#page=198" target="_blank" rel="noopener noreferrer">«Гадавік» № 8, 2022 · с. 197–225 ↗</a> ·
        <a href="https://elibrary.mab.lt/items/7f6f125c-4eeb-42ef-8b15-c9b6de2f9bd5" target="_blank" rel="noopener noreferrer" lang="pl">Kurjer Wileński, 31.05.1931, nr 124, s. 2 ↗</a></p>
      <a class="textlink" href="#wanted?id=prague-date">${t('Шукаем варшаўскія асобнікі · AAN, MSZ 2273', 'Ищем варшавские экземпляры · AAN, MSZ 2273')} →</a>
      <div class="pg-next"><a class="back" href="#prague-1931">↑ ${t('Да пачатку', 'К началу')}</a>
      <a class="textlink" href="#zacharka-1932">${t('Далей · Мемарандум Захаркі', 'Дальше · Меморандум Захарки')} →</a></div>
    </footer>
  </article>`
}
