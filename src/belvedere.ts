import { esc, t } from './archive'
import story from '../data/belvedere-1919.json'
import './belvedere.css'

const { sources, topics, places, counties, records } = story
const local = (pair: string[]) => esc(t(pair[0], pair[1]))
const link = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
const verso = () => t(' адв.', ' об.')
const leaf = (n: string) => t('арк. ', 'л. ') + n
const numbers = (place: string) => records.filter(r => r.place === place).map(r => r.id).join(', ')

function comparison(item: typeof topics[number]) {
  const panel = (day: number, title: string, text: string[], url: string, ref: string) =>
    `<div><div class="code">${day}.11.1919</div><h3>${title}</h3>
      <p>${local(text)}</p>${link(url, ref)}</div>`
  return `<div class="bv-columns">
    ${panel(20, t('Запіс Антона Луцкевіча','Запись Антона Луцкевича'), item.left, sources.talk, 'LCVA 582/2/13 · ' + leaf(item.leftRef) + verso())}
    ${panel(21, t('Ліст Юзафа Пілсудскага','Письмо Юзефа Пилсудского'), item.right, sources.letter, '709/1/3 · с. ' + item.rightRef)}
    </div><p class="bv-note">${local(item.note)}</p>`
}

function school(place: typeof places[number]) {
  const county = counties[place.county as keyof typeof counties]
  const entries = records.filter(r => r.place === place.id)
  return `<div class="code">${local(county)} ${t('павет','повет')} · 1919</div>
    <h3>${local(place.name)}</h3>
    ${entries.map(r => `<div class="bv-entry">
      <h4>№ ${r.id} · ${local(r.name)}</h4><p>${local(r.text)}</p>
      ${link(sources.schools, 'LCVA 582/2/46 · ' + leaf(r.leaf) + (r.verso ? verso() : ''))}
    </div>`).join('')}
    <div class="bv-geo">${link(place.url,t('Сучасны населены пункт','Современный населённый пункт'))}</div>`
}

// Geographic grid at 53° N. Only the positions of settlements are plotted.
function map() {
  const position = (lat: number, lon: number) =>
    `left:${(lon - 23) * 100 / 1.69}%;top:${(53.61 - lat) * 100 / 1.075}%`
  const city = (lat: number, lon: number, label: string) =>
    `<span class="bv-city" style="${position(lat,lon)}">${label}</span>`
  return `<figure>
    <div class="bv-plot" role="group" aria-label="${t('Месцы на схеме','Места на схеме')}">
      <span class="bv-north" aria-hidden="true">↑ N</span>
      <span class="bv-city bv-city-north" style="${position(53.55,23.76)}">${t('да Гродна ↑','к Гродно ↑')}</span>
      ${city(53.13,23.16,t('Беласток','Белосток'))}
      ${city(52.77,23.94,t('Белавежа','Беловежа'))}
      <span class="bv-scale">20 км</span>
      ${places.map((p,i) => `<button type="button" class="bv-pin" style="${position(p.lat,p.lon)}"
        data-place="${p.id}" aria-controls="bv-file" aria-label="${i+1} · ${local(p.name)}${p.id==='nowowola' ? t(' (меркавана)',' (предположительно)') : ''} · № ${numbers(p.id)}">${i+1}${p.id==='nowowola'?'?':''}<span class="bv-place-name">${local(p.name)}</span></button>`).join('')}
    </div>
    <figcaption>${t('Пункты паказваюць паселішчы з ведамасці. Месцы будынкаў невядомыя. Знак пытання — меркаванае месца.', 'Точки показывают поселения из ведомости. Места зданий неизвестны. Знак вопроса обозначает предположительное место.')}</figcaption>
    <ol class="bv-key">${places.map((p,i) => `<li><button type="button" data-place="${p.id}" aria-controls="bv-file">
      <b>${i+1}</b><span>${local(p.name)}${p.id==='nowowola'?' ?':''}</span><small>№ ${numbers(p.id)}</small>
    </button></li>`).join('')}</ol>
    </figure>`
}

