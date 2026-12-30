import archive from '../data/documents.json'
import league from '../data/league.json'
import passports from '../data/passport-collection.json'
import { esc, t, normalize, name, personById, eventById, eventTitle, excerpt } from './archive'
import { type DocumentRef, referenceTerms } from './archive'
import { numberLabel, passportIndex } from './passport-index'
import './documents.css'

type Section = 'diplomacy' | 'league' | 'passports' | 'press'
type Pair = string[]
type RecordItem = {
  id: string
  year: number
  date: Pair
  title: Pair
  actor: Pair
  to: Pair
  summary: Pair
  verse?: string
  evidence: Pair
  people: string[]
  events: string[]
  refs: DocumentRef[]
  section: Section
  format: string
  pages?: string[]
  bilateral?: boolean
  source?: string
}
type Request = (typeof archive.wanted)[number]
type Row = { doc: RecordItem; request?: Request }
type Route = 'wanted' | 'documents'
const show = (s: Pair) => esc(t(s[0], s[1]))
const labels = (): Record<Section, string> => ({
  diplomacy: t('Дыпламатыя', 'Дипломатия'),
  league: t('Ліга Нацый', 'Лига Наций'),
  passports: t('Пашпарты', 'Паспорта'),
  press: t('Прэса', 'Пресса'),
})
const types = (): Record<string, string> => ({
  scan: t('Фота дакумента', 'Фото документа'),
  text: t('Апублікаваны тэкст', 'Опубликованный текст'),
  reference: t('Апісанне', 'Описание'),
  file: t('Матэрыялы справы', 'Материалы дела'),
  passport: t('Картка пашпарта', 'Карточка паспорта'),
  press: t('Судовая хроніка', 'Судебная хроника'),
})
const personName = (p: string) => esc(name(personById.get(p)!))
const routeTo = (route: Route, id: string) => `#${route}?id=${id}`
const pathTo = (d: RecordItem) => routeTo('documents', d.id)
const linkTo = (r: Request) => routeTo('wanted', r.id)
const docTitle = () => t('Дыпламатыя і ліставанне', 'Дипломатия и переписка')
const requestTitle = () => t('Шукаем дакументы', 'Ищем документы')

// The League and passport collections own their text and reference IDs.
const items: RecordItem[] = [
  ...archive.records.map((d): RecordItem => ({ ...d, section: d.format === 'press' || d.id === 'bulletin-1919' ? 'press' : 'diplomacy' })),
  ...league.records.map((d) => ({
    ...d,
    section: 'league' as const,
    events: d.event ? [d.event] : [],
    format: 'file',
    source: '#league?id=' + d.id,
  })),
  ...passports.records.map((p) => {
    const index = passportIndex.find((i) => i.id === p.id)!
    const title = [p.name[0], numberLabel(p, 'be')].filter(Boolean).join(' ')
    const titleRu = [p.name[1], numberLabel(p, 'ru')].filter(Boolean).join(' ')
    return {
      id: 'passport-' + p.id,
      section: 'passports' as const,
      format: 'passport',
      year: Number(p.year[0].match(/\d{4}/)?.[0]),
      date: p.date,
      title: [title, titleRu],
      actor: p.office,
      to: p.name,
      summary: p.summary,
      evidence: p.holding,
      people: index.links.filter((id) => id.startsWith('P')),
      events: index.links.filter((id) => id.startsWith('E')),
      refs: [{ label: [...new Set(p.sourceName)].join(' · '), url: p.source }],
      source: '#passports?id=' + p.id,
    }
  }),
].sort((a, b) => a.year - b.year)
const docs = new Map(items.map((d) => [d.id, d]))
const requests = new Map(archive.wanted.map((r) => [r.id, r]))

