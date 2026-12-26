import { base, esc, lang, name, navTitle, personById, sourceLink, t } from './archive'
import { cards, cardFrame } from './cards-index'
import './rada-tickets.css'

export const ticketsTitle = () => t('Білеты і пасведчанні сяброў Рады БНР', 'Билеты и удостоверения членов Рады БНР')
const kinds = {
  ticket: () => t('Білет сябра Рады БНР', 'Билет члена Рады БНР'),
  certificate: () => t('Пасведчанне аб сяброўстве ў Радзе БНР', 'Удостоверение о членстве в Раде БНР'),
  template: () => t('Макет дэпутацкага білета', 'Макет депутатского билета'),
}
const tickets = [
  {
    kind: 'ticket',
    owner: 'P071', date: '1919-11-12', file: 'trachimau.webp', width: 1309, height: 1033,
    archive: 'https://eais.archyvai.lt/repo-ext/view/313460550', shelf: '582/2/38', leaf: 47,
    frame: '00083', ref: 1476, source: 'S180',
    note: {
      be: 'Імя і прозвішча ўладальніка ўпісаныя ад рукі. Пад тэкстам стаіць подпіс Язэпа Лёсіка. Другі подпіс, каля слова «Пісар», імаверна належыць Міколу Шылу. Абодва прозвішчы ёсць у выпісцы з пратакола за той жа дзень.',
      ru: 'Имя и фамилия владельца вписаны от руки. Под текстом стоит подпись Язэпа Лёсика. Вторая подпись, у слова «Пісар», предположительно принадлежит Миколе Шило. Обе фамилии указаны в выписке из протокола за тот же день.',
    },
    evidence: 'S181',
    detail: {
      be: 'Лічба 47 уверсе справа — нумар аркуша справы. На скане не відаць нумара білета, пячаткі, фатаграфіі ці асобнага подпісу ўладальніка. Суседнія кадры паказваюць іншыя дакументы.',
      ru: 'Число 47 вверху справа — номер архивного листа. На скане не видно номера билета, печати, фотографии или отдельной подписи владельца. Соседние кадры показывают другие документы.',
    },
  },
  {
    kind: 'template',
    owner: '', date: '1918', file: 'template-1918.webp', width: 1013, height: 642,
    archive: 'https://eais.archyvai.lt/repo-ext/view/313460548', shelf: '582/2/36', leaf: 14,
    frame: '00017', ref: '0172', source: 'S193', evidence: 'S195',
    note: {
      be: 'Злева на аркушы намаляваны карэньчык з месцам для нумара і адраса дэпутата. Справа — сам «Дэпутацкі Білет» з радкамі для подпісаў старшыні, яго намесніка і пісара.',
      ru: 'Слева на листе нарисован корешок с местом для номера и адреса депутата. Справа — сам «Дэпутацкі Білет» со строками для подписей председателя, его заместителя и писаря.',
    },
    detail: {
      be: 'Рукапісны макет перакрэслены чырвоным. З пазнакі «200 шт.» унізе нельга вызначыць, колькі білетаў надрукавалі ці выдалі.',
      ru: 'Рукописный макет перечёркнут красным. По помете «200 шт.» внизу нельзя установить, сколько билетов напечатали или выдали.',
    },
  },
  {
    kind: 'certificate',
    owner: 'P001', date: '1918-04-08', file: 'varonka.webp', width: 1345, height: 1382,
    archive: 'https://eais.archyvai.lt/repo-ext/view/313460548', shelf: '582/2/36', leaf: 24,
    frame: '00030', ref: '0203', source: 'S194', evidence: 'S196',
    note: {
      be: '8 красавіка 1918 года ў Мінску Народны Сакратарыят засведчыў, што Язэп Варонка быў сябрам Рады БНР. Тэкст надрукаваны ў дзве калонкі, па-беларуску і па-нямецку. Злева надрукавана «Язэп Якубаў Варонка», справа ад рукі ўпісана Joseph Woronko. № 172 — выходны нумар дакумента.',
      ru: '8 апреля 1918 года в Минске Народный секретариат подтвердил членство Язэпа Воронко в Раде БНР. Текст напечатан в две колонки, на белорусском и немецком языках. Слева напечатано «Язэп Якубаў Варонка», справа от руки вписано Joseph Woronko. № 172 — исходящий номер документа.',
    },
    detail: {
      be: 'Пад тэкстам відаць подпісы і два чырвоныя адбіткі пячаткі. У выданні «Архівы БНР» пазначаны аркушы 24–25. Тут паказаны аркуш 24. У лічбавай копіі адразу за ім ідзе аркуш 26.',
      ru: 'Под текстом видны подписи и два красных оттиска печати. В издании «Архівы БНР» указаны листы 24–25. Здесь показан лист 24. В цифровой копии сразу за ним идёт лист 26.',
    },
  },
] as const
const leafLabel = (n: number) => t('арк. ', 'л. ') + n
type Ticket = typeof tickets[number]
const heading = (ticket: Ticket) =>
  ticket.owner ? esc(name(personById.get(ticket.owner)!)) : kinds[ticket.kind]()
