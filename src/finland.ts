import data from '../data/finland-1919.json'
import { esc, t } from './archive'
import './odesa.css'
import './finland.css'

const label = ([be, ru]: string[]) => esc(t(be, ru))
const link = (url: string, text: string) =>
  `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(text)} ↗</a>`
const { tracks } = data

// Each line represents one documented episode. Coordinates are fractions of a five-row grid.
const nodes: Record<string, [number, number, string, string]> = {
  dus:       [21, 10, 'Душэўскі', 'Душевский'],
  mikkola:   [21, 30, 'J. J. Mikkola', 'Миккола'],
  acton:     [21, 50, 'Актан', 'Актон'],
  committee: [79, 10, 'Камітэт', 'Комитет'],
  holsti:    [79, 30, 'Холсці', 'Холсти'],
  leon:      [79, 50, 'Васілеўскі', 'Василевский'],
  kaila:     [21, 70, 'Кайла', 'Кайла'],
  consul:    [79, 70, 'Консул Польшчы', 'Консул Польши'],
  donner:    [21, 90, 'Донер', 'Доннер'],
  cecil:     [79, 90, 'Хармсварт', 'Хармсворт'],
}

function network() {
  const edges = tracks.map(({ from, to, id, date, title }, i) => {
    const [x, y] = nodes[from], [a, b] = nodes[to]
    const path = from === 'holsti' ? 'M79 30 V10'
      : y === b ? `M${x} ${y} H${a}` : `M${x} ${y} H40 L60 30 H79`
    const px = from === 'holsti' ? 79 : 50
    const py = (y+b)/2
    return {
      line: `<path data-edge="${id}" d="${path}"/>`,
      pin: `<button type="button" class="fi-pin" data-id="${id}" style="left:${px}%;top:${py}%"
        aria-label="${i+1} · ${date} · ${label(title)}" aria-controls="fi-record">${i+1}</button>`,
    }
  })
  return `<div class="fi-web" role="group" aria-label="${t('Сувязі ўдзельнікаў','Связи участников')}">
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.map(e=>e.line).join('')}</svg>
    ${Object.entries(nodes).map(([id,[x,y,be,ru]])=>`<span data-node="${id}" style="left:${x}%;top:${y}%">${t(be,ru)}</span>`).join('')}
    ${edges.map(e=>e.pin).join('')}
  </div>`
}