function evidence() {
  return `<section class="bv-evidence">
    <h2>${t('Тры школы ў дзвюх Лапеніцах','Три школы в двух Лапеницах')}</h2>
    <p>${t('У рапарце арганізацыі Straż Kresowa за 1 снежня 1919 — 5 студзеня 1920 года аўтар налічыў у Ваўкавыскім павеце 36 польскіх дзяржаўных школ і ніводнай беларускай. Ён згадаў два выпадкі, калі патрабавалі навучання па-беларуску. Паводле яго, пісьмовых заяў не было. Месцаў ён не назваў.',
      'В отчёте Straż Kresowa за 1 декабря 1919 — 5 января 1920 года автор насчитал в Волковысском повете 36 польских государственных школ и ни одной белорусской. Он упомянул два случая, когда требовали обучения на белорусском языке. По его словам, письменных заявлений не было. Мест он не назвал.')}</p>
    <p>${t('У гродзенскай падборцы ёсць два ранейшыя пісьмовыя дакументы з гэтага павета. Жыхары Краснага Сяла прасілі аднавіць школу ў Росі. А 24 жніўня жыхары шасці вёсак вырашылі адкрыць дзве школы ў Малой Лапеніцы і адну ў Вялікай. Выкладаць хацелі па-беларуску, польскую мову вывучаць асобна.',
      'В гродненской подборке есть два более ранних письменных документа из этого повета. Жители Красного Села просили восстановить школу в Росси. А 24 августа жители шести деревень решили открыть две школы в Малой Лапенице и одну в Большой. Преподавать хотели по-белорусски, польский язык изучать отдельно.')}</p>
    <p>${t('На адвароце копіі пратакола пазначана, што яе засведчыў ксёндз Язэп Германовіч. Рашэнне перапісаў у дзённік Казімір Сваяк. У 1939 годзе Адам Станкевіч працытаваў гэты запіс і дадаў, што школы адкрыліся, але неўзабаве спынілі працу. Дакладных дат ён не падаў.',
      'На обороте копии протокола указано, что её заверил ксёндз Язэп Германович. Решение переписал в дневник Казимир Свояк. В 1939 году Адам Станкевич процитировал эту запись и добавил, что школы открылись, но вскоре прекратили работу. Точных дат он не назвал.')}</p>
    <p class="bv-note">${t('Копіі дайшлі да настаўніцкай рады. Ці атрымаў іх інспектар і ці згадвае аўтар рапарта менавіта гэтыя выпадкі, мы не ведаем.',
      'Копии дошли до учительской рады. Получил ли их инспектор и о тех ли двух случаях пишет автор отчёта, мы не знаем.')}</p>
    <div class="bv-links">${link(sources.schools,'582/2/46 · '+leaf('35–35')+verso()+', 50–50'+verso())}
      ${link(sources.diary,t('Дзённік · 24.08.1919','Дневник · 24.08.1919'))}
      ${link(sources.stank,t('А. Станкевіч · 1939, с. 83–84','А. Станкевич · 1939, с. 83–84'))}
      ${link(sources.reports,'Raporty · № 184, с. 574–575')}</div>
    <h2>${t('Колькі школ працавала ў Гродзенскім павеце?','Сколько школ работало в Гродненском повете?')}</h2>
    <p>${t('У аглядзе Гродзенска-Брэсцкай акругі на 1 снежня 1919 года Вацлаў Форбродт-Братоўскі называе дзве ці тры беларускія школы. У статыстычнай табліцы за пачатак 1920 года па Гродзенскім павеце пазначаны тры школы, 327 дзяцей і сем настаўнікаў. У загалоўку табліцы стаіць студзень 1920 года, у спасылцы на справаздачу — люты.',
      'В обзоре Гродненско-Брестского округа к 1 декабря 1919 года Вацлав Форбродт-Бротовский называет две или три белорусские школы. В статистической таблице за начало 1920 года по Гродненскому повету указаны три школы, 327 детей и семь учителей. В заголовке таблицы стоит январь 1920 года, в ссылке на отчёт — февраль.')}</p>
    <p>${t('У брашуры 1920 года Луцкевіч пісаў, што да сярэдзіны ліпеня ніводная са школ, пра якія прасілі ў перададзеных ім рашэннях, не адкрылася легальна. Каб праверыць яго словы, трэба ведаць назвы трох школ. У табліцы іх няма.',
      'В брошюре 1920 года Луцкевич писал, что к середине июля ни одна из школ, о которых просили в переданных им решениях, не открылась легально. Чтобы проверить его слова, нужны названия трёх школ. В таблице их нет.')}</p>
    <p><a class="textlink" href="#grodno-schools">${t('Тры школы Гродзенскага павета · карта і рапарт за вясну 1920 года','Три школы Гродненского повета · карта и рапорт за весну 1920 года')} →</a></p>
    <div class="bv-links">${link(sources.reports,'Raporty · № 8, с. 134–135')}
      ${link(sources.statistics,'A. Smolarczyk · 2018, с. 101')}
      ${link(sources.brochure,t('А. Луцкевіч · 1920, с. 14','А. Луцкевич · 1920, с. 14'))}</div>
    </section>`
}

