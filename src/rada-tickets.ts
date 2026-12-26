import { base, esc, lang, name, navTitle, personById, sourceLink, t } from './archive'
import { cards, cardFrame } from './cards-index'
import './rada-tickets.css'

export const ticketsTitle = () => t('Білеты сяброў Рады БНР', 'Билеты членов Рады БНР')
const tickets = [
  {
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
]
const leafLabel = (n: number) => t('арк. ', 'л. ') + n
const ticketName = () => t('Білет сябра Рады БНР', 'Билет члена Рады БНР')
const scan = (ticket: typeof tickets[number]) =>
  `<a class="rt-scan" href="${base}photos/rada-tickets/${ticket.file}">
    <img width="${ticket.width}" height="${ticket.height}" src="${base}photos/rada-tickets/${ticket.file}" alt="${ticketName()} · ${esc(name(personById.get(ticket.owner)!))} · ${ticket.date}">
  </a>`
const credit = (ticket: typeof tickets[number]) =>
  `<a href="${ticket.archive}" target="_blank" rel="noopener">LCVA ${ticket.shelf} · ${leafLabel(ticket.leaf)} ↗</a> · PD`

export function identityDocuments(id: string) {
  const ticket = tickets.find(a => a.owner === id)
  if (!ticket) return ''
  const owner = cards.people.find(a => a.profile === id)
  const group = cards.groups.find(g => g.owner === owner?.id)
  const leaf = group?.leaves[0]
  const front = leaf ? cardFrame(leaf) : 0
  return `<div class="rt-pair">
    <figure>${scan(ticket)}
      <figcaption><a class="textlink" href="#rada-tickets?person=${id}">${ticketName()} · ${ticket.date} →</a>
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
  const selected = tickets.find(a => a.owner === params.get('person'))
  const list = selected && tickets.length > 1 ? [selected, ...tickets.filter(a => a !== selected)] : tickets
  return `<a class="back" href="#persons">← ${t('Усе асобы', 'Все люди')}</a>
    ${navTitle(ticketsTitle(), t('Калекцыя дакументаў', 'Коллекция документов'))}
    <p class="lede">${t('Білет сведчыў, што яго ўладальнік быў сябрам Рады. Каб даведацца, каго ён прадстаўляў, звернемся да пратаколаў Рады.', 'Билет подтверждал членство в Раде. Кого представлял его владелец, можно выяснить по протоколам заседаний.')}</p>
    ${list.map(ticket => `<article class="rt-record">
      <figure>${scan(ticket)}
        <figcaption><small>${credit(ticket)} · ${t('кадр', 'кадр')} ${ticket.frame} · «Архівы БНР» № ${ticket.ref} ${sourceLink(ticket.source)}</small></figcaption>
      </figure>
      <div>
        <span class="code">${ticket.date}</span>
        <h2>${esc(name(personById.get(ticket.owner)!))}</h2>
        <p>${ticket.note[lang]} ${sourceLink(ticket.evidence)}</p>
        <p>${ticket.detail[lang]}</p>
        <a class="textlink" href="#p-${ticket.owner}">${t('Біяграфія', 'Биография')} →</a>
      </div>
    </article>`).join('')}
    <small>Lietuvos centrinis valstybės archyvas · EAIS · <a href="https://www.lnb.lt/istekliai/skaitmeninio-turinio-zenklinimo-zinynas">PD · ${t('Грамадскі набытак', 'Общественное достояние')} ↗</a></small>`
}
