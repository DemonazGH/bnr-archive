import data from '../data/vilna.json'
import { records } from '../data/league.json'
import { base, esc, t } from './archive'
import routeArt from './assets/vilna-geneva.svg?url'
import './vilna.css'

const show = (pair: string[]) => esc(t(pair[0], pair[1]))
const lines = (block: string[]) => block.map(esc).join('<br>')
const original = records.find(r => r.id === 'vilna-1934')!.refs[0].url
const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`

function history() {
  return `<section class="vn-intro" aria-labelledby="vilna-argument">
    <div>
      <h2 tabindex="-1" id="vilna-argument">${t('Чаму ў лісце згадалі Раду БНР?', 'Почему в письме упомянули Раду БНР?')}</h2>
      ${data.intro.map(p => `<p>${show(p)}</p>`).join('')}
      <a class="textlink" href="#event-E010">${t('Акт 25 сакавіка 1918 года', 'Акт 25 марта 1918 года')} →</a>
    </div>
    <aside aria-labelledby="vilna-signers">
      <div class="eyebrow">PDF 34 · XXVI</div>
      <h2 tabindex="-1" id="vilna-signers">${t('Пяць подпісаў', 'Пять подписей')}</h2>
      <dl>${data.signers.map(person => `<div><dt lang="be">${esc(person.name)}</dt><dd>${show(person.role)}</dd></div>`).join('')}</dl>
      <p>${show(data.attribution)}</p>
      <a class="textlink" href="#vilna-1934?part=sources">${t('Крыніцы і розначытанні', 'Источники и разночтения')} ↓</a>
    </aside>
  </section>`
}

function timeline() {
  return `<section class="vn-timeline" aria-labelledby="vilna-registry">
    <div>
      <div class="eyebrow">${t('Верасень — кастрычнік', 'Сентябрь — октябрь')} 1934</div>
      <h2 tabindex="-1" id="vilna-registry">${t('Як у Жэневе вырашалі, ці адказваць', 'Как в Женеве решали, отвечать ли на письмо')}</h2>
      <a class="textlink" href="#zacharka-1932?part=form-a">${t('Як выглядала форма A', 'Как выглядела форма A')} →</a>
    </div>
    <ol>${data.timeline.map(step => `<li>
      <div class="vn-date"><time datetime="${step.date}">${step.date.slice(5).split('-').reverse().join('.')}</time>
        <span>PDF ${esc(step.pages)}</span></div>
      <div><h3>${show(step.title)}</h3>
        ${step.original ? `<blockquote lang="en" cite="${esc(original)}">${esc(step.original)}</blockquote>` : ''}
        <p>${show(step.body)}</p></div>
    </li>`).join('')}</ol>
    <p class="vn-result">${show(data.result)}</p>
  </section>`
}

function translation() {
  const doc = data.translation
  return `<section class="vn-translation" aria-labelledby="vilna-translation">
    <div class="eyebrow">XXVI · PDF 32–34</div>
    <h2 tabindex="-1" id="vilna-translation">${t('Ліст да старшыні XV сесіі Лігі Нацый', 'Письмо председателю XV сессии Лиги Наций')}</h2>
    <div class="vn-actions">
      <strong>${t('Поўны пераклад з французскай мовы', 'Полный перевод с французского на белорусский')}</strong>
      <a class="textlink" href="${base}documents/vilna-1934-be.pdf" download>${t('Спампаваць пераклад', 'Скачать перевод')} · PDF ↓</a>
    </div>
    <p class="vn-ed">${t('Лічбы і ацэнкі ў тэксце належаць аўтарам ліста. Назва і адрас камітэта на бланку пададзены па-беларуску, затым паўтораны па-французску. Поле нумара не запоўнена. У квадратных дужках пазначаныя месцы подпісаў.',
    'Цифры и оценки в тексте принадлежат авторам письма. Название и адрес комитета на бланке даны по-белорусски, затем повторены по-французски. Поле номера не заполнено. В квадратных скобках отмечены места подписей.')}</p>
    <blockquote lang="be" class="vn-letter" cite="${esc(original)}">
      <div class="vn-address"><p>${lines(doc.letterhead)}</p><p>${lines(doc.date)}</p></div>
      <div class="vn-address"><p>${lines(doc.sender)}</p><p>${lines(doc.recipient)}</p></div>
      ${doc.preamble.map(p => `<p>${esc(p)}</p>`).join('')}
      <ol>${doc.grounds.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
      <p>${esc(doc.closing)}</p>
      <footer>${doc.signatures.map(s => `<p>${esc(s)}</p>`).join('')}</footer>
    </blockquote>
    <p class="vn-ed">${t('У арыгінале', 'В оригинале')} <i lang="fr">Blancs-Ruthènes</i> — <span lang="be">«беларусы»</span>,
    <i lang="fr">Blanche-Ruthénie</i> — <span lang="be">«Беларусь»</span>.
    ${t('Назву Саюза Савецкіх Рэспублік перадаём так, як у машынапісе. Службовыя запісы Сакратарыята апісаныя асобна.',
    'Название Союза Советских Республик передано как в машинописи. Служебные записи Секретариата описаны отдельно.')}</p>
  </section>`
}

function sources() {
  return `<section class="vn-sources" aria-labelledby="vilna-sources">
    <div>
      <h2 tabindex="-1" id="vilna-sources">${t('Крыніцы і розначытанні', 'Источники и разночтения')}</h2>
      <p>${t('Архіў ААН у Жэневе', 'Архив ООН в Женеве')} · <span lang="en">League of Nations Secretariat, Political Section</span></p>
      <strong>${external(original, 'R3637/1/10502/10502/Jacket1')}</strong>
      <p>${t('Пазіцыя XXVI. Старонкі PDF адлічваюцца ад вокладкі. Ліст на с. 32–34, візітоўка на с. 31, запіскі на с. 19 і 30, вопіс на с. 425.',
      'Позиция XXVI. Страницы PDF отсчитываются от обложки. Письмо на с. 32–34, визитная карточка на с. 31, записки на с. 19 и 30, опись на с. 425.')}</p>
      <ul>${data.sources.map(s => `<li>${external(s.url, show(s.label))}</li>`).join('')}</ul>
    </div>
    <div>${data.notes.map(n => `<h3>${show(n.title)}</h3><p>${show(n.text)}</p>`).join('')}</div>
  </section>`
}

export function vilna() {
  return `<article class="vn-story">
    <a class="back" href="#league">← ${t('БНР і Ліга Нацый', 'БНР и Лига Наций')}</a>
    <header class="vn-head">
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('24 верасня 1934', '24 сентября 1934')} · R3637</div>
        <h1>${show(data.title)}</h1>
        <p class="lede">${show(data.lead)}</p>
        <nav class="vn-actions" aria-label="${t('Раздзелы', 'Разделы')}">
          <a class="primary" href="#vilna-1934?part=translation">${t('Чытаць пераклад', 'Читать перевод')} ↓</a>
          <a class="textlink" href="#vilna-1934?part=registry">${t('Рэакцыя Сакратарыята', 'Реакция Секретариата')} ↓</a>
        </nav>
      </div>
      <img width="600" height="320" src="${esc(routeArt)}" alt="">
    </header>
    ${history()}${timeline()}${translation()}${sources()}
    <footer class="vn-actions"><a class="back" href="#vilna-1934">↑ ${t('Да пачатку', 'К началу')}</a>
    <a class="textlink" href="#league?id=vilna-1934">${t('Картка ліста ў раздзеле Лігі', 'Карточка письма в разделе Лиги')} →</a></footer>
  </article>`
}