const scan = (ticket: Ticket) =>
  `<a class="rt-scan" href="${base}photos/rada-tickets/${ticket.file}">
    <img width="${ticket.width}" height="${ticket.height}" src="${base}photos/rada-tickets/${ticket.file}" alt="${ticket.owner ? kinds[ticket.kind]() + ' · ' : ''}${heading(ticket)} · ${ticket.date}">
  </a>`
const credit = (ticket: Ticket) =>
  `<a href="${ticket.archive}" target="_blank" rel="noopener">LCVA ${ticket.shelf} · ${leafLabel(ticket.leaf)} ↗</a> · PD`

export function identityDocuments(id: string) {
  const ticket = tickets.find(a => a.owner && a.owner === id)
  if (!ticket) return ''
  const owner = cards.people.find(a => a.profile === id)
  const group = cards.groups.find(g => g.owner === owner?.id)
  const leaf = group?.leaves[0]
  const front = leaf ? cardFrame(leaf) : 0
  return `<div class="rt-pair${leaf ? '' : ' rt-single'}">
    <figure>${scan(ticket)}
      <figcaption><a class="textlink" href="#rada-tickets?person=${id}">${kinds[ticket.kind]()} · ${ticket.date} →</a>
      ${leaf ? '' : `<p>${ticket.note[lang]}</p>`}
      <small>${credit(ticket)}</small></figcaption>
    </figure>
    ${leaf ? `<figure>
      <a class="rt-scan" href="#cards?leaf=${leaf}"><img src="${base}photos/visiting-cards/${String(front).padStart(5, '0')}.webp" alt="${t('Візітоўка', 'Визитка')} · ${esc(group?.label)}"></a>
      <figcaption><a class="textlink vc-link" href="#cards?leaf=${leaf}">${t('Візітоўка', 'Визитка')} · ${esc(group?.label)} →</a>
      <small><a href="${cards.source}" target="_blank" rel="noopener">LCVA 582/1/71 · ${leafLabel(leaf)} ↗</a> · PD</small></figcaption>
    </figure>` : ''}
  </div>`
}

export function radaTickets(params: URLSearchParams) {
  const selected = tickets.find(a => a.owner && a.owner === params.get('person'))
  const kind = selected?.kind ?? tickets.find(a => a.kind === params.get('kind'))?.kind
  const list = kind ? tickets.filter(a => a.kind === kind && (!selected || a === selected)) : tickets
  const filters = [
    ['', t('Усе дакументы', 'Все документы')],
    ['template', t('Макеты', 'Макеты')],
    ['certificate', t('Пасведчанні', 'Удостоверения')],
    ['ticket', t('Імянныя білеты', 'Именные билеты')],
  ]
  return `<a class="back" href="#persons">← ${t('Усе асобы', 'Все люди')}</a>
    ${navTitle(ticketsTitle(), t('Калекцыя дакументаў', 'Коллекция документов'))}
    <p class="lede">${t('Як пацвярджалі сяброўства ў Радзе БНР? Параўнайце рукапісны макет з пасведчаннем Язэпа Варонкі і білетам Аўсея Трахімава.', 'Как подтверждали членство в Раде БНР? Сравните рукописный макет с удостоверением Язэпа Воронко и билетом Овсея Трохимова.')}</p>
    <nav class="rt-filter" aria-label="${t('Від дакумента', 'Вид документа')}">
      ${filters.map(([key, label]) => `<a href="#rada-tickets${key ? '?kind=' + key : ''}"${key === (kind ?? '') ? ' aria-current="true"' : ''}>${label}</a>`).join('')}
    </nav>
    ${list.map(ticket => `<article class="rt-record" data-kind="${ticket.kind}">
      <figure>${scan(ticket)}
        <figcaption><small>${credit(ticket)} · ${t('кадр', 'кадр')} ${ticket.frame} · «Архівы БНР» № ${ticket.ref} ${sourceLink(ticket.source)}</small></figcaption>
      </figure>
      <div>
        <span class="code">${ticket.date}${ticket.owner ? ' · ' + kinds[ticket.kind]() : ''}</span>
        <h2>${heading(ticket)}</h2>
        <p>${ticket.note[lang]} ${sourceLink(ticket.evidence)}</p>
        <p>${ticket.detail[lang]}</p>
        ${ticket.owner ? `<a class="textlink" href="#p-${ticket.owner}">${t('Біяграфія', 'Биография')} →</a>` : ''}
      </div>
    </article>`).join('')}
    <small>Lietuvos centrinis valstybės archyvas · EAIS · <a href="https://www.lnb.lt/istekliai/skaitmeninio-turinio-zenklinimo-zinynas">PD · ${t('Грамадскі набытак', 'Общественное достояние')} ↗</a></small>`
}