function article() {
  const paper = (id: number, title: string) => link('https://digi.kansalliskirjasto.fi/sanomalehti/binding/'+id+'?page=3', title)
  const donor = (n: number) => link('https://um.fi/opendata/raporttiarkisto/1920/Lontoo/Raportit/1920_Lontoo_00000'+n+'.jpg',String(n))
  return `<div class="od-body"><div>
    <section><h2>${t('Што прызнала Фінляндыя','Что признала Финляндия')}</h2>
      <p>${t('У Хельсінкі Клаўдзій Дуж-Душэўскі выступаў перад дэпутатамі і міністрамі. Пасля другога выступу кіраўнік урада сказаў, што ўпэўнены ў прызнанні БНР. На наступны дзень Душэўскі з’ехаў без пісьмовага акта. У справаздачы ён дакладна раздзяліў пачутае ў Фінляндыі і прачытанае пазней у Латвіі.',
      'В Хельсинки Клавдий Дуж-Душевский выступал перед депутатами и министрами. После второго выступления глава правительства сказал, что уверен в признании БНР. На следующий день Душевский уехал без письменного акта. В отчёте он чётко разделил услышанное в Финляндии и прочитанное позднее в Латвии.')}</p>
      <p>${t('У фінскім урадавым паказальніку ёсць запіс пра прызнанне ўрада Беларускай Рэспублікі дэ-факта. Ён адсылае да старонкі 1042 у XII томе. Ёханэс Рэмі і Віктар Піліпенка датуюць прызнанне 15 снежня 1919 года і спасылаюцца на пратакол па прадстаўленні МЗС. Сам тэкст рашэння яшчэ трэба зверыць.',
      'В финском правительственном указателе есть запись о признании правительства Белорусской Республики де-факто. Она отсылает к странице 1042 в XII томе. Йоханнес Реми и Виктор Пилипенко датируют признание 15 декабря 1919 года и ссылаются на протокол по представлению МИД. Сам текст решения ещё предстоит сверить.')}</p>
      <p>${t('16 снежня пра рашэнне прэзідэнта напісалі дзве газеты. Іх паведамленні настолькі падобныя, што маглі паходзіць з адной крыніцы. Абодва выданні пішуць пра ўрад, які фактычна ажыццяўляе ўладу ў краіне.',
      '16 декабря о решении президента написали две газеты. Их сообщения настолько похожи, что могли восходить к одному источнику. Оба издания говорят о правительстве, которое фактически осуществляет власть в стране.')}</p>
      <small class="od-ref">${link('https://astia.narc.fi/uusiastia/viewer/?fileId=6020468439&aineistoId=475340147','Ba:1 · 218 · XII 1042')} · ${link('https://journal.fi/haik/article/download/139137/86922/309132#page=10','Remy, Pylypenko · 369, № 44')}<br>
      ${paper(1176041,'Helsingin Sanomat · 341')} · ${paper(1200583,'Hufvudstadsbladet · 344')}</small>
    </section>
    <section><h2>${t('Два розныя пытанні пра ўдзел','Два разных вопроса об участии')}</h2>
      <p>${t('13 студзеня ў Лондане гаварылі пра тое, ці можа на канферэнцыі прысутнічаць сам брытанскі пасланнік. На наступны дзень у Хельсінкі ён звярнуўся да міністра Рудольфа Холсці наконт удзелу Беларусі і Украіны. Гэта былі розныя размовы з рознымі суразмоўцамі.',
      '13 января в Лондоне говорили о том, может ли на конференции присутствовать сам британский посланник. На следующий день в Хельсинки он обратился к министру Рудольфу Холсти по поводу участия Беларуси и Украины. Это были разные разговоры с разными собеседниками.')}</p>
      <p>${t('Канферэнцыя праходзіла 15–22 студзеня. Нават без месца за сталом перамоваў Актан мог атрымліваць звесткі ад фінаў і сустракацца з дэлегатамі. Пра адну такую сустрэчу за сняданкам і расказаў Васілеўскі.',
      'Конференция проходила 15–22 января. Даже без места за столом переговоров Актон мог получать сведения от финнов и встречаться с делегатами. Об одной такой встрече за завтраком и рассказал Василевский.')}</p>
      <small class="od-ref">${t('Донер · запіс ад 13 студзеня ў данясенні № 203 ад 19 студзеня, кадры','Доннер · запись от 13 января в донесении № 203 от 19 января, кадры')} ${[2,3,4,5].map(donor).join(' · ')}</small>
    </section>
    <section><h2>${t('Ці адклікалі прызнанне?','Отозвали ли признание?')}</h2>
      <p>${t('У варшаўскім архіве захаваліся два машынапісныя асобнікі і рукапіс даклада. Ва ўсіх трох Васілеўскі піша пра абяцанне Актана. У нас адно сведчанне ўдзельніка размовы ў трох варыянтах. Аўтар не ўдакладняе, пра якую форму прызнання ішла гаворка.',
      'В варшавском архиве сохранились два машинописных экземпляра и рукопись доклада. Во всех трёх Василевский пишет об обещании Актона. Перед нами одно свидетельство участника разговора в трёх вариантах. Автор не уточняет, о какой форме признания шла речь.')}</p>
      <p>${t('У працягу даклада ад 24 студзеня, напісаным у Рэвелі, Васілеўскі называе тры краіны, чыё прызнанне дэ-юрэ абмяркоўвалася на канферэнцыі. Гэта Латвія, Эстонія і Літва. Адсутнасць Беларусі ў гэтым пераліку не дае адказу пра лёс снежаньскага рашэння.',
      'В продолжении доклада от 24 января, написанном в Ревеле, Василевский называет три страны, чьё признание де-юре обсуждалось на конференции. Это Латвия, Эстония и Литва. Отсутствие Беларуси в этом перечне не даёт ответа о судьбе декабрьского решения.')}</p>
      <p><strong>${t('У вядомых нам дакументах няма фінскага рашэння аб адкліканні прызнання.','В известных нам документах нет финского решения об отзыве признания.')}</strong> ${t('Каб высветліць, ці было такое рашэнне, патрэбныя яго дата, тэкст і звесткі пра тое, хто яго прыняў.','Чтобы выяснить, было ли такое решение, нужны его дата, текст и сведения о том, кто его принял.')}</p>
      <small class="od-ref">${link('https://www.szukajwarchiwach.gov.pl/jednostka/-/jednostka/10826445','AAN 2/390/0/5/44')} · ${t('арк.','л.')} 45, 56, 65 · ${link('https://photos.szukajwarchiwach.gov.pl/77f384c6d2660a06e508f11b61859880291b0e0e73ca114f05a272768a03a704_mid',t('працяг, арк. 52','продолжение, л. 52'))}</small>
    </section>
  </div><aside>
    <blockquote lang="pl">„…obiecywał zmusić finów do cofnięcia tego uznania.”</blockquote>
    <p>${t('«…абяцаў прымусіць фінаў адклікаць гэтае прызнанне».','«…обещал заставить финнов отозвать это признание».')}</p>
    <small class="od-ref">${t('Лявон Васілеўскі пра словы Актана','Леон Василевский о словах Актона')} · ${link(tracks.find(s => s.id === 'breakfast')!.url,'§ 11')}</small>
    <h3>${t('Параўнаць тэксты','Сравнить тексты')}</h3>
    <p>${link('https://photos.szukajwarchiwach.gov.pl/0d435b15f08aacf3ce467499436d88e8c743dfa77a39669d0081ab507c297706_max',t('Машынапіс · 56','Машинопись · 56'))}<br>
    ${link('https://photos.szukajwarchiwach.gov.pl/9c11add48ef65e02251f0f96f78208d6995e9beb4a3847961c4ee72787fa997b_max',t('Рукапіс · 65','Рукопись · 65'))}</p>
    <h3>${t('Чаму ў храналогіі лістапад?', 'Почему в хронике ноябрь?')}</h3>
    <p>${t('У запісе пра 25 лістапада згадваецца тэлеграма Езавітава. Дату тэлеграмы яшчэ трэба праверыць паводле арыгінала. Выкарыстоўваць яе як дату фінскага рашэння пакуль няма падстаў.', 'В записи за 25 ноября упоминается телеграмма Езовитова. Дату телеграммы ещё нужно проверить по оригиналу. Принимать её за дату финского решения пока нет оснований.')}</p>
    <a href="#event-E037">${t('Адкрыць запіс','Открыть запись')} · E037</a>
    <h3>${t('Балтыйская місія','Балтийская миссия')}</h3>
    <p><a href="#baltic-1919?step=helsinki">${t('Маршрут і інтэрв’ю','Маршрут и интервью')}</a></p>
    <a href="#p-P017">${t('Клаўдзій Дуж-Душэўскі','Клавдий Дуж-Душевский')}</a><br>
    <a href="#p-P074">${t('Густаў Корд','Густав Корд')}</a>
  </aside></div>`
}

