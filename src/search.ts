import { base, date, events, esc, excerpt, name, normalize, people, referenceTerms, registry, t, eventTitle } from './archive'
import kaunas from '../data/mail-kaunas.json'
import riga from '../data/mail-riga.json'
import mail from '../data/mail-1920.json'
import prague from '../data/prague-1919.json'
import ladnov from '../data/ladnov-1920.json'
import finland from '../data/finland-1919.json'
import baltic from '../data/baltic-1919.json'
import geneva1921 from '../data/geneva-1921.json'
import luzino from '../data/luzino-1920.json'
import odesa from '../data/odesa-1919.json'
import vilnia from '../data/vilnia-1920.json'
import schools from '../data/grodno-schools.json'
import belvedere from '../data/belvedere-1919.json'
import telegram from '../data/telegram-1919.json'
import press from '../data/galewski.json'
import essays from '../data/essays.json'
import atlas from '../data/atlas.json'
import geography from '../data/locations.json'
import { passportComparison, passportIndex, passportRoute, passportTitle } from './passport-index'
import { cards, cardsTitle } from './cards-index'
import { ticketsTitle } from './rada-tickets'

type Index = {
  search: (query: string) => Promise<{ results: { data: () => Promise<{ meta: { hash: string } }> }[] }>
}
let index: Promise<Index> | undefined
function load() {
  if (!index) {
    const path = base + 'pagefind/pagefind.js'
    index = import(/* @vite-ignore */ path)
  }
  return index
}
function records() {
  const out = new Map<string, { title: string; body: string; section: string }>()
  function add(id: string, title: string, section: string, body: string = '') {
    out.set(id, { title, body: normalize([title, section, body].join(' ')), section })
  }
  for (const p of people) add('p-' + p.id, name(p), p.id, JSON.stringify(p))
  for (const e of events)
    add('event-' + e.id, excerpt(eventTitle(e)), date(e), [e.id, e.y, e.dB, e.d, e.e, e.eB, e.s].join(' '))
  for (const [code, s] of Object.entries(registry)) add('source-' + code, excerpt(s.t), code, s.t + ' ' + s.l)
  for (const era of atlas.periods)
    for (const e of era.episodes)
      add('atlas?episode=' + e.id, t(e.title[0], e.title[1]), era.year, e.title.join(' '))
  for (const [id, p] of Object.entries(geography.places))
    add('map?city=' + id, t(p.be, p.ru), t('Карта', 'Карта'), p.be + ' ' + p.ru)
  const story = t('Сюжэты', 'Сюжеты')
  add('mail-kaunas', t(kaunas.title[0], kaunas.title[1]), 'Карта · 1921–1922', JSON.stringify(kaunas))
  add('mail-riga', t(riga.title[0], riga.title[1]), 'Карта · 1919–1921', JSON.stringify(riga) + ' Варшава Рыга Рига Коўна Ковно Каўнас Каунас Капенгаген Копенгаген Луцкевич Луцкевіч Ластоўскі Ластовский Лурье Лур’е Аўсянік Овсяник МЗС Даніі МИД Дании 1919 1920 1921')
  add('mail-1920', t(mail.title[0], mail.title[1]), t('Карта', 'Карта') + ' · ' + mail.date, JSON.stringify(mail) + ' Варшава Прага Берлин Берлін Рыга Рига Парыж Париж')
  add('prague-1919', t(prague.title[0], prague.title[1]), story + ' · 1919–1920', JSON.stringify(prague) + ' LCVA 582/2/30 Вершынін')
  add('ladnov-1920', t(ladnov.title[0], ladnov.title[1]), story + ' · 1920', JSON.stringify(ladnov) + ' Archives privées 13')
  add('finland-1919', t(finland.title[0], finland.title[1]), story + ' · 1919–1920', JSON.stringify(finland) + ' XII 1042 Acton Donner')
  add('baltic-1919', t(baltic.title[0], baltic.title[1]), story + ' · 1919–1920', JSON.stringify(baltic) + ' LCVA 582/2/32 582/2/40')
  add('geneva-1921', t(geneva1921.title[0], geneva1921.title[1]), story + ' · 1921', JSON.stringify(geneva1921))
  add('luzino-1920', t(luzino.title[0], luzino.title[1]), story + ' · 1920', JSON.stringify(luzino) + ' LCVA 582/2/54 Joseph Mamonko 100 000')
  add('odesa-1919', t(odesa.title[0], odesa.title[1]), story + ' · 1918–1919', JSON.stringify(odesa))
  add('vilnia-1920', t(vilnia.title[0], vilnia.title[1]), story + ' · 1920-04-30', JSON.stringify(vilnia))
  add('grodno-schools', t(schools.title[0], schools.title[1]), story + ' · 1919–1920', JSON.stringify(schools))
  add('belvedere-1919', t(belvedere.title[0], belvedere.title[1]), story + ' · 1919', JSON.stringify(belvedere))
  add('telegram-1919', t(telegram.title[0], telegram.title[1]), story + ' · 1919', JSON.stringify(telegram))
  add('rada-1919', t('Дзве Рады, два ўрады', 'Две Рады, два правительства'), story + ' · 1919',
    'Раскол Найвышэйшая Рада Высшая Рада Народная Рада Серада Середа Уласаў Власов Луцкевіч Луцкевич Ластоўскі Ластовский Цвікевіч Цвикевич 1561 1563 1572 1617 1619 582/1/4 582/2/39')
  add('bulletin-1919', t('Бюлетэнь № 1 · Прэзідыум і ўрад', 'Бюллетень № 1 · Президиум и правительство'), story + ' · 1919-12-14',
    'Бюлетэнь бюллетень 1919-12-13 Рада БНР прэзідыум президиум Ластоўскі Ластовского Крачэўскі Крэчэускі Кречевский Козіч Козич akc.1754 MBC 12954')
  add('rada-tickets', ticketsTitle(), 'LCVA 582/2/38',
    'Білет сябра Рады БНР Билет члена Рады БНР Аўсей Трахімаў Трафімаў Овсей Трохимов Евсей Трофимов 1919-11-12 1476')
  add('rada-tickets?kind=template', t('Макет дэпутацкага білета', 'Макет депутатского билета'), 'LCVA 582/2/36',
    'Макет дэпутацкага білета депутатского билета 1918 Рада БНР 00017 0172')
  add('rada-tickets?person=P001', t('Пасведчанне Язэпа Варонкі', 'Удостоверение Воронко'), 'LCVA 582/2/36',
    'Пасведчанне Удостоверение Рада БНР Язэп Варонка Воронко Joseph Woronko Bescheinigung 1918-04-08 172 00030 0203')
  add('cards', cardsTitle(), story, 'LCVA 582/1/71 Візітоўкі Візітныя карткі Визитки Визитные карточки')
  for (const owner of cards.people) {
    const groups = cards.groups.filter(g => g.owner === owner.id)
    const backs = cards.backs.filter(b => groups.some(g => g.leaves.includes(b.leaf)))
    add('cards?leaf=' + groups[0].leaves[0], t(owner.be, owner.ru), cardsTitle(),
      JSON.stringify([owner, groups, backs]))
  }
  const league = t('Ліга Нацый', 'Лига Наций')
  const leagueTerms = 'Ліга Нацый Лігі Нацый Лігу Нацый Лига Наций Лиги Наций Лигу Наций League of Nations'
  const documents = t('Дыпламатыя і ліставанне', 'Дипломатия и переписка')
  const documentTerms = 'Дыпламатыя і ліставанне Дипломатия и переписка дакументы документы'
  const wanted = t('Шукаем дакументы', 'Ищем документы')
  const wantedTerms = 'Шукаем дакументы Ищем документы'
  add('lurie', t('Ісак Лур’е і беларускі лён', 'Исак Лурье и белорусский лён'), story + ' · 1920–1921',
    'Ісак Лур’е Исак Лурье Исаак Лурье Генделиович Гендэліёвіч Lourié Lurie Езавітаў Езовитов Ластоўскі Ластовский Каган Жытлоўскі Житловский Капенгаген Копенгаген Коўна Ковно Данія Дания Børsen лён льна пресс-бюро прэс-бюро консульство гандлёвая палата торговая палата яўрэйства еврейство LCVA 582/2/54 582/1/58 582/2/58 P069')
  add(
    'centre-lithuania',
    t('Беларускі цэнтр у Літве', 'Белорусский центр в Литве'),
    story + ' · 1933–1940',
    'Беларускі цэнтр у Літве Белорусский центр в Литве Gudų veikimo centras Lietuvoje Каўнас Коўна Каунас Ковно Вільня Вильна Вильнюс Kaunas Vilnius 1938 1939 ' +
      'Клаўдзій Дуж-Душэўскі Клавдий Дуж-Душевский P017 Васіль Барысовіч Барысевіч Василий Борисович Vasil Barysevič B. Barysevič Wasyl Borysowicz ' +
      'Адам Станкевіч Станкевич Адольф Клімовіч Климович Янка Шутовіч Шутович Антон Матач І. Сіротка Сиротка Ясінскі Ясинский ' +
      'Adam Stankievič Adolf Klimovič J. Šutovič Anton Matač Janka Szutowicz Józef Jasiński I. Sirotka S. Głykowski S. Korol ' +
      'Цэнтр беларускага руху ў Літве Centr Biełaruskaha Ruchu ŭ Litvie Центр белорусского движения в Литве ' +
      'Карняк Корняк Іваноўскі Ивановский Спірыдовічава Спиридовичева Спірыдовіч Спиридович Глыкоўскі Глыковский Кароль Король ' +
      'праўленне правление спіс сяброў список членов 50 Крыніца Krynica Беларускі Асяродак Калосьсе LCVA 401/2/385 1367/1/1989 1091/1/1 1091/1/6',
  )
  add('league', t('Звароты ў Лігу Нацый', 'Обращения в Лигу Наций'), story, leagueTerms + ' БНР')
  add(
    'prometheus-1936',
    t('Ян Станкевіч і «Праметэй»', 'Ян Станкевич и «Прометей»'),
    story + ' · 1936',
    leagueTerms + ' Ян Станкевіч Ян Станкевич Іван Станкевич Jan Stankiewicz P052 Праметэй Прамэтэй Прометей Prométhée Prometheus Prometeusz Варшава Жэнева Женева R3630/1/5028/2692/Jacket1 1936 Wschód Тризуб Życie Tatarskie White Ruthenia Ruthénie Blanche русіфікацыя русификация Nicolas Livitzky Лівіцкі Ливицкий',
  )
  add(
    'hadleuski-1926',
    t('Ксёндз Вінцэнт Гадлеўскі. Ад Жодзішак да Жэневы', 'Ксендз Винцент Годлевский. От Жодишек до Женевы'),
    story + ' · 1924–1931',
    leagueTerms + ' Вінцэнт Гадлеўскі Винцент Годлевский Wincenty Godlewski Hadleŭski Жодзішкі Жодишки «Званіца ў Жодзішках» Казімір Сваяк Крыніца Браніслаў Туронак Бронислав Туронок Turonek Turonok Piotr Rogacz Пётр Рагач Пётр Рогач Ярэміч Яремич Рагуля LCVA 129/2/1039 129/2/664 127/2/419 F318-10967 387/1926 Макотаў Мокотув канкардат конкордат',
  )
  add(
    'memorial-1929',
    t('Віленскі мемарыял і канфіскацыя накладу', 'Виленский меморандум и конфискация тиража'),
    story + ' · 1929–1930',
    leagueTerms + ' Мэморыял Мемарандум Мемориал Мемарыял Вільня Вильна канфіскацыя конфискация Беларускі пасольскі клуб Белорусский депутатский клуб LCVA 131/8/82 Polona 4756 R2169/4/14354/14354 1929 1930 Ярэміч Еремич Каруза Багдановіч Богданович Рагуля Стэповіч Степович Юхневіч Юхневич',
  )
  add(
    'vilna-1934',
    t('Пратэст з Вільні', 'Протест из Вильны'),
    story + ' · 1934',
    leagueTerms + ' Пратэст з Вільні Протест из Вильны Беларускі нацыянальны камітэт у Вільні Белорусский национальный комитет в Вильне Жэнева Женева СССР 1934 Пазняк Позняк Багдановіч Богданович Манцэвіч Манцевич Клімовіч Климович Казлоўскі Козловский Сандлер Sandler Літвінаў Литвинов R3637/1/10502/10502/Jacket1 XXVI',
  )
  add(
    'prague-1931',
    t('Дзве петыцыі з Прагі', 'Две петиции из Праги'),
    story,
    leagueTerms + ' Дзве петыцыі з Прагі Дзьве пэтыцыі з Прагі Две петиции из Праги Прага Жэнева Женева 1931 1932 Васіль Русак Василий Русак Мікалай Вяршынін Николай Вершинин Сокаль Sokal Абвестка R2170/4/28052/14354 R2170/4/30626/14354 R2170/4/32885/14354 R2170/4/33421/14354 4405/31 C.905.1931.I C.315.1932.I',
  )
  add(
    'geneva-1920',
    t('Паўтары гадзіны ў Лізе Нацый. Жэнева, 1920', 'Полтора часа в Лиге Наций. Женева, 1920'),
    story + ' · 1920',
    leagueTerms +
      ' Паўтары гадзіны ў Лізе Нацый Полтора часа в Лиге Наций Жэнева Женева Genève 1920 Ластоўскі Ластовский Lastowsky Ладноў Ладнов Ladnoff Дэні Дені Дени Pierre Denis П\'ер Дэні Пьер Дени Манту Mantoux Друмонд Друммонд Drummond Кольбан Colban Шардыньі Шардиньи Chardigny плебісцыт плебисцит Віленшчына Виленщина аўтаномія автономия мемарандум меморандум дадатак дополнение Палітычная секцыя Политическая секция Section Politique R586/11/9659/9659 R586/11/9682/9659 9659 9682 20/4/474 Романсхорн Romanshorn пашпарт паспорт 101',
  )
  add(
    'geneva-1923',
    t('Чаму з адказу знікла пасада?', 'Почему из ответа исчезла должность?'),
    story + ' · 1923–1927',
    leagueTerms + ' Гаага Жэнева Женева Беласток Белосток цыркуляр циркуляр 302 R586/11/29545/9659 R586/11/57851/9659 R1588/40/13669/13669',
  )
  add(
    'zacharka-1928',
    t('Ліст Васіля Захаркі ў Лугана', 'Письмо Василия Захарки в Лугано'),
    story + ' · 1928',
    leagueTerms + ' R1829/1A/781/173 R1829-1A-173-781 V. Zacharko Васіль Захарка Василий Захарко мемарыял мемориал Вільня Вильна Вильно Гродна Гродно Лугана Лугано Lugano sans titre форма A Form A №5 №35',
  )
  add(
    'zacharka-1932',
    t('Мемарандум Васіля Захаркі ў Лігу Нацый', 'Меморандум Василия Захарки в Лигу Наций'),
    story + ' · 1932',
    leagueTerms + ' R1876/1A/39922/39922 R1876-1A-39922-39922 V. Zacharko Васіль Захарка Василий Захарко мемарандум меморандум Вільня Вильна форма A Form A Sent Женева Прага',
  )
  add(
    'zacharka-1932?part=form-a',
    t('Што азначала Form A?', 'Что означала Form A?'),
    story + ' · 1927 / 1932',
    leagueTerms + ' R1458/29/16250/16250 R1458-29-16250-16250 227175 Form A Form B форма A форма А форма B форма В цыркуляр циркуляр №11 пацвярджэнне атрымання подтверждение получения Захарка Захарко',
  )
  add('documents', documents, story, documentTerms)
  add('wanted', wanted, story, wantedTerms)
  async function addCollections() {
    const [ln, docs, issuance] = await Promise.allSettled([
      import('../data/league.json'),
      import('../data/documents.json'),
      import('../data/passport-issuance.json'),
    ])
    if (issuance.status === 'fulfilled') {
      for (const s of issuance.value.steps) {
        add('passport-issuance?id=' + s.id, t(s.title[0], s.title[1]), guide + ' · ' + s.date,
          ['Архівы БНР Архивы БНР', s.source, s.source.replace('№ ', '№'), ...s.title, ...s.body, ...s.people,
            ...(s.rates ?? []).flatMap((r) => [r.marks, ...r.label])].join(' '))
      }
    }
    const correspondence = ln.status === 'fulfilled' ? ln.value.default.records : []
    const archive = docs.status === 'fulfilled' ? docs.value.default : undefined
    const rows = [
      ...correspondence.map((r) => ({
        r,
        route: 'league',
        section: league,
        keywords: [leagueTerms, r.quote, ...(r.translation ?? [])],
      })),
      ...(archive?.records ?? []).map((r) => ({
        r,
        route: 'documents',
        section: r.format === 'press' ? t('Прэса', 'Пресса') : documents,
        keywords: [documentTerms, r.verse, ...r.events],
      })),
    ]
    for (const { r, route, section, keywords } of rows) {
      const names = people
        .filter((p) => r.people.some((id) => id === p.id))
        .flatMap((p) => [p.id, name(p, 'be'), name(p, 'ru'), p.варианты_написания])
      const terms = [
        ...keywords,
        r.id,
        r.year,
        ...r.title,
        ...r.date,
        ...r.actor,
        ...r.to,
        ...r.summary,
        ...r.evidence,
        ...names,
        ...r.refs.flatMap(referenceTerms),
      ]
      add(
        route + '?id=' + r.id,
        t(r.title[0], r.title[1]),
        section + ' · ' + t(r.date[0], r.date[1]),
        terms.join(' ').replace(/№\s+(\d+)/g, '№$1'),
      )
    }
    for (const w of archive?.wanted ?? []) {
      const related = w.document.startsWith('passport-')
        ? out.get('passports?id=' + w.document.slice('passport-'.length))
        : (out.get('documents?id=' + w.document) ?? out.get('league?id=' + w.document))
      const terms = [wantedTerms, w.id, w.document, ...w.title, ...w.need, ...w.where, related?.body]
      add(
        'wanted?id=' + w.id,
        t(w.title[0], w.title[1]),
        wanted,
        terms.join(' ').replace(/№\s+(\d+)/g, '№$1'),
      )
    }
  }
  const collection = t('Пашпарты БНР', 'Паспорта БНР')
  add('passports', collection, story, 'Пашпарты БНР Паспорта БНР passports')
  add('galewski', t(press.title[0], press.title[1]), collection, JSON.stringify(press))
  const guide = t('Як выдавалі пашпарты БНР', 'Как выдавали паспорта БНР')
  add('passport-issuance', guide, story, 'Як выдавалі пашпарты БНР Как выдавали паспорта БНР консульства бланкі бланки тарыф тариф 1919 1920 1921 1922')
  for (const p of passportIndex) {
    const body = ['Пашпарт Пашпарты Паспорт Паспорта passport БНР', ...p.holder, p.keywords, ...p.links]
    const number = p.number || p.probableNumber
    if (number) body.push('№' + number)
    add(passportRoute(p), passportTitle(p), collection, body.join(' '))
  }
  add(passportComparison.route, t(...passportComparison.title), t('Параўнанне дакументаў', 'Сравнение документов'),
    ['Пашпарт Паспорт', ...passportComparison.numbers.map((n) => '№' + n), passportComparison.keywords].join(' '))
  add('passport', t('Пашпарт БНР', 'Паспорт БНР'), story, 'Пашпарт Паспорт')
  add(
    'passport?document=libin',
    t('Пашпарт № 734/540 Куіны Лібінай', 'Паспорт № 734/540 Куины Либиной'),
    t('Берлін · 1923', 'Берлин · 1923'),
    'Kuina Libin Куіна Лібіна Куина Либина Либиной Лібінай 734/540',
  )
  add(
    'hymans',
    t('Перамовы Хіманса', 'Переговоры Хименса'),
    story,
    'Перамовы Хіманса Переговоры Хименса 1921',
  )
  add('charters', t('Тры Устаўныя граматы', 'Три Уставные грамоты'), story, 'грамота грамата')
  add('lesson', t('Для настаўнікаў', 'Для учителей'), story)
  for (const k of ['resume', 'disp'] as const) {
    const split = (s: string) =>
      s.split(k === 'resume' ? /^### \d+\. /m : /^\d+\.\s+/m).filter((x) => x.trim())
    const be = split(essays[k === 'resume' ? 'resumeB' : 'dispB'])
    split(essays[k]).forEach((ru, i) =>
      add(
        (k === 'resume' ? 'r-' : 'issue-') + (i + 1),
        excerpt(t(be[i], ru).replaceAll('**', '').split('\n')[0]),
        story,
        be[i] + ' ' + ru,
      ),
    )
  }
  return { out, addCollections }
}
export function attachSearch() {
  const box = document.querySelector<HTMLDialogElement>('#searchBox')!
  const input = box.querySelector<HTMLInputElement>('#query')!
  const hint = box.querySelector<HTMLElement>('#searchHint')!
  const results = box.querySelector<HTMLElement>('#results')!
  let listing: ReturnType<typeof records>['out'],
    version = 0
  function open() {
    const current = records()
    listing = current.out
    box.showModal()
    input.placeholder = t('Імя, месца, падзея, крыніца…', 'Имя, место, событие, источник…')
    input.select()
    void search()
    // Keep local search responsive while the optional correspondence index loads.
    void current.addCollections().then(
      () => {
        if (box.open && listing === current.out && input.value.trim()) void search()
      },
      () => {
        /* Other collections remain searchable offline. */
      },
    )
  }
  document.querySelector<HTMLButtonElement>('#find')!.onclick = open
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      open()
    }
  })
  box.addEventListener('click', (e) => {
    if (
      (e.target as Element).closest('a') ||
      (e.target === box &&
        !(
          e.clientX >= box.getBoundingClientRect().left &&
          e.clientX <= box.getBoundingClientRect().right &&
          e.clientY >= box.getBoundingClientRect().top &&
          e.clientY <= box.getBoundingClientRect().bottom
        ))
    )
      box.close()
  })
  input.oninput = search
  async function search() {
    const stamp = ++version,
      q = normalize(input.value)
    function show(hits: string[]) {
      if (stamp !== version) return
      hint.textContent = q
        ? t('Вынікаў', 'Результатов') + ' · ' + hits.length
        : t('Папулярныя раздзелы', 'Основные разделы')
      results.innerHTML = hits
        .map((id) => {
          const x = listing.get(id)!
          return `<a href="#${esc(id)}"><small>${esc(x.section)}</small><span>${esc(x.title)}</span></a>`
        })
        .join('')
    }
    if (!q) {
      show(['charters', 'documents', 'wanted', 'passports', 'passport', 'league', 'hymans', 'lesson'])
      return
    }
    const keys = q.split(/\s+/)
    const matches = [...listing].filter(([, v]) => keys.every((word) => v.body.includes(word)))
    const rank = (x: (typeof matches)[number][1]) =>
      normalize(x.section) === q ? 0 : normalize(x.title).includes(q) ? 1 : 2
    const hits = matches.sort((a, b) => rank(a[1]) - rank(b[1])).map(([k]) => k)
    show(hits)
    if (q.length < 3 || !import.meta.env.PROD) return
    try {
      const engine = await load()
      if (stamp !== version) return
      const response = await engine.search(q)
      const extra: string[] = []
      const pages = await Promise.all(response.results.slice(0, 40).map((r) => r.data()))
      if (stamp !== version) return
      for (const {
        meta: { hash },
      } of pages) {
        const page = /^(passports\?id=[a-z-]+)&page=(\d+)$/.exec(hash)
        if (page) {
          const record = listing.get(page[1])
          if (!record || hits.includes(page[1])) continue
          listing.set(hash, {
            ...record,
            body: '',
            section: record.section + ' · ' + t('выява', 'изображение') + ' ' + page[2],
          })
        }
        if (listing.has(hash)) extra.push(hash)
      }
      show([...new Set([...hits, ...extra])])
    } catch {
      /* Direct title, metadata and biography search works even without WebAssembly. */
    }
  }
}