function pathways(d: RecordItem) {
  const path = archive.paths.find((p) => p.ids.includes(d.id))
  if (!path) return ''
  const entries = path.ids.map((id) => docs.get(id)!)
  return `<nav class="dc-path" aria-label="${show(path.title)}"><h2>${show(path.title)}</h2>
 <ol>${entries.map((other) => `<li><a href="${pathTo(other)}" ${d.id === other.id ? 'aria-current="page"' : ''}><small>${show(other.date)}</small>${show(other.title)}</a></li>`).join('')}</ol></nav>`
}

function citation(ref: DocumentRef) {
  const link = `<a class="pl" href="${esc(ref.url)}" rel="noopener noreferrer" target="_blank">${esc(ref.label)} ↗</a>`
  if (!ref.note) return link
  return `<div class="dc-citation">${link}<p>${show(ref.note)}</p>
 ${ref.quoteBe ? `<blockquote lang="be" cite="${esc(ref.url)}">${esc(ref.quoteBe)}</blockquote>` : ''}</div>`
}

function detail({ doc: d, request: r }: Row) {
  const passport = d.section === 'passports'
  const people = d.people.map((id) => `<a href="#p-${id}">${personName(id)}</a>`)
  const events = d.events
    .map((id) => eventById.get(id)!)
    .map((event) => `<a href="#event-${event.id}">${esc(excerpt(eventTitle(event), 102))} →</a>`)
  const linked = archive.wanted.filter((q) => q.document === d.id)
  const other =
    archive.paths
      .find((p) => p.ids.includes(d.id))
      ?.ids.map((id) => docs.get(id)!)
      .filter((a) => a.id !== d.id && a.source && a.section !== d.section) ?? []
  const heading = show(r?.title ?? d.title)
  const minutes = d.id === 'supreme-1919' || d.id === 'cabinet-1919'
  const [prefix, suffix] = minutes
    ? [t('Орган', 'Орган'), t('Пытанне', 'Вопрос')]
    : d.id === 'bulletin-1919'
    ? [t('Выдавец', 'Издатель'), t('Падзея', 'Событие')]
    : d.bilateral
    ? [t('Першы бок', 'Первая сторона'), t('Другі бок', 'Вторая сторона')]
    : passport
      ? [t('Выдача', 'Выдача'), t('Уладальнік', 'Владелец')]
      : d.section === 'press'
        ? [t('Сведка', 'Свидетель'), t('Пасяджэнне', 'Заседание')]
        : [t('Ад каго', 'От кого'), t('Каму', 'Кому')]
  const description = r
    ? `<section class="dc-question">
 <h2>${t('Што дапаможа ў пошуку', 'Что поможет в поиске')}</h2><p>${show(r.need)}</p>
 <h2>${t('Дзе шукаць', 'Где искать')}</h2><p>${show(r.where)}</p>
 <a class="primary" href="#contribute?ref=${encodeURIComponent(linkTo(r).slice(1))}">${t('Паведаміць пра знаходку', 'Сообщить о находке')} <span aria-hidden="true">→</span></a>
 <p class="dc-muted">${t('Дастаткова адкрытай спасылкі або шыфру. Паведамленне ў GitHub будзе публічным. Не дадавай прыватных звестак.', 'Достаточно открытой ссылки или шифра. Сообщение в GitHub будет публичным. Не добавляй личные данные.')}</p>
 </section>`
    : `<dl class="dc-parties"><div><dt>${prefix}</dt><dd>${show(d.actor)}</dd></div><div><dt>${suffix}</dt><dd>${show(d.to)}</dd></div></dl>`
  const scans = d.pages?.length
    ? `<section class="dc-scans"><h2>${t('Здымкі ў выдаўца', 'Снимки у издателя')}</h2>
 <p class="dc-muted">${new URL(d.pages[0]).hostname} · ${t('Адкрыюцца ў новай укладцы', 'Откроются в новой вкладке')}</p>
 <div>${d.pages.map((url, i) => `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}" aria-label="${t('Выява', 'Снимок')} ${i + 1}">${d.pages!.length === 1 ? t('Адкрыць здымак', 'Открыть снимок') + ' ↗' : i + 1}</a>`).join('')}</div>
 </section>`
    : ''
  return `<article class="dc-detail">
 <a class="back" href="${r ? '#wanted' : '#documents'}">← ${r ? requestTitle() : docTitle()}</a>
 <div class="eyebrow"><span class="rule"></span>${show(d.date)} · ${labels()[d.section]}</div>
 <h1>${heading}</h1>
 <div class="dc-columns"><div>${description}
 ${r ? ' <h2>' + t('Што ўжо вядома', 'Что уже известно') + '</h2>' : ''}
 <p class="dc-summary">${show(d.summary)}</p>
 ${minutes ? `<a class="primary" href="#rada-1919?day=${d.id === 'supreme-1919' ? '14' : '28'}">${t('Параўнаць дзве Рады і ўрады', 'Сравнить две Рады и правительства')} →</a>` : ''}
 ${d.id === 'bulletin-1919' ? `<a class="primary" href="#bulletin-1919">${t('Адкрыць аркуш і схему', 'Открыть лист и схему')} →</a>` : ''}
 ${d.verse ? `<blockquote class="dc-verse" lang="be">${esc(d.verse)}</blockquote>` : ''}
 ${!r ? `<h2>${passport ? t('Месца захоўвання', 'Место хранения') : t('Што пацвярджаюць крыніцы', 'Что подтверждают источники')}</h2>` : ''}
 <p>${show(d.evidence)}</p>
 ${scans}
 <h2>${t('Крыніцы', 'Источники')}</h2>
 <div class="dc-sources">${d.refs.map(citation).join('')}</div>
 <button type="button" class="copy textlink" data-cite="${heading} · ${show(d.date)}">${t('Скапіяваць назву і спасылку', 'Скопировать название и ссылку')}</button>
 </div><aside>
 ${d.id === 'hague' || d.id === 'krechevsky-1927' ? `<a class="dc-target" href="#geneva-1923${d.id === 'hague' ? '' : '?step=7'}">${t('Чаму з адказу знікла пасада?', 'Почему из ответа исчезла должность?')} →</a>` : ''}
 ${d.id === 'zacharka-1928' ? `<a class="dc-target" href="#zacharka-1928">${t('Ліст у Лугана і яго датаванне', 'Письмо в Лугано и его датировка')} →</a>` : ''}
 ${['prague-petition', 'prague-followup', 'examination'].includes(d.id) ? `<a class="dc-target" href="#prague-1931">${t('Дзве петыцыі з Прагі · чытаць гісторыю', 'Две петиции из Праги · читать историю')} →</a>` : ''}
 ${d.id === 'presidium-1932' ? `<a class="dc-target" href="#zacharka-1932">${t('Фрагменты мемарандума, карта і рэакцыя Сакратарыята', 'Фрагменты меморандума, карта и реакция Секретариата')} →</a>` : ''}
 ${d.id === 'deputies' ? `<a class="dc-target" href="#memorial-1929">${t('Віленскі мемарыял · 8 старонак і гісторыя канфіскацыі', 'Виленский меморандум · 8 страниц и история конфискации')} →</a>` : ''}
 ${d.id === 'prometheus-1936' ? `<a class="dc-target" href="#prometheus-1936">${t('Ян Станкевіч і «Праметэй»', 'Ян Станкевич и «Прометей»')} →</a>` : ''}
 ${d.id === 'vilna-1934' ? `<a class="dc-target" href="#vilna-1934">${t('Гісторыя пратэсту і поўны пераклад ліста', 'История протеста и полный перевод письма на белорусский')} →</a>` : ''}
 ${r ? `<a class="dc-target" href="${pathTo(d)}">${t('Запіс у каталогу', 'Запись в каталоге')} →</a>` : ''}
 ${d.source ? `<a class="dc-target" href="${d.source}">${passport ? t('Паглядзець у калекцыі пашпартоў', 'Открыть в коллекции паспортов') : t('Паглядзець у раздзеле Лігі', 'Открыть в разделе Лиги')} →</a>` : ''}
 ${other.map((row) => `<a class="dc-target" href="${row.source}">${show(row.date)} · ${show(row.title)} →</a>`).join('')}
 ${!r ? linked.map((q) => `<a class="dc-target" href="${linkTo(q)}">${requestTitle()} · ${show(q.title)} →</a>`).join('') : ''}
 ${pathways(d)}
 ${people.length ? `<h2>${t('Звязаныя асобы', 'Связанные лица')}</h2><div class="dc-people">${people.join('')}</div>` : ''}
 ${events.length ? `<h2>${t('У храналогіі', 'В хронологии')}</h2><div class="dc-sources">${events.join('')}</div>` : ''}
 </aside></div></article>`
}

function listing({ doc: d, request: r }: Row) {
  const section = labels()[d.section]
  if (r)
    return `<a class="dc-card" href="${linkTo(r)}">
 <span class="dc-stamp">${section} · ${show(d.date)}</span>
 <h2>${show(r.title)}</h2><p>${show(r.need)}</p>
 <strong>${t('Дзе шукаць', 'Где искать')} →</strong></a>`
  const separator = d.section === 'press' ? '·' : d.bilateral ? '↔' : '→'
  const subject = d.section === 'passports' ? show(d.actor) : `${show(d.actor)} ${separator} ${show(d.to)}`
  return `<a class="dc-row" href="${pathTo(d)}">
 <span class="dc-date">${show(d.date)}</span><div><h2>${show(d.title)}</h2><span>${subject}</span></div>
 <span class="dc-class">${section}<small>${types()[d.format]}</small></span><i aria-hidden="true">→</i></a>`
}

function searchText({ doc: d, request: r }: Row) {
  const people = d.people.map((id) =>
    [name(personById.get(id)!, 'be'), name(personById.get(id)!, 'ru')].join(' '),
  )
  return normalize(
    [
      d.id,
      d.year,
      ...d.date,
      ...d.title,
      ...d.actor,
      ...d.to,
      ...d.summary,
      d.verse,
      ...d.evidence,
      ...d.events,
      ...people,
      ...d.refs.flatMap(referenceTerms),
      ...(r ? [...r.title, ...r.where, ...r.need] : []),
    ].join(' '),
  )
}

export function renderDocuments(view: HTMLElement, route: Route, params: URLSearchParams) {
  const wanted = route === 'wanted'
  const head = wanted ? requestTitle() : docTitle()
  const id = params.get('id')
  if (id) {
    const request = wanted ? requests.get(id) : undefined
    const doc = docs.get(request?.document ?? id)
    if (doc && (!wanted || request)) view.innerHTML = detail({ doc, request })
    else
      view.innerHTML = `<h1>${t('Запіс не знойдзены', 'Запись не найдена')}</h1><a href="#${route}">← ${head}</a>`
    return
  }
  const rows: Row[] = wanted
    ? archive.wanted.map((request) => ({ doc: docs.get(request.document)!, request }))
    : items.map((doc) => ({ doc }))
  const lookup = rows.map(searchText)
  const groups = labels()
  const sections = Object.entries(groups).filter(([id]) => rows.some((r) => r.doc.section === id))
  const title = wanted ? t('Дапамога архіву', 'Помощь архиву') : t('Каталог дакументаў', 'Каталог документов')
  const lead = wanted
    ? t(
        'У кожнай картцы ёсць вядомыя сведчанні і пытанне, на якое мы шукаем адказ. Нават шыфр справы або спасылка на вопіс могуць дапамагчы.',
        'В каждой карточке есть известные свидетельства и вопрос, на который мы ищем ответ. Даже шифр дела или ссылка на опись могут помочь.',
      )
    : t(
        'Дамовы, лісты, матэрыялы Лігі Нацый, пашпарты і прэса. Адзін запіс можа ахопліваць некалькі дакументаў, у тым ліку праекты і згадкі.',
        'Договоры, письма, материалы Лиги Наций, паспорта и пресса. Одна запись может охватывать несколько документов, в том числе проекты и упоминания.',
      )
  const years = [...new Set(rows.map((r) => r.doc.year))].sort((a, b) => a - b)
  const pathField = !wanted
    ? `<label>${t('Звязаныя запісы', 'Связанные записи')}
 <select name="path"><option value="">${t('Усе сюжэты', 'Все сюжеты')}</option>${archive.paths.map((p) => `<option value="${p.ids[0]}">${show(p.title)}</option>`).join('')}</select></label>`
    : ''
  view.innerHTML = `<section class="dc ${wanted ? 'dc-wanted' : ''}">
 <header class="dc-head"><div><p class="eyebrow"><span class="rule"></span>${title}</p><h1>${head}</h1>
 <p>${lead}</p></div>
 <a class="secondary" href="${wanted ? '#documents' : '#wanted'}">${wanted ? docTitle() : requestTitle()} →</a></header>
 <div class="dc-controls">
 <label>${t('Пошук', 'Поиск')}<input type="search" name="q" id="doc-query" placeholder="${t('Імя, назва ці шыфр', 'Имя, название или шифр')}" maxlength="120"></label>
 <label>${t('Раздзел', 'Раздел')}
 <select name="section"><option value="">${t('Усе раздзелы', 'Все разделы')}</option>${sections.map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
 <label>${t('Год', 'Год')}<select name="year"><option value="">${t('Усе', 'Все')}</option>${years.map((y) => `<option>${y}</option>`).join('')}</select></label>${pathField}
 </div>
 <div class="dc-info"><span role="status"></span><button type="button" class="textlink">${t('Скінуць фільтры', 'Сбросить фильтры')}</button></div>
 <div class="dc-results"></div></section>`
  const controls = view.querySelector<HTMLElement>('.dc-controls')!
  const inputs = Array.from(controls.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select'))
  const result = view.querySelector<HTMLElement>('.dc-results')!
  const count = view.querySelector<HTMLElement>('.dc-info span')!
  for (const field of inputs) {
    field.value = params.get(field.name)?.slice(0, 120) ?? ''
    if (!field.value) field.value = ''
  }
  function draw(update: boolean) {
    const values = new URLSearchParams()
    for (const field of inputs) if (field.value.trim()) values.set(field.name, field.value.trim())
    if (update) {
      history.replaceState(null, '', '#' + route + (values.size ? '?' + values : ''))
      document
        .querySelector('#proposal')
        ?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(location.hash.slice(1)))
    }
    const terms = normalize(values.get('q') ?? '').split(/\s+/)
    const path = archive.paths.find((p) => p.ids[0] === values.get('path'))
    const hits = rows.filter(
      ({ doc: d }, idx) =>
        (!values.has('section') || values.get('section') === d.section) &&
        (!values.has('year') || values.get('year') === String(d.year)) &&
        (!path || path.ids.includes(d.id)) &&
        terms.every((word) => lookup[idx].includes(word)),
    )
    count.textContent = `${wanted ? t('Запытаў', 'Запросов') : t('Запісаў', 'Записей')} · ${hits.length} / ${rows.length}`
    result.innerHTML = hits.length
      ? hits.map(listing).join('')
      : `<p>${t('Нічога не знойдзена. Змяні запыт або скінь фільтры.', 'Ничего не найдено. Измени запрос или сбрось фильтры.')}</p>`
  }
  controls.oninput = () => draw(true)
  view.querySelector<HTMLButtonElement>('.dc-info button')!.onclick = () => {
    inputs.forEach((field) => (field.value = ''))
    draw(true)
    inputs[0].focus()
  }
  draw(false)
}
