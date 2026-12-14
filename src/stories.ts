import pp from '../data/passport.json'
import hy from '../data/hymans.json'
import { lang, t, esc, inline as inl } from './archive'
/* PASSPORT */
const external = (url: string, label: string) =>
  `<a class="pl" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`

function collectionLink(id: string, title: string) {
  const label = t('Адкрыць у калекцыі', 'Открыть в коллекции')
  return `<a class="textlink passport-record" href="#passports?id=${encodeURIComponent(id)}" aria-label="${label} · ${esc(title)}">${label} →</a>`
}

function specimens() {
  const { libin, bialik, halavinski } = pp.images
  const records = pp[lang].spec
  const [, where, title, description, details] = records.find(([id]) => id === 'libin')!
  const credit = external(libin[lang], '«Наша Ніва»')
  const clip = external(libin.video, 'Vintage Passport Collector')
  const alt = t(
    'Вокладка з «Пагоняй» і старонка з імем Куіна Лібіна (Kuina Libin)',
    'Обложка с «Погоней» и страница с именем Куина Либина (Kuina Libin)',
  )
  const pages = [
    [libin.portrait, t('Партрэт і апісанне асобы', 'Портрет и описание владелицы')],
    [libin.issue, t('Мэта паездкі і дата выдачы', 'Цель поездки и дата выдачи')],
    [libin.application, t('Анкета на візу ЗША · № 734/540', 'Анкета на визу США · № 734/540')],
  ]
  const other = records
    .filter(([id]) => id !== 'libin')
    .map(([id, place, name, body]) => {
      const source =
        id === 'bialik'
          ? external(bialik, t('Шэсць ілюстрацый · с. 69–70, PDF', 'Шесть иллюстраций · с. 69–70, PDF'))
          : id === 'halavinski'
            ? external(halavinski, t('Апісанне Бібліятэкі імя Скарыны', 'Описание Библиотеки имени Скорины'))
            : ''
      return `<article><div class="k">${esc(place)}</div><h3>${esc(name)}</h3><p>${inl(body)}</p>${source}${collectionLink(id, name)}</article>`
    })
  return `<div class="spec passport-spec">
    <article id="libin" tabindex="-1" aria-labelledby="libin-title">
      <div class="passport-heading"><div class="k">${esc(where)}</div>
        <h3 id="libin-title"><a href="#passport?document=libin">${esc(title)}</a></h3>
        <p class="origin">${t('Крыніца', 'Источник')} · ${credit} · ${t('кадры з відэа', 'кадры из видео')} ${clip}</p>
      </div>
      <figure>
        <a class="libin-cover" href="${esc(libin.cover)}" target="_blank" rel="noopener noreferrer">
          <img width="1056" height="788" src="${esc(libin.cover)}" alt="${esc(alt)}"
            loading="lazy" referrerpolicy="no-referrer">
          <span>${t('Адкрыць выяву', 'Открыть изображение')} ↗</span>
        </a>
        <figcaption class="cap">${t('Вокладка і старонка з імем', 'Обложка и страница с именем')} · <i lang="be-Latn">Kuina Libin</i></figcaption>
      </figure>
      <div class="passport-notes"><p>${inl(description)}</p><p>${inl(details)}</p>
        <ul>${pages.map(([url, label]) => `<li>${external(url, label)}</li>`).join('')}</ul>
        ${collectionLink('libin', title)}
      </div>
    </article>
    ${other.join('')}
  </div>`
}

