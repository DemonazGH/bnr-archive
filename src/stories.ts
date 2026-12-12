import pp from '../data/passport.json'
import hy from '../data/hymans.json'
import { lang, t, esc, inline as inl } from './archive'
/* PASSPORT */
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
  h +=
    '<section class="psec"><h2>' +
    esc(X.specH) +
    '</h2><div class="spec">' +
    X.spec
      .map(
        (s) =>
          '<article><div class="k">' +
          esc(s[0]) +
          '</div><h3>' +
          esc(s[1]) +
          '</h3><p>' +
          inl(s[2]) +
          '</p></article>',
      )
      .join('') +
    '</div></section>'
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