export function renderFinland(view: HTMLElement, params: URLSearchParams) {
  view.innerHTML = `<article class="od fi">
    <a class="back" href="#stories">← ${t('Сюжэты','Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${t('Дыпламатыя','Дипломатия')} · 1919–1920</div>
    <h1>${label(data.title)}</h1><p class="lede">${label(data.intro)}</p>
    <section id="fi-docs" tabindex="-1" aria-labelledby="fi-heading">
      <h2 id="fi-heading">${t('Хто з кім гаварыў і перапісваўся','Кто с кем говорил и переписывался')}</h2>
      <p class="od-note">${t('Выберы дату або нумар на схеме. Лініі паказваюць сувязі паводле дакументаў.','Выбери дату или номер на схеме. Линии показывают связи по документам.')}</p>
      <div class="fi-dates">${tracks.map(({id,date},i)=>`<button type="button" data-id="${id}" aria-controls="fi-record"><b>0${i+1}</b> ${date}</button>`).join('')}</div>
      <div class="fi-grid">${network()}<div class="od-desk">
        <div id="fi-record" aria-live="polite" aria-atomic="true"></div>
        <div class="od-controls"><button type="button" data-dir="-1">← Назад</button><span class="od-count"></span><button type="button" data-dir="1">${t('Далей','Дальше')} →</button></div>
      </div></div>
    </section>
    ${article()}
  </article>`
  const root = view.querySelector<HTMLElement>('#fi-docs')!
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-id]')
  const arrows = root.querySelectorAll<HTMLButtonElement>('[data-dir]')
  let index = Math.max(0, tracks.findIndex(row => row.id === params.get('doc')))
  function show(next: number, update = true) {
    const row = tracks[next]
    if (!row) return
    index = next
    buttons.forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.id === row.id)))
    root.querySelectorAll<SVGPathElement>('[data-edge]').forEach(path =>
      path.classList.toggle('fi-on',path.dataset.edge === row.id))
    root.querySelectorAll<HTMLElement>('[data-node]').forEach(el =>
      el.classList.toggle('fi-on',el.dataset.node === row.from || el.dataset.node === row.to))
    root.querySelector('#fi-record')!.innerHTML = `<div class="od-when">${row.date}</div>
      <h3>${label(row.title)}</h3><p>${label(row.text)}</p><p class="fi-caution">${label(row.caution)}</p>
      <small class="od-ref">${link(row.url,row.ref)}</small>`
    arrows[0].disabled = index === 0
    arrows[1].disabled = index === tracks.length-1
    root.querySelector('.od-count')!.textContent = `${index+1} / ${tracks.length}`
    if (update) history.replaceState(null,'','#finland-1919?doc='+row.id)
  }
  buttons.forEach(btn => btn.onclick = () => show(tracks.findIndex(row=>row.id === btn.dataset.id)))
  arrows.forEach(btn => btn.onclick = () => show(index+Number(btn.dataset.dir)))
  show(index,false)
}
