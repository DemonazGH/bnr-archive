import { records } from '../data/league.json'
import { esc, name, personById, eventById, eventTitle, lang, t } from './archive'
import './league.css'
import { scanRefs, unScans } from './un-scans'

type Item = (typeof records)[number]
type Labels = Record<string, string>
const local = (v: string[]) => t(v[0], v[1])
const show = (v: string[]) => esc(local(v))
const personName = (id: string) => name(personById.get(id)!)
const link = (id: string) => `#league?id=${id}`
const byId = new Map(records.map((row) => [row.id, row]))
const participantIds = [...new Set(records.flatMap((row) => row.people))]
const statusLabels = (): Labels => ({
  draft: t('Намер ці праект', 'Замысел или проект'),
  copy: t('Копія ці згадка', 'Копия или упоминание'),
  sent: t('Адпраўлена', 'Отправлено'),
  received: t('Атрымана', 'Получено'),
  reply: t('Рэакцыя', 'Реакция'),
  returned: t('Вернута', 'Возвращено'),
})
const topicLabels = (): Labels => ({
  borders: t('Межы і абарона', 'Границы и защита'),
  rights: t('Правы і адукацыя', 'Права и образование'),
  mandate: t('Прадстаўніцтва', 'Представительство'),
  recognition: t('Прызнанне БНР', 'Признание БНР'),
  politics: t('Палітычнае становішча', 'Политическое положение'),
  unknown: t('Тэма не ўстаноўлена', 'Тема не установлена'),
})
const groupLabels = (): Labels => ({
  bnr: t('Рада і ўрад БНР', 'Рада и правительство БНР'),
  other: t('Іншыя ўдзельнікі', 'Другие участники'),
})