export function renderBelvedere(view: HTMLElement, params: URLSearchParams) {
  view.innerHTML = `<article class="bv">
    <a class="back" href="#stories">← ${t('Сюжэты','Сюжеты')}</a>
    <header class="bv-hero">
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('Варшава · 20–21 лістапада 1919','Варшава · 20–21 ноября 1919')}</div>
        <h1>${local(story.title)}</h1><p>${local(story.lead)}</p>
      </div>
      <aside class="bv-fragments">
        <p><small>20 XI · ${t('А. Луцкевіч','А. Луцкевич')}</small><span lang="be">«узяў спіс вёсак»</span></p>
        <p><small>21 XI · J. Piłsudski</small><span lang="pl">«spis tych wiosek»</span></p>
        <div>${t('Спіс вёсак у двух дакументах','Список деревень в двух документах')}</div>
      </aside>
    </header>
    <section id="bv-compare" tabindex="-1">
      <h2>${t('Што запісалі суразмоўцы?','Что записали собеседники?')}</h2>
      <p>${t('20 лістапада Пілсудскі прыняў Луцкевіча ў Бельведэры. Назаўтра ён апісаў размову ў лісце да генеральнага камісара Ежы Асмалоўскага ў Вільню. Выберы тэму, каб параўнаць два пераказы.',
        '20 ноября Пилсудский принял Луцкевича в Бельведере. На следующий день он описал разговор в письме генеральному комиссару Ежи Осмоловскому в Вильну. Выбери тему, чтобы сравнить два пересказа.')}</p>
      <div class="bv-topics" role="group" aria-label="${t('Тэма параўнання','Тема сравнения')}">${topics.map(item => `<button type="button" data-topic="${item.id}" aria-controls="bv-pair">${local(item.label)}</button>`).join('')}</div>
      <div id="bv-pair" aria-live="polite" aria-atomic="true"></div>
    </section>
    <section id="bv-schools" tabindex="-1">
      <h2>${t('Сем мясцін у васьмі заявах','Семь мест в восьми заявлениях')}</h2>
      <p>${t('10 кастрычніка ў Гродне склалі ведамасць настаўніцкіх скаргаў. 13 кастрычніка Лукаш Дзекуць-Малей і У. Шалешка пералічылі ў лісце да Луцкевіча 23 нумары вясковых рашэнняў і восем нумароў заяў настаўнікаў. Чырвоная пазнака на лісце сведчыць, што пра справу далажылі Пілсудскаму.',
        '10 октября в Гродно составили ведомость учительских жалоб. 13 октября Лукаш Декуть-Малей и У. Шалешка перечислили в письме Луцкевичу 23 номера сельских решений и восемь номеров заявлений учителей. Красная помета на письме свидетельствует, что о деле доложили Пилсудскому.')}</p>
      <p>${t('У ведамасці тыя ж чатыры паветы, што ў лісце Пілсудскага. Самога дадатка з рэзалюцыяй пакуль не знайшлі. На схеме можна выбраць кожнае месца з ведамасці і прачытаць пра адпаведныя заявы.',
        'В ведомости те же четыре повета, что в письме Пилсудского. Само приложение с резолюцией пока не найдено. На схеме можно выбрать каждое место из ведомости и прочитать о соответствующих заявлениях.')}</p>
      <div class="bv-atlas">${map()}<div id="bv-file" aria-live="polite" aria-atomic="true"></div></div>
      <div class="bv-links">${link(sources.schools, 'LCVA 582/2/46 · ' + leaf('20–53'))}
      ${link(sources.book.replace('#page=541','#page=487'),'Архівы БНР · № 1396–1397, с. 454')}</div>
    </section>
    ${evidence()}
    <section class="bv-sources">
      <h2>${t('Як праверыць сведчанні','Как проверить свидетельства')}</h2>
      <p>${t('У Лондане захоўваецца машынапісная копія. На с. 53–55 змешчаны ліст, на с. 56–57 — пазнейшыя заўвагі. Адзінае названае ў лісце прыкладанне — спіс вёсак. Ліст не пацвярджае перадачы сяміпунктнага мемарыяла № 1204.',
        'В Лондоне хранится машинописная копия. На с. 53–55 помещено письмо, на с. 56–57 — позднейшие примечания. Единственное названное в письме приложение — список деревень. Письмо не подтверждает передачу мемориала из семи пунктов № 1204.')}</p>
      <ul><li>${link(sources.letter,'Instytut Józefa Piłsudskiego w Londynie · 709/1/3, с. 53–57')}</li>
        <li>${link(sources.book,'Архівы БНР · № 1501, с. 508–509')} · ${t('Да школьных матэрыялаў вядуць № 1396–1397. У заўвазе 4 памылкова пазначаны № 1398–1399.', 'К школьным материалам ведут № 1396–1397. В примечании 4 ошибочно указаны № 1398–1399.')}</li>
        <li>${link(sources.bpw,'J. Gierowska-Kałłaur · 2007, с. 48–50')} · ${t('Шыфры рапартаў','Шифры отчётов')} BPW ZCZW 1773/8, ${leaf('242–249')} · 1713, ${leaf('11–17')}.</li>
        <li>${link(sources.priest,t('Ксёндз Язэп Германовіч (Вінцук Адважны)','Ксёндз Язэп Германович (Винцук Отважный)'))}</li>
      </ul>
      <div class="bv-links"><a href="#p-P004">${t('Антон Луцкевіч','Антон Луцкевич')} →</a>
        <a href="#rada-1919">${t('Раскол Рады ў снежні','Раскол Рады в декабре')} →</a></div>
    </section>
  </article>`

  const query = new URLSearchParams()
  function bind<T extends { id: string }>(key: 'topic' | 'place', rows: T[], target: string, html: (row: T) => string) {
    const buttons = view.querySelectorAll<HTMLButtonElement>(`button[data-${key}]`)
    const result = view.querySelector<HTMLElement>(target)!
    const choose = (id: string | null, save: boolean) => {
      const row = rows.find(item => item.id === id) ?? rows[0]
      buttons.forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset[key] === row.id)))
      result.innerHTML = html(row)
      if (id === row.id) query.set(key, row.id)
      if (save) history.replaceState(history.state,'','#belvedere-1919?' + query)
    }
    choose(params.get(key),false)
    buttons.forEach(btn => { btn.onclick = () => choose(btn.dataset[key]!,true) })
  }
  bind('topic', topics, '#bv-pair', comparison)
  bind('place', places, '#bv-file', school)
}