export function passport() {
  const X = pp[lang]
  const cv =
    '<svg class="pass" viewBox="0 0 200 280" role="img" aria-label="' +
    esc(X.h1) +
    '"><rect x="4" y="4" width="192" height="272" rx="10" fill="#2a1416"/><rect x="4" y="4" width="14" height="272" rx="6" fill="#1c0d0f"/><rect x="18" y="26" width="178" height="12" fill="#f4efe6"/><rect x="18" y="38" width="178" height="12" fill="#b3202a"/><rect x="18" y="50" width="178" height="12" fill="#f4efe6"/>' +
    X.cover
      .slice(0, 3)
      .map(
        (w, i) =>
          '<text x="107" y="' +
          (92 + i * 16) +
          '" text-anchor="middle" fill="#e9d9a8" font-family="Literata,Georgia,serif" font-size="12" letter-spacing="1.5">' +
          esc(w) +
          '</text>',
      )
      .join('') +
    '<g transform="translate(107 180)" fill="none" stroke="#e9d9a8" stroke-width="2"><path d="M-26 -30 H26 V6 C26 26 0 36 0 36 C0 36 -26 26 -26 6 Z"/><path d="M-19 -23 H19 V5 C19 19 0 27 0 27 C0 27 -19 19 -19 5 Z" stroke-width="1"/><path d="M0 -14 V14 M-9 -4 H9 M-6 6 H6"/></g><text x="107" y="252" text-anchor="middle" fill="#e9d9a8" font-family="Literata,Georgia,serif" font-size="16" font-weight="700" letter-spacing="3">' +
    esc(X.cover[3]) +
    '</text></svg>'
  let h = '<div class="pp-top"><div><h1>' + esc(X.h1) + '</h1><p class="lede">' + esc(X.lede) + '</p>'
  h += `<div class="actions">
    <a class="secondary" href="#passports">${t('Адкрыць калекцыю пашпартоў', 'Открыть коллекцию паспортов')} →</a>
    <a class="textlink" href="#passport-issuance">${t('Як выдавалі пашпарты БНР', 'Как выдавали паспорта БНР')} →</a>
  </div>`
  h +=
    '<div class="keys k2">' +
    X.facts
      .map(
        (f) =>
          '<div><span class="n">' +
          esc(f[0]) +
          '</span><h3>' +
          esc(f[1]) +
          '</h3><p>' +
          inl(f[2]) +
          '</p></div>',
      )
      .join('') +
    '</div></div>'
  h +=
    '<figure style="margin:0">' +
    cv +
    '<figcaption class="cap">' +
    inl(X.coverCap) +
    '</figcaption></figure></div>'
  h += `<section class="psec"><h2>${esc(X.specH)}</h2>${specimens()}</section>`
  h += '<section class="psec prose"><h2>' + esc(X.whoH) + '</h2><p>' + inl(X.who) + '</p></section>'
  h +=
    '<section class="psec"><h2>' +
    esc(X.issH) +
    '</h2><div class="tw" tabindex="0"><table class="dt"><thead><tr>' +
    X.issCols.map((c) => '<th scope="col">' + esc(c) + '</th>').join('') +
    '</tr></thead><tbody>' +
    X.iss
      .map(
        (r) =>
          '<tr><td>' +
          esc(r[0]) +
          '</td><td>' +
          esc(r[1]) +
          '</td><td>' +
          inl(r[2]) +
          '</td><td>' +
          inl(r[3]) +
          '</td></tr>',
      )
      .join('') +
    '</tbody></table></div></section>'
  h +=
    '<section class="psec"><h2>' +
    esc(X.recH) +
    '</h2><p class="lede" style="font-size:16px">' +
    inl(X.recNote) +
    '</p><div class="tw" tabindex="0"><table class="dt"><thead><tr>' +
    [
      t('Краіна', 'Страна'),
      t('Прызнанне', 'Признание'),
      t('Перыяд', 'Период'),
      t('Падрабязнасці', 'Подробности'),
    ]
      .map((x) => '<th scope="col">' + x + '</th>')
      .join('') +
    '</tr></thead><tbody>' +
    X.rec
      .map(
        (r) =>
          '<tr><td>' +
          esc(r[0]) +
          '</td><td><span class="st ' +
          r[1] +
          '">' +
          esc(X.stN[r[1] as keyof typeof X.stN]) +
          '</span></td><td>' +
          esc(r[2]) +
          '</td><td>' +
          inl(r[3]) +
          '</td></tr>',
      )
      .join('') +
    '</tbody></table></div></section>'
  h +=
    '<section class="psec"><h2>' +
    esc(X.tlH) +
    '</h2><ol class="ptl">' +
    X.tl
      .map((r) => '<li><b>' + esc(r[0]) + '</b><div>' + inl(r[1]) + ' ' + inl(r[2]) + '</div></li>')
      .join('') +
    '</ol></section>'
  h +=
    '<section class="psec prose"><h2>' +
    esc(X.qH) +
    '</h2><ul>' +
    X.q.map((q) => '<li>' + inl(q) + '</li>').join('') +
    '</ul><p class="small mute">' +
    inl(X.srcNote) +
    '</p></section>'
  return h
}