function exportCsv(rows: Item[]) {
  const status = statusLabels(),
    group = groupLabels(),
    topic = topicLabels()
  const line = (cells: string[]) => cells.map((c) => '"' + c.replaceAll('"', '""') + '"').join(',')
  const text = [
    line([
      'ID',
      t('Дата', 'Дата'),
      t('Назва', 'Название'),
      t('Група', 'Группа'),
      t('Ад каго', 'От кого'),
      t('Каму', 'Кому'),
      t('Тэма', 'Тема'),
      t('Статус', 'Статус'),
      t('Змест', 'Содержание'),
      t('Сведчанні', 'Свидетельства'),
      t('Асобы', 'Люди'),
      t('Крыніцы', 'Источники'),
      'URL',
    ]),
    ...rows.map((d) =>
      line([
        d.id,
        local(d.date),
        local(d.title),
        group[d.group],
        local(d.actor),
        local(d.to),
        topic[d.topic],
        status[d.status],
        local(d.summary),
        local(d.evidence),
        d.people.map(personName).join(' · '),
        d.refs.map((r) => r.label + ' ' + r.url).join(' | '),
        location.origin + location.pathname + link(d.id),
      ]),
    ),
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `bnr-league-${lang}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function detail(d: Item) {
  const event = d.event && eventById.get(d.event)
  const related = (d.related ?? []).map((id) => byId.get(id)!)
  const people = d.people.map((id) => `<a href="#p-${id}">${esc(personName(id))}</a>`)
  const citation = local(d.title) + ' · ' + local(d.date) + ' · ' + d.refs[0].label
  return `<header class="ln-meta"><span>${show(d.date)}</span><span class="ln-tag ln-${d.status}">${statusLabels()[d.status]}</span></header>
 <h2>${show(d.title)}</h2>
 <dl class="ln-route">
 <div><dt>${t('Ад каго', 'От кого')}</dt><dd>${show(d.actor)}</dd></div>
 <div><dt>${t('Каму', 'Кому')}</dt><dd>${show(d.to)}</dd></div>
 </dl>
 <p>${show(d.summary)}</p>
 ${d.id === 'hague' || d.id === 'krechevsky-1927' ? `<a class="textlink" href="#geneva-1923${d.id === 'hague' ? '' : '?step=7'}">${t('Чаму з адказу знікла пасада?', 'Почему из ответа исчезла должность?')} →</a>` : ''}
 ${d.id === 'zacharka-1928' ? `<a class="textlink" href="#zacharka-1928">${t('Як удалося датаваць ліст', 'Как удалось датировать письмо')} →</a>
 <br><a class="textlink" href="#wanted?id=vilna-1928">${t('Шукаем пацвярджэнне для Захаркі', 'Ищем подтверждение для Захарки')} →</a>` : ''}
 ${['prague-petition', 'prague-followup', 'examination'].includes(d.id) ? `<a class="textlink" href="#prague-1931">${t('Дзве петыцыі з Прагі · чытаць гісторыю', 'Две петиции из Праги · читать историю')} →</a>` : ''}
 ${d.id === 'presidium-1932' ? `<a class="textlink" href="#zacharka-1932">${t('Чытаць фрагменты і разгледзець карту', 'Прочитать фрагменты и изучить карту')} →</a>` : ''}
 ${d.id === 'vilna-1934' ? `<a class="textlink" href="#vilna-1934">${t('Гісторыя пратэсту і поўны пераклад ліста', 'История протеста и полный перевод письма на белорусский')} →</a>` : ''}
 ${'links' in d && d.links ? `<div class="ln-story">${d.links.map((l) => `<a class="textlink" href="${esc(l.href)}">${show(l.label)} →</a>`).join('')}</div>` : ''}
 ${d.quote && d.translation ? `<blockquote><p>«${esc(d.quote)}»</p><footer>${t('Пераклад', 'Перевод')} · ${show(d.translation)}</footer></blockquote>` : ''}
 <h3>${t('Што пацвярджаюць крыніцы', 'Что подтверждают источники')}</h3>
 <p>${show(d.evidence)}</p>
 ${unScans(...scanRefs(d.refs))}
 <div class="ln-refs">${d.refs.map((ref) => `<a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${esc(ref.label)} ↗</a>`).join('')}</div>
 <div class="ln-links"><a href="#documents?id=${d.id}">${t('Запіс у агульным каталогу', 'Запись в общем каталоге')} →</a></div>
 ${people.length ? `<div class="ln-links"><strong>${t('Асобы', 'Люди')}</strong> ${people.join(' · ')}</div>` : ''}
 ${event ? `<div class="ln-links"><strong>${t('Падзея', 'Событие')}</strong> <a href="#event-${event.id}">${esc(eventTitle(event))}</a></div>` : ''}
 ${related.length ? `<h3>${t('Звязаныя запісы', 'Связанные записи')}</h3>${related.map((row) => `<a class="ln-related" href="${link(row.id)}">${show(row.date)} · ${show(row.title)} →</a>`).join('')}` : ''}
 <div class="ln-actions"><button type="button" class="copy" data-cite="${esc(citation)}">${t('Скапіяваць спасылку з апісаннем', 'Копировать ссылку с описанием')}</button>
 <button type="button" data-back>${t('Да падборкі', 'К подборке')}</button></div>`
}

function entry(d: Item, active: string, withRoute = false) {
  return `<button type="button" class="ln-entry" data-id="${d.id}" ${active === d.id ? 'aria-current="true"' : ''}>
 <small>${show(d.date)}${scanRefs(d.refs).length ? ' · Сканы' : ''}</small><span>${show(d.title)}</span>
 ${withRoute ? `<small>${show(d.actor)} → ${show(d.to)}</small>` : ''}</button>`
}
function timeline(rows: Item[], active: string) {
  return `<div class="ln-list">${rows
    .map(
      (d, i) =>
        (rows[i - 1]?.year === d.year ? '' : `<strong class="ln-year">${d.year}</strong>`) + entry(d, active),
    )
    .join('')}</div>`
}

function network(rows: Item[], active: string, pid: string) {
  const grouped = participantIds
    .map((id) => ({ id, items: rows.filter((row) => row.people.some((pid) => pid === id)) }))
    .filter((g) => g.items.length)
    .sort((a, b) => b.items.length - a.items.length)
  const chosen =
    grouped.find((g) => g.id === pid) ||
    grouped.find((g) => g.items.some((d) => d.id === active)) ||
    grouped[0]
  if (!chosen)
    return `<p>${t('Для гэтых запісаў пакуль няма звязаных біяграфій.', 'Для этих записей пока нет связанных биографий.')}</p>`
  return `<div class="ln-network">
 <div class="ln-people">${grouped.map((g) => `<button type="button" data-person="${g.id}" aria-pressed="${chosen.id === g.id}">${esc(personName(g.id))}<b>${g.items.length}</b></button>`).join('')}</div>
 <div class="ln-branch"><a href="#p-${chosen.id}">${esc(personName(chosen.id))} · ${t('Біяграфія', 'Биография')} →</a>
 <div class="ln-traces">${chosen.items.map((row) => entry(row, active, true)).join('')}</div></div>
 </div><p class="ln-note">${t('Сувязь з запісам можа азначаць удзел у перамовах, згадку, подпіс або атрыманне ліста. Стрэлка вядзе ад аўтара да адрасата.', 'Связь с записью может означать участие в переговорах, упоминание, подпись или получение письма. Стрелка ведёт от автора к адресату.')}</p>`
}

function select(key: string, label: string, values: Labels) {
  return `<label>${label}<select id="ln-${key}" name="${key}">${Object.entries(values)
    .map(([v, s]) => `<option value="${v}">${esc(s)}</option>`)
    .join('')}</select></label>`
}

export function renderLeague(view: HTMLElement, params: URLSearchParams) {
  const modes: Labels = {
    timeline: t('Храналогія', 'Хронология'),
    map: t('Карта', 'Карта'),
    network: t('Сувязі', 'Связи'),
  }
  const years = [...new Set(records.map((d) => d.year))]
  const people = Object.fromEntries(participantIds.map((id) => [id, personName(id)]))
  let mode = params.get('mode') || 'timeline'
  if (!Object.hasOwn(modes, mode)) mode = 'timeline'
  let active = params.get('id') || 'mediation'
  let unmount: (() => void) | undefined
  let version = 0
  const events = new AbortController()
  const { signal } = events
  view.innerHTML = `<section class="ln">
 <header class="ln-head"><div><p class="eyebrow"><span class="rule"></span>${t('Дыпламатыя', 'Дипломатия')} · ${years[0]}–${years.at(-1)}</p>
 <h1>${t('БНР і Ліга Нацый', 'БНР и Лига Наций')}</h1></div>
 <div><p>${t('Хто пісаў у Жэневу і што адказала Ліга? Тут сабраныя звароты, праекты, лісты і адказы. Запісы Рады і ўрада БНР можна паглядзець асобна.', 'Кто писал в Женеву и что ответила Лига? Здесь собраны обращения, проекты, письма и ответы. Записи Рады и правительства БНР можно посмотреть отдельно.')}</p>
 <a href="#geneva-1920">${t('Паўтары гадзіны ў Лізе Нацый', 'Полтора часа в Лиге Наций')} · 1920 →</a> · <a href="#hymans">${t('Перамовы Хіманса', 'Переговоры Хименса')} · 1921 →</a> · <a href="#geneva-1923">${t('З Гаагі ў Жэневу', 'Из Гааги в Женеву')} · 1923 →</a> · <a href="#zacharka-1928">${t('Ліст у Лугана', 'Письмо в Лугано')} · 1928 →</a> · <a href="#memorial-1929">${t('Віленскі мемарыял', 'Виленский меморандум')} · 1929 →</a> · <a href="#prague-1931">${t('Дзве петыцыі з Прагі', 'Две петиции из Праги')} · 1931–1932 →</a> · <a href="#zacharka-1932">${t('Мемарандум Захаркі', 'Меморандум Захарки')} · 1932 →</a> · <a href="#vilna-1934">${t('Пратэст з Вільні', 'Протест из Вильны')} · 1934 →</a> · <a href="#prometheus-1936">${t('Ян Станкевіч і «Праметэй»', 'Ян Станкевич и «Прометей»')} · 1936 →</a> · <a href="#wanted">${t('Шукаем дакументы', 'Ищем документы')} →</a></div></header>
 <a class="textlink" href="#documents?q=R1692">${t('Беларусы ў Польшчы · шэсць спраў', 'Белорусы в Польше · шесть дел')} · R1692, 1923–1925 →</a>
 <div class="ln-bar"><div class="ln-modes" role="group" aria-label="${t('Выгляд', 'Вид')}">${Object.entries(
   modes,
 )
   .map(([v, s]) => `<button type="button" data-mode="${v}">${s}</button>`)
   .join('')}</div>
 <div class="ln-tally"><span role="status"></span><button type="button" data-back>${t('Да спіса', 'К списку')} ↓</button><button type="button" data-csv>↓ CSV</button></div></div>
 <div class="ln-filters">
 ${select('group', t('Ад каго', 'От кого'), { all: t('Усе ўдзельнікі', 'Все участники'), ...groupLabels() })}
 ${select('topic', t('Тэма', 'Тема'), { all: t('Усе тэмы', 'Все темы'), ...topicLabels() })}
 ${select('status', t('Статус', 'Статус'), { all: t('Усе статусы', 'Все статусы'), ...statusLabels() })}
 ${select('person', t('Асоба', 'Человек'), { all: t('Усе асобы', 'Все люди'), ...people })}
 <label>${t('Год', 'Год')}<select id="ln-year" name="year"><option value="all">${t('Усе', 'Все')}</option>${years.map((y) => `<option value="${y}">${y}</option>`).join('')}</select></label>
 <button type="button" data-clear>${t('Скінуць', 'Сбросить')}</button></div>
 <div class="ln-body"><div class="ln-picker" tabindex="-1"></div>
 <article class="ln-detail" tabindex="-1"></article></div>
 <details class="ln-guide"><summary>${t('Як чытаць падборку і дзе шукаць арыгіналы', 'Как читать подборку и где искать оригиналы')}</summary>
 <p>${t('Адзін запіс можа аб’ядноўваць некалькі дакументаў. Да групы БНР аднесеныя таксама ўнутраныя лісты і планы. Дэпутацкі клуб у Вільні, пражскі і віленскі камітэты, а таксама камітэт «Праметэя» звярталіся ад свайго імя.', 'Одна запись может объединять несколько документов. В группу БНР входят и внутренние письма, и планы. Депутатский клуб в Вильне, пражский и виленский комитеты, а также комитет «Прометея» обращались от своего имени.')}</p>
 <p>${t('Копія або згадка не пацвярджае адпраўку. Атрыманне можна ўстанавіць паводле рэгістрацыі ці рассылкі ў Лізе. Рэакцыяй мог быць запыт або адмова. Урыўкі пададзеныя паводле публікацый, пераклады рэдакцыйныя.', 'Копия или упоминание не подтверждает отправку. Получение можно установить по регистрации или рассылке в Лиге. Реакцией мог быть запрос или отказ. Отрывки даны по публикациям, переводы редакционные.')}</p>
 <p>${t('У Архіве ААН у Жэневе (United Nations Archives at Geneva) звераны 18 файлаў з дасье 9659 у R586. Старонкі PDF лічым ад вокладкі. У шыфры R586/11/29545/9659 нумар дакумента — 29545, у назве файла ён стаіць апошнім. Даты ліста, рэгістрацыі і адказу могуць адрознівацца.', 'В Архиве ООН в Женеве (United Nations Archives at Geneva) сверены 18 файлов из досье 9659 в R586. Страницы PDF считаем от обложки. В шифре R586/11/29545/9659 номер документа — 29545, в имени файла он стоит последним. Даты письма, регистрации и ответа могут отличаться.')}</p>
 <a class="textlink" href="#documents?q=R586">${t('Усе запісы з шыфрам R586', 'Все записи с шифром R586')} →</a>
 <p>${t('Дасье R1692/41/31544 аб’ядноўвае тры звароты ўрада і Рады БНР, два звароты Камітэта прыгнечаных народаў і запіску польскай дэлегацыі. У справе Крачэўскага ёсць прамая спасылка на польскую запіску аб школах.', 'Досье R1692/41/31544 объединяет три обращения правительства и Рады БНР, два обращения Комитета угнетённых народов и записку польской делегации. В деле Кречевского есть прямая ссылка на польскую записку о школах.')}</p>
 <a class="textlink" href="https://archives.ungeneva.org/les-minorites-blanc-rutheniennes-en-pologne" target="_blank" rel="noopener noreferrer">United Nations Archives at Geneva · R1692/41/31544 ↗</a>
 <div class="ln-refs"><a href="https://archives.ungeneva.org/la-republique-bielorusse-blanche-ruthenienne" target="_blank" rel="noopener noreferrer">${t('Архіў ААН у Жэневе', 'Архив ООН в Женеве')} · R586 ↗</a>
 <a href="https://assets.cengage.com/gale/psm/3028000R.pdf#page=1240" target="_blank" rel="noopener noreferrer">${t('Паказальнік дакументаў Лігі', 'Указатель документов Лиги')} · Gale, PDF ↗</a>
 <a href="https://knihi-online.com/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-2.html?page=28" target="_blank" rel="noopener noreferrer">Архівы БНР · I, 2 ↗</a></div>
 </details></section>`
  const get = (s: string) => view.querySelector<HTMLElement>(s)!
  const filters = Array.from(view.querySelectorAll<HTMLSelectElement>('.ln-filters select'))
  const picker = get('.ln-picker'),
    card = get('.ln-detail'),
    body = get('.ln-body')
  const person = view.querySelector<HTMLSelectElement>('#ln-person')!
  for (const field of filters) {
    const value = params.get(field.name)
    if (value && Array.from(field.options).some((o) => o.value === value)) field.value = value
  }
  let filtered: Item[] = []
  function updateHash() {
    const q = new URLSearchParams()
    if (active) q.set('id', active)
    if (mode !== 'timeline') q.set('mode', mode)
    for (const field of filters) if (field.value !== 'all') q.set(field.name, field.value)
    history.replaceState(null, '', '#league' + (q.size ? '?' + q : ''))
    document
      .querySelector('#proposal')
      ?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(location.hash.slice(1)))
  }
  function selectRecord(id: string) {
    active = id
    card.innerHTML = detail(byId.get(id)!)
    picker.querySelectorAll<HTMLElement>('[data-id],[data-entry]').forEach((button) => {
      if ((button.dataset.id || button.dataset.entry) === id) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    })
    updateHash()
    card.focus({ preventScroll: true })
    const top = card.getBoundingClientRect().top
    if (top < 90 || top > window.innerHeight * 0.55) card.scrollIntoView({ block: 'start' })
  }
  function draw(initial = false) {
    const revision = ++version
    unmount?.()
    unmount = undefined
    const base = records.filter((row) =>
      filters.every((field) => {
        const key = field.name as 'group' | 'topic' | 'status' | 'person' | 'year'
        return field.value === 'all' || key === 'person' || String(row[key]) === field.value
      }),
    )
    filtered = base.filter((row) => person.value === 'all' || row.people.some((pid) => pid === person.value))
    const candidates = mode === 'network' ? filtered.filter((d) => d.people.length) : filtered
    const chosen = candidates.find((row) => row.id === active) || candidates[0] || filtered[0]
    active = chosen?.id || ''
    if (!initial) updateHash()
    get('.ln-tally span').textContent = `${t('Запісаў', 'Записей')} · ${filtered.length} / ${records.length}`
    get('[data-csv]').toggleAttribute('disabled', !chosen)
    get('.ln-tally [data-back]').hidden = mode !== 'timeline' || !chosen
    view
      .querySelectorAll<HTMLElement>('[data-mode]')
      .forEach((button) => button.setAttribute('aria-pressed', String(mode === button.dataset.mode)))
    body.className = 'ln-body ln-view-' + mode
    card.hidden = !chosen
    card.innerHTML = chosen ? detail(chosen) : ''
    if (!chosen) {
      picker.innerHTML = `<p>${t('Нічога не знойдзена. Змяні фільтры або скінь іх.', 'Ничего не найдено. Измени фильтры или сбрось их.')}</p>`
    } else if (mode === 'map') {
      picker.innerHTML = '<div class="ln-map"></div>'
      void import('./league-map').then(({ mountLeagueMap }) => {
        if (signal.aborted || revision !== version) return
        unmount = mountLeagueMap(
          get('.ln-map'),
          filtered.map((row) => ({
            id: row.id,
            places: row.places,
            date: local(row.date),
            title: local(row.title),
          })),
          active,
          selectRecord,
        )
      })
    } else if (mode === 'network') {
      picker.innerHTML = network(base, active, person.value)
      for (const list of picker.querySelectorAll<HTMLElement>('.ln-people,.ln-traces')) {
        const item = list.querySelector<HTMLElement>('[aria-current],[aria-pressed=true]')
        if (item && item.offsetTop + item.offsetHeight > list.clientHeight)
          list.scrollTop = item.offsetTop - 15
      }
    } else {
      picker.innerHTML = timeline(filtered, active)
      const list = get('.ln-list')
      const current = picker.querySelector<HTMLElement>('[aria-current]')
      if (current && current.offsetTop + current.offsetHeight > list.clientHeight)
        list.scrollTop = current.offsetTop - 55
    }
  }
  get('.ln-filters').addEventListener('change', () => draw(), { signal })
  view.addEventListener(
    'click',
    (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>('button')
      if (!b) return
      if (b.dataset.mode) {
        mode = b.dataset.mode
        draw()
      } else if (b.hasAttribute('data-clear')) {
        filters.forEach((field) => (field.value = 'all'))
        draw()
      } else if (b.dataset.id) selectRecord(b.dataset.id)
      else if (b.dataset.person) {
        person.value = b.dataset.person
        draw()
        picker.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true })
      } else if (b.hasAttribute('data-back')) {
        const target = picker.querySelector<HTMLElement>('[aria-current]') || picker
        target.focus({ preventScroll: true })
        picker.scrollIntoView({ block: 'start' })
      } else if (b.hasAttribute('data-csv')) exportCsv(filtered)
    },
    { signal },
  )
  draw(true)
  return () => {
    events.abort()
    unmount?.()
  }
}
