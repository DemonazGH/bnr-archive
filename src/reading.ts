import { t, lang, base, byYear, events, esc, prose, navTitle, inline } from './archive'
import geneva1921 from '../data/geneva-1921.json'
import luzino from '../data/luzino-1920.json'
import schools from '../data/grodno-schools.json'
import belvedere from '../data/belvedere-1919.json'
import telegram from '../data/telegram-1919.json'
import essays from '../data/essays.json'
import dict from '../data/essay-links.json'
import places from '../data/locations.json'

function stories() {
  const cards = [
    [
      'charters',
      '1918',
      t('Тры Устаўныя граматы', 'Три Уставные грамоты'),
      t(
        'Як узнікла рэспубліка і калі абвясцілі незалежнасць?',
        'Как возникла республика и когда провозгласили независимость?',
      ),
    ],
    [
      'issue-3',
      '1919–1920',
      t('Чаму з’явіліся дзве Рады?', 'Почему появились две Рады?'),
      t(
        'Параўнай склад і паўнамоцтвы Народнай і Найвышэйшай Радаў.',
        'Сравни состав и полномочия Народной и Высшей Рад.',
      ),
    ],
    [
      'belvedere-1919',
      '1919-11-20 — 21',
      t(belvedere.title[0], belvedere.title[1]),
      t(belvedere.teaser[0], belvedere.teaser[1]),
    ],
    [
      'bulletin-1919',
      '1919-12-14',
      t('Бюлетэнь № 1', 'Бюллетень № 1'),
      t('Хто ўвайшоў у прэзідыум Рады і ва ўрад Ластоўскага? Знайдзі кожнае імя на аркушы.', 'Кто вошёл в президиум Рады и в правительство Ластовского? Найди каждое имя на листе.'),
    ],
    [
      'telegram-1919',
      '1919-12-17',
      t(telegram.title[0], telegram.title[1]),
      t(telegram.teaser[0], telegram.teaser[1]),
    ],
    [
      'grodno-schools',
      '1919–1920',
      t(schools.title[0], schools.title[1]),
      t(schools.teaser[0], schools.teaser[1]),
    ],
    [
      'baltic-1919',
      '1919–1920',
      t('Балтыйская місія Клаўдзія Дуж-Душэўскага', 'Балтийская миссия Клавдия Дуж-Душевского'),
      t('Прасочым шлях ад Вільні да Тампэрэ. Што расказваюць пра пашпартны аддзел білеты за 250 марак?', 'Проследим путь от Вильни до Тампере. Что рассказывают о паспортном отделе билеты за 250 марок?'),
    ],
    [
      'finland-1919',
      '1919–1920',
      t('Фінляндыя і БНР. Што адбылося пасля прызнання?', 'Финляндия и БНР. Что произошло после признания?'),
      t('Ад мемарандума Душэўскага да сняданку ў лорда Актана. Сем эпізодаў на схеме сувязяў.', 'От меморандума Душевского до завтрака у лорда Актона. Семь эпизодов на схеме связей.'),
    ],
    [
      'prague-1919',
      '1919–1920',
      t('Мікалай Вяршынін і прадстаўніцтва БНР у Празе', 'Николай Вершинин и представительство БНР в Праге'),
      t('Каму Луцкевіч прасіў перадаць вестку пра забарону на выезд? Выберы горад на схеме.', 'Кому Луцкевич просил передать известие о запрете на выезд? Выбери город на схеме.'),
    ],
    [
      'ladnov-1920',
      '1920-12-14',
      t('Хто выступаў ад Беларусі ў Жэневе?', 'Кто выступал от Беларуси в Женеве?'),
      t('Вячэра ў Dumont у запрашэнні, нататках Ластоўскага і эстонскім бюлетэні.', 'Ужин в Dumont в приглашении, заметках Ластовского и эстонском бюллетене.'),
    ],
    [
      'odesa-1919',
      '1918–1919',
      t('Консульства БНР у Адэсе', 'Консульство БНР в Одессе'),
      t('Два эшалоны дадому і дарога самога консула. Прасочым шлях Сцяпана Некрашэвіча па рахунку за праезд.', 'Два эшелона домой и дорога самого консула. Проследим путь Степана Некрашевича по счёту за проезд.'),
    ],
    [
      'geneva-1921',
      '1921-06-27',
      t(geneva1921.title[0], geneva1921.title[1]),
      t(geneva1921.teaser[0], geneva1921.teaser[1]),
    ],
    [
      'luzino-1920',
      '1920',
      t(luzino.title[0], luzino.title[1]),
      t(luzino.teaser[0], luzino.teaser[1]),
    ],
    [
      'vilnia-1920',
      '1920-04-30',
      t('Дзевяць подпісаў за незалежнасць Беларусі', 'Девять подписей за независимость Беларуси'),
      t('Хто падпісаў віленскую заяву? Прасочым сувязі па сямі дакументах.', 'Кто подписал виленское заявление? Проследим связи по семи документам.'),
    ],
    [
      'passport',
      '1918–1925',
      t('Пашпарт БНР', 'Паспорт БНР'),
      t(
        'Дзе выдавалі пашпарты і як імі карысталіся за мяжой?',
        'Где выдавали паспорта и как ими пользовались за границей?',
      ),
    ],
    [
      'league',
      '1920–1936',
      t('Звароты ў Лігу Нацый', 'Обращения в Лигу Наций'),
      t(
        'Хто пісаў у Жэневу ад імя БНР і на якія лісты адказала Ліга?',
        'Кто писал в Женеву от имени БНР и на какие письма ответила Лига?',
      ),
    ],
    [
      'cards',
      'LCVA 582/1/71',
      t('Візітоўкі БНР', 'Визитки БНР'),
      t('Якія пасады пазначалі на візітоўках і што дапісвалі ад рукі?', 'Какие должности указывали на визитках и что дописывали от руки?'),
    ],
    [
      'lurie',
      '1920–1921',
      t('Ісак Лур’е і беларускі лён', 'Исак Лурье и белорусский лён'),
      t('Як кіраўнік прэс-бюро хацеў адкрыць консульства ў Капенгагене?', 'Как руководитель пресс-бюро хотел открыть консульство в Копенгагене?'),
    ],
    [
      'centre-lithuania',
      '1933–1940',
      t('Беларускі цэнтр у Літве', 'Белорусский центр в Литве'),
      t(
        'Хто кіраваў цэнтрам у Каўнасе і Вільні? Як прымалі новых сяброў?',
        'Кто руководил центром в Каунасе и Вильне? Как принимали новых членов?',
      ),
    ],
    [
      'r-disp',
      t('7 пытанняў', '7 вопросов'),
      t('Спрэчныя пытанні', 'Спорные вопросы'),
      t(
        'Чаму крыніцы разыходзяцца ў датах і ацэнках падзей?',
        'Почему источники расходятся в датах и оценках событий?',
      ),
    ],
    [
      'lesson',
      t('10 хвілін', '10 минут'),
      t('Заданне для ўрока', 'Задание для урока'),
      t(
        'Знайдзі ў граматах, што змянілася 9 і 25 сакавіка 1918 года.',
        'Установи по грамотам, что изменилось 9 и 25 марта 1918 года.',
      ),
    ],
  ]
  const links = cards.map(([id, year, h, d]) => {
    const story = `<a class="storyLink" href="#${id}"><span class="code">${year} <i>↗</i></span><h2>${h}</h2><p>${d}</p></a>`
    if (id === 'league')
      return `<div class="passportStory">${story}<a class="textlink" href="#geneva-1920">${t('Паўтары гадзіны ў Лізе Нацый', 'Полтора часа в Лиге Наций')} · 1920 →</a><br>
      <a class="textlink" href="#hymans">${t('Перамовы Хіманса', 'Переговоры Хименса')} · 1921 →</a><br>
      <a class="textlink" href="#geneva-1923">${t('З Гаагі ў Жэневу', 'Из Гааги в Женеву')} · 1923 →</a><br>
      <a class="textlink" href="#zacharka-1928">${t('Ліст у Лугана', 'Письмо в Лугано')} · 1928 →</a><br>
      <a class="textlink" href="#hadleuski-1926">${t('Справа ксяндза Гадлеўскага', 'Дело ксендза Годлевского')} · 1926 →</a><br>
      <a class="textlink" href="#memorial-1929">${t('Віленскі мемарыял', 'Виленский меморандум')} · 1929 →</a><br>
      <a class="textlink" href="#prague-1931">${t('Дзве петыцыі з Прагі', 'Две петиции из Праги')} · 1931–1932 →</a><br>
      <a class="textlink" href="#zacharka-1932">${t('Мемарандум Захаркі', 'Меморандум Захарки')} · 1932 →</a><br>
      <a class="textlink" href="#vilna-1934">${t('Пратэст з Вільні', 'Протест из Вильны')} · 1934 →</a><br>
      <a class="textlink" href="#prometheus-1936">${t('Ян Станкевіч і «Праметэй»', 'Ян Станкевич и «Прометей»')} · 1936 →</a></div>`
    if (id === 'issue-3')
      return `<div class="passportStory">${story}<a class="textlink" href="#rada-1919">${t('Параўнаць два ўрады', 'Сравнить два правительства')} · 1919 →</a></div>`
    if (id !== 'passport') return story
    return `<div class="passportStory">${story}
      <a class="textlink" href="#passport-issuance">${t('Як выдавалі пашпарты БНР', 'Как выдавали паспорта БНР')} →</a><br>
      <a class="textlink" href="#passports">${t('Калекцыя пашпартоў', 'Коллекция паспортов')} →</a></div>`
  })
  return `<div class="stories">${links.join('')}</div>`
}
export function homeFeatures() {
  const years = byYear.filter((y) => y <= 1925)
  const n = years.map((y) => events.filter((e) => e.y === y).length)
  return `<section class="yearsBlock">
 <div><p class="eyebrow">1917 — 1925</p><h2>${t('Падзеі па гадах', 'События по годам')}</h2>
 <a href="#timeline" class="textlink">${t('Уся храналогія да 1970 года', 'Вся хронология до 1970 года')} →</a></div>
 <div class="yearBars">${years.map((y, i) => `<a href="#timeline?year=${y}" aria-label="${y} · ${t('Падзеі', 'События')} ${n[i]}"><span>${n[i]}</span><i style="height:${Math.round((n[i] / Math.max(...n)) * 66)}px"></i><b>${y}</b></a>`).join('')}</div></section>
 <div class="sectionHead"><h2>${t('Гістарычныя сюжэты', 'Исторические сюжеты')}</h2><a class="textlink" href="#stories">${t('Усе сюжэты', 'Все сюжеты')} →</a></div>${stories()}
 <a class="mapLead" href="#map"><span><span class="eyebrow">${Object.keys(places.places).length} ${t('гарадоў', 'городов')}</span><strong>${t('Геаграфія БНР', 'География БНР')}</strong>${t('Ад Мінска да Прагі. Урады, місіі і лёсы людзей.', 'От Минска до Праги. Правительства, миссии и судьбы людей.')}</span><b>${t('Адкрыць карту', 'Открыть карту')} ↗</b></a>`
}
const headings = () =>
  (lang === 'be' ? essays.resumeB : essays.resume)
    .split(/^### \d+\. /m)
    .filter((s) => s.trim())
    .map((part) => {
      const [h, ...body] = part.split('\n')
      return [h, body.join('\n')]
    })
function essay(view: string) {
  const sections = headings()
  const links = dict[lang]
  const disputed = view === 'r-disp' || view.startsWith('issue-')
  const index = Number(view.split('-')[1]) - 1
  const list = (lang === 'be' ? essays.dispB : essays.disp).split(/^\d+\.\s+/m).filter((s) => s.trim())
  const toc = `<nav class="toc" aria-label="${t('Змест', 'Содержание')}">${[
    ...sections,
    [t('Спрэчныя пытанні', 'Спорные вопросы')],
  ]
    .map(([h], i) => {
      const key = i < sections.length ? 'r-' + (i + 1) : 'r-disp'
      return `<a ${view === key || (disputed && key === 'r-disp') ? 'aria-current="page"' : ''} href="#${key}">${esc(h)}</a>`
    })
    .join('')}</nav>`
  const title = disputed ? t('Спрэчныя пытанні', 'Спорные вопросы') : sections[index][0]
  const branches = `<div class="actions">
    <a class="textlink" href="#rada-1919">${t('Дзве Рады і два ўрады па датах', 'Две Рады и два правительства по датам')} →</a>
    <a class="textlink" href="#bulletin-1919">${t('Бюлетэнь № 1 · склад урада', 'Бюллетень № 1 · состав правительства')} →</a>
    <a class="textlink" href="#atlas?era=1919&episode=supreme">${t('Найвышэйшая Рада', 'Высшая Рада')} ↗</a>
    <a class="textlink" href="#atlas?era=1919&episode=popular">${t('Народная Рада', 'Народная Рада')} ↗</a>
    <a class="textlink" href="#atlas?era=1919&view=leadership">${t('Параўнаць дзве галіны', 'Сравнить две ветви')} →</a></div>`
  const issues = list.map(
    (
      line,
      i,
    ) => `<article class="issue"><a class="code" href="#issue-${i + 1}">${t('Пытанне', 'Вопрос')} 0${i + 1} ↗</a>${prose(line, links)}
 ${i === 2 ? branches : ''}
 <a class="textlink" href="#event-${['E010', 'E013', 'E041', 'E039', 'E091', 'E079', 'E112'][i]}">${t('Запіс у храналогіі', 'Запись в хронологии')} →</a></article>`,
  )
  const content = disputed
    ? view === 'r-disp'
      ? issues.join('')
      : issues[index]
    : prose(sections[index][1], links)
  const next = sections[index + 1]
  return `${navTitle(title, t('Нарыс гісторыі БНР', 'Очерк истории БНР'))}<div class="reader">${toc}<div class="prose">${content}
 ${!disputed ? `<a class="next" href="#${next ? 'r-' + (index + 2) : 'r-disp'}">${next ? esc(next[0]) : t('Спрэчныя пытанні', 'Спорные вопросы')} →</a>` : ''}</div></div>`
}
function charters() {
  const texts = [
    [
      t('21 лютага', '21 февраля'),
      t('Народны сакратарыят', 'Народный секретариат'),
      t(
        'Выканкам Рады Усебеларускага з’езда абвясціў сябе часовай уладай. У грамаце паведамляецца пра пачатак працы Народнага сакратарыята. Яго склад збіраліся апублікаваць асобна.',
        'Исполком Рады Всебелорусского съезда объявил себя временной властью. Грамота сообщает о начале работы Народного секретариата. Его состав собирались опубликовать отдельно.',
      ),
      'E006',
    ],
    [
      t('9 сакавіка', '9 марта'),
      t('Абвяшчэнне рэспублікі', 'Провозглашение республики'),
      t(
        'У пунктах 3 і 4 Рада атрымала заканадаўчыя паўнамоцтвы да склікання Сойма. Выканаўчыя функцыі належалі Народнаму сакратарыяту, якога прызначала Рада.',
        'По пунктам 3 и 4 Рада получила законодательные полномочия до созыва Сейма. Исполнительные функции принадлежали Народному секретариату, который назначала Рада.',
      ),
      'E008',
    ],
    [
      t('25 сакавіка', '25 марта'),
      t('Незалежнасць', 'Независимость'),
      t(
        'Рада абвясціла БНР незалежнай дзяржавай. У дакуменце пацвярджаюцца правы і вольнасці, абвешчаныя 9 сакавіка.',
        'Рада провозгласила БНР независимым государством. Документ подтверждает права и свободы, объявленные 9 марта.',
      ),
      'E010',
    ],
  ]
  return `${navTitle(t('Тры Устаўныя граматы', 'Три Уставные грамоты'), t('Мінск · 1918', 'Минск · 1918'))}
 <div class="columns"><div class="prose">${texts.map(([d, title, body, id], i) => `<section class="issue"><a href="#event-${id}" class="code">${d} 1918 ↗</a><h2>${title}</h2><p>${body} ${inline('S0' + (i + 1))}</p><a class="pl" href="https://www.radabnr.org/usthramaty/hramata${i + 1}/" rel="noopener" target="_blank">${t('Тэкст граматы', 'Текст грамоты')} ↗</a></section>`).join('')}
 <a class="textlink" href="#issue-1">${t('Чаму ў крыніцах згадваецца і 24 сакавіка?', 'Почему в источниках упоминается и 24 марта?')} →</a></div>
 <figure class="documentPhoto"><a href="${base}photos/charter.png" target="_blank" rel="noopener"><img src="${base}photos/charter.png" width="700" height="1141" alt="${t('Трэцяя Устаўная грамата', 'Третья Уставная грамота')}"/></a>
 <figcaption>${t('Трэцяя Устаўная грамата Рады БНР', 'Третья Уставная грамота Рады БНР')} · <a href="https://commons.wikimedia.org/wiki/File:BNR_Third_charter.png">Wikimedia Commons ↗</a></figcaption></figure></div>`
}
function lesson() {
  const tasks = [
    [
      t('Чым адрозніваюцца 9 і 25 сакавіка 1918 года?', 'Чем различаются 9 и 25 марта 1918 года?'),
      t(
        'Прачытай Другую і Трэцюю граматы. Выпішы па адным сказе, які паказвае, што змянілася.',
        'Прочитай Вторую и Третью грамоты. Выпиши по одному предложению, которое показывает, что изменилось.',
      ),
      'charters',
      t('Граматы', 'Грамоты'),
    ],
    [
      t('Хто за што адказваў?', 'Кто за что отвечал?'),
      t(
        'Параўнай Язэпа Варонку і Янку Сераду. Назаві орган, у які яны абодва ўваходзілі, і растлумач розніцу паміж іх ролямі на пасяджэнні.',
        'Сравни Язэпа Воронко и Янку Середу. Назови орган, в который они оба входили, и объясни разницу их ролей на заседании.',
      ),
      'atlas?era=1918&person=P001&with=P002',
      t('Параўнаць ролі', 'Сравнить роли'),
    ],
    [
      t('Чым пацвярджаецца ўдзел?', 'Чем подтверждается участие?'),
      t(
        'Знайдзі імёны ў тэксце граматы і ў рэканструкцыі пасяджэння. Ці пацвярджае тэкст граматы, хто выступаў? Запішы крыніцу кожнага адказу.',
        'Найди имена в тексте грамоты и в реконструкции заседания. Подтверждает ли сама грамота, кто выступал? Запиши источник каждого ответа.',
      ),
      'issue-1',
      t('Спрэчнае пытанне', 'Спорный вопрос'),
    ],
  ]
  return `${navTitle(t('Як абвяшчалі незалежнасць?', 'Как провозглашали независимость?'), t('Для настаўнікаў · 10 хвілін', 'Для учителей · 10 минут'))}
 <div class="document">${tasks.map(([h, p, ref, a], i) => `<section class="issue"><h2>${i + 1}. ${h}</h2><p>${p}</p><a href="#${ref}" class="textlink">${a} →</a><div class="answer"></div></section>`).join('')}
 <h2>${t('Для праверкі', 'Для проверки')}</h2><a class="pl" href="https://www.svaboda.org/a/29058847.html" target="_blank" rel="noopener">Сяргей Шупа · «Падарожжа ў БНР», 5 ↗</a>
 <p class="printOnly">https://demonazgh.github.io/bnr-archive/#lesson</p></div>`
}
function contribute(params: URLSearchParams) {
  const raw = params.get('ref') || 'home'
  const ref = /^[a-zA-Z0-9?=&_.%-]{1,250}$/.test(raw) ? raw : 'home'
  const request = /^wanted\?id=([a-z0-9-]+)$/.exec(ref)?.[1]
  const title = request
    ? t('Паведаміць пра знаходку', 'Сообщить о находке')
    : t('Прапанаваць удакладненне', 'Предложить уточнение')
  const intro = request
    ? t(
        'Коратка апішы дакумент і пазнач, дзе яго можна знайсці. Не дадавай фотаздымкаў, прыватных матэрыялаў і асабістых звестак.',
        'Кратко опиши документ и укажи, где его можно найти. Не добавляй фотографии, частные материалы и личные данные.',
      )
    : t(
        'Пазнач запіс, прапанаваную змену і крыніцу. Рэдактар зможа праверыць іх перад публікацыяй.',
        'Укажи запись, предлагаемую правку и источник. Редактор сможет проверить их перед публикацией.',
      )
  const evidence = request
    ? t('Адкрытая спасылка або архіўны шыфр', 'Открытая ссылка или архивный шифр')
    : t('Крыніца, старонка або архіўны шыфр', 'Источник, страница или архивный шифр')
  const hint = request
    ? t(
        'Калі няма адкрытай спасылкі, дастаткова шыфра.',
        'Если нет открытой ссылки, достаточно архивного шифра.',
      )
    : t('Не дадавай прыватных звестак.', 'Не добавляй личные данные.')
  return `${navTitle(title, t('Удзел у праекце', 'Участие в проекте'))}
 <div class="document"><p>${intro}</p>
 <form id="correction" data-request="${esc(request ?? '')}">
 <label>${request ? t('Спасылка на запыт', 'Ссылка на запрос') : t('Запіс архіва', 'Запись архива')}<input name="record" required maxlength="360" value="${esc(location.origin + location.pathname + '#' + ref)}"/></label>
 <label>${request ? t('Што ўдалося знайсці', 'Что удалось найти') : t('Што трэба змяніць', 'Что нужно изменить')}<textarea name="change" required rows="4" maxlength="850"></textarea></label>
 <label>${evidence}<textarea name="evidence" required rows="2" maxlength="450"></textarea></label>
 <p class="hint">${t('Чарнавік застаецца ў браўзеры. Для адпраўкі праз GitHub патрэбны акаўнт. Паведамленне будзе публічным пасля пацвярджэння на GitHub.', 'Черновик остаётся в браузере. Для отправки через GitHub нужен аккаунт. Сообщение станет публичным после подтверждения на GitHub.')} ${hint}</p>
 <div class="actions"><button type="submit" class="primary">${request ? t('Падрыхтаваць паведамленне', 'Подготовить сообщение') : t('Падрыхтаваць праверку', 'Подготовить правку')}</button></div>
 </form><div id="draft" hidden></div></div>`
}
export function prepareCorrection(form: HTMLFormElement) {
  const data = new FormData(form)
  const request = form.dataset.request
  const body = [data.get('record'), data.get('change'), data.get('evidence')].join('\n\n')
  const url = new URL('https://github.com/DemonazGH/bnr-archive/issues/new')
  const title = request
    ? t('Знаходка для архіва БНР', 'Находка для архива БНР') + ' · ' + request
    : t('Удакладненне запісу БНР', 'Уточнение записи БНР')
  url.searchParams.set('title', title)
  url.searchParams.set('body', body)
  const div = document.querySelector<HTMLElement>('#draft')!
  div.hidden = false
  div.innerHTML = `<p>${t('Чарнавік гатовы. Нічога не адпраўлена.', 'Черновик готов. Ничего не отправлено.')}</p><div class="actions">
 <a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer" class="textlink">${t('Адкрыць на GitHub', 'Открыть на GitHub')} ↗</a>
 <a class="textlink" download="${request ? 'bnr-finding.txt' : 'bnr-correction.txt'}" href="data:text/plain;charset=utf-8,${encodeURIComponent(body)}">${t('Захаваць тэкст', 'Сохранить текст')} ↓</a></div>`
  div.querySelector('a')!.focus()
}
export function reading(view: string, params: URLSearchParams) {
  if (/^r-([1-5]|disp)$|^issue-[1-7]$/.test(view)) return essay(view)
  switch (view) {
    case 'charters':
      return charters()
    case 'contribute':
      return contribute(params)
    case 'lesson':
      return lesson()
    case 'stories':
      return (
        navTitle(t('Сюжэты', 'Сюжеты'), t('Гісторыя ў дакументах', 'История в документах')) +
        stories() +
        `<div class="document"><h2>${t('Нарыс гісторыі БНР', 'Очерк истории БНР')}</h2><ul class="related">${headings()
          .map(([h], i) => `<li><a href="#r-${i + 1}">${esc(h)} →</a></li>`)
          .join(
            '',
          )}</ul><a href="#lesson" class="textlink">${t('Заданне для ўрока', 'Задание для урока')} →</a></div>`
      )
    case 'about':
      return (
        navTitle(t('Пра архіў', 'Об архиве'), '1917 — 1970') +
        `<div class="document prose"><p>${t('Матэрыялы ахопліваюць час ад 1917 года да эпілогу 1970 года. Гэта межы калекцыі.', 'Материалы охватывают время с 1917 года до эпилога 1970 года. Это границы коллекции.')}</p>
 <p>${t('Аснова каталога — працоўныя тамы даследавання, біяграфічная табліца і пазнейшыя дапаўненні. Даты, ролі і меркаванні могуць мець розную ступень дакладнасці.', 'В основе каталога лежат рабочие тома исследования, биографическая таблица и более поздние дополнения. Даты, роли и оценки могут иметь разную степень достоверности.')}</p>
 <p>${t('У атласе адабраны асобныя эпізоды. Згадка імя ў дакуменце сама па сабе не даказвае прысутнасці на падзеі. Указальнік крыніц уключае вопісы, публікацыі, даследаванні і даведнікі.', 'В атлас включены избранные эпизоды. Упоминание имени в документе само по себе не доказывает присутствия на событии. В указателе источников есть описи, публикации, исследования и справочники.')}</p>
 <p><a class="pl" href="#sources">${t('Рэестр крыніц', 'Реестр источников')}</a> · <a class="pl" href="https://github.com/DemonazGH/bnr-archive/tree/main/data">${t('Даныя ў JSON', 'Данные в JSON')}</a></p>
 <p>${t('Фота на галоўнай старонцы, 1918. Аўтар невядомы. Імёны пададзены паводле апісання здымка.', 'Фотография на главной странице, 1918. Автор неизвестен. Имена приведены по описанию снимка.')} <a class="pl" href="https://commons.wikimedia.org/wiki/File:Dziejačy_BNR._Дзеячы_БНР_(1918).jpg">Wikimedia Commons</a>.</p></div>`
      )
    default:
      return (
        navTitle(t('Запіс не знойдзены', 'Запись не найдена'), 'БНР') +
        `<a href="#home" class="textlink">← ${t('Галоўная', 'Главная')}</a>`
      )
  }
}
