import { esc, t } from './archive'
import { external, local } from './passport-gallery'
import press from '../data/galewski.json'
import './galewski.css'

export function galewski() {
  return `<article class="gp">
    <a class="back" href="#passports">← ${t('Каталог пашпартоў БНР', 'Каталог паспортов БНР')}</a>
    <header>
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('Берлін', 'Берлин')} · 1919–1921</div>
        <h1>${local(press.title)}</h1>
        <p>${local(press.lead)}</p>
      </div>
      <aside>
        <span class="eyebrow">${t('Уладальнік', 'Владелец')}</span>
        <h2>Josef Galewski</h2>
        <address>Berlin SO 26 · Mariannenplatz 7</address>
        ${external(press.addressBook, t('Адрасная кніга, 1921, с. 761', 'Адресная книга, 1921, с. 761'))}
        <p>${t('У 1930 годзе ў польскай рэкламе падручнікаў яго назвалі былым уладальнікам берлінскай друкарні. Польскае напісанне імя —', 'В 1930 году в польской рекламе учебников его назвали бывшим владельцем берлинской типографии. Польское написание имени —')} <b lang="pl">Józef Galewski</b>.</p>
        ${external(press.tradePress, 'Technika Graficzna, 1930, № 2')}
      </aside>
    </header>
    <nav aria-label="${t('Берлінская місія БНР', 'Берлинская миссия БНР')}">
      <a class="textlink" href="#event-E025">${t('Місія БНР у Берліне', 'Миссия БНР в Берлине')} →</a>
      <a class="textlink" href="#map?period=1919&city=berlin">${t('Берлін на карце', 'Берлин на карте')} →</a>
    </nav>
    <ol>${press.records.map((r) => `<li>
      <time datetime="${r.date}">${r.date}</time>
      <div>
        <h2>${local(r.title)}</h2>
        <p>${local(r.text)}</p>
        ${r.note ? `<p class="gp-note">${local(r.note)}</p>` : ''}
        ${r.reference ? `<small>${local(r.reference)}</small>` : ''}
        <div class="gp-links">${r.links.map(({ href, label }) => href.startsWith('#')
          ? `<a href="${esc(href)}">${local(label)} →</a>`
          : external(href, local(label))).join('')}</div>
      </div>
    </li>`).join('')}</ol>
  </article>`
}