/* HYMANS 1921 */
export function hymans() {
  const X = hy[lang]
  let h = '<h1>' + esc(X.h1) + '</h1><p class="lede">' + esc(X.lede) + '</p>'
  h += `<div class="actions">
    <a class="secondary" href="#league">${t('Звароты ў Лігу Нацый', 'Обращения в Лигу Наций')} →</a>
    <a class="textlink" href="#league?id=hymans-reply">${t('Адказ Хіманса ад 24 мая', 'Ответ Хименса от 24 мая')} →</a>
    <a class="textlink" href="#league?id=protection">${t('Пратэст № 428 ад 16 чэрвеня', 'Протест № 428 от 16 июня')} →</a>
  </div>`
  h +=
    '<div class="keys k2">' +
    X.facts
      .map(
        (f) =>
          '<div><span class="n">' +
          esc(f[0]) +
          '</span><h3>' +
          esc(f[1]) +
          '</h3><p>' +
          inl(f[2]) +
          '</p></div>',
      )
      .join('') +
    '</div>'
  h +=
    '<section class="psec"><h2>' +
    esc(X.ctxH) +
    '</h2><ol class="ptl">' +
    X.ctx.map((r) => '<li><b>' + esc(r[0]) + '</b><div>' + inl(r[1]) + '</div></li>').join('') +
    '</ol></section>'
  h +=
    '<section class="psec"><h2>' +
    esc(X.docH) +
    '</h2><div class="tw" tabindex="0"><table class="dt"><thead><tr>' +
    X.docCols.map((c) => '<th scope="col">' + esc(c) + '</th>').join('') +
    '</tr></thead><tbody>' +
    X.docs
      .map(
        (r) =>
          '<tr><td>' +
          esc(r[0]) +
          '</td><td>' +
          esc(r[1]) +
          '</td><td>' +
          inl(r[2]) +
          '</td><td>' +
          esc(r[3]) +
          '</td></tr>',
      )
      .join('') +
    '</tbody></table></div></section>'
  h +=
    '<section class="psec"><h2>' +
    esc(X.posH) +
    '</h2><div class="spec">' +
    X.pos
      .map((s) => '<article><div class="k">' + esc(s[0]) + '</div><p>' + inl(s[1]) + '</p></article>')
      .join('') +
    '</div></section>'
  h +=
    '<section class="psec prose"><h2>' +
    esc(X.epiH) +
    '</h2><ul>' +
    X.epi.map((q) => '<li>' + inl(q) + '</li>').join('') +
    '</ul></section>'
  h += '<section class="psec prose"><h2>' + esc(X.resH) + '</h2><p>' + inl(X.res) + '</p></section>'
  h +=
    '<section class="psec prose"><h2>' +
    esc(X.qH) +
    '</h2><ul>' +
    X.q.map((q) => '<li>' + inl(q) + '</li>').join('') +
    '</ul><p class="small mute">' +
    inl(X.srcNote) +
    '</p></section>'
  return h
}
