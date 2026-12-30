import { geoMercator, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import geography from '../data/europe.json'
import { places } from '../data/locations.json'
import data from '../data/baltic-1919.json'
import { esc, t } from './archive'
import './odesa.css'
import './baltic.css'

const label = ([be, ru]: string[]) => esc(t(be, ru))
const { steps } = data
const link = (url: string, text: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`
const interview = link('https://digi.kansalliskirjasto.fi/sanomalehti/binding/1176105?page=5',
  'Helsingin Sanomat · 1919-12-05 · № 330 · с. 5')
const file = (id: number, ref: string) => link('https://eais.archyvai.lt/repo-ext/view/' + id, 'LCVA 582/2/' + ref)
const book = (page: number, title: string) => link(
  'https://knihi-online.com/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.html?page=' + page, title)

function plot() {
  const cities: Record<string, {point:number[], name?:string, left?:boolean}> = {
    vilnius: {point: places.vilnius.point, name:t('Вільня','Вильня')},
    turmantas: {point: [26.47,55.69]},
    zarasai: {point: [26.25,55.73]},
    zasa: {point: [25.98,56.29]},
    livani: {point: [26.18,56.36]},
    krustpils: {point: [25.87,56.51], name:t('Крэйцбург','Крейцбург')},
    riga: {point: places.riga.point, name:t('Рыга','Рига'), left:true},
    strenci: {point: [25.69,57.63], name:'Стакельн'},
    tartu: {point: places.tartu.point, name:t('Дэрпт','Дерпт')},
    tallinn: {point: places.tallinn.point, name:t('Рэвель','Ревель'), left:true},
    helsinki: {point: [24.94,60.17], name:t('Хельсінкі','Хельсинки')},
    tampere: {point: places.tampere.point, name:t('Тампэрэ','Тампере')},
    mazeikiai: {point: [22.33,56.31], name:t('Мажэйкі','Мажейки'),left:true},
    kaunas: {point: places.kaunas.point, name:t('Коўна','Ковно'),left:true},
  }
  const projection = geoMercator().center([24.55,58.25]).scale(2390)
    .translate([235,310]).clipExtent([[-220,0],[690,620]])
  const draw = geoPath(projection)
  const point = (key:string) => projection(cities[key].point as [number,number])!
  return `<svg viewBox="0 0 470 620" style="overflow:visible" role="img" aria-label="${t('Шлях з Вільні праз Рыгу і Рэвель у Фінляндыю і назад','Путь из Вильни через Ригу и Ревель в Финляндию и обратно')}">
    ${(['land','lakes'] as const).map(k=>`<path class="od-${k}" d="${draw(geography[k] as GeoPermissibleObjects) || ''}"/>`).join('')}
    ${steps.map(s=>`<g data-leg="${s.id}" class="${s.id==='kaunas'||s.id==='vilnia'?'bt-late':''}">
      ${s.path.length>1?`<polyline points="${s.path.map(point).join(' ')}"/>`:''}
      ${[...new Set(s.path)].map(k=>`<circle transform="translate(${point(k)})" r="13"/>`).join('')}
    </g>`).join('')}
    ${Object.entries(cities).map(([id,c])=>`<g transform="translate(${point(id)})">
      <circle r="${c.name?6:3}"/>${c.name?`<text x="${c.left?-17:17}" y="7" text-anchor="${c.left?'end':'start'}">${esc(c.name)}</text>`:''}</g>`).join('')}
  </svg>`
}

export function renderBaltic(view: HTMLElement, params: URLSearchParams) {
  view.innerHTML = `<article class="od bt">
    <a class="back" href="#stories">← ${t('Сюжэты','Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${t('Дыпламатыя','Дипломатия')} · 1919–1920</div>
    <h1>${label(data.title)}</h1><p class="lede">${label(data.intro)}</p>
    <section id="bt-map" tabindex="-1" aria-labelledby="bt-heading">
      <h2 id="bt-heading">${t('Шлях паводле даклада і рахункаў','Путь по докладу и счетам')}</h2>
      <div class="bt-grid">
        <div class="bt-chart">${plot()}</div>
        <div class="od-desk">
          <label for="bt-select">${t('Этап паездкі','Этап поездки')}</label>
          <select id="bt-select">${steps.map((s,i)=>`<option value="${s.id}">${i+1}. ${label(s.title)}</option>`).join('')}</select>
          <div class="od-controls"><button type="button" data-dir="-1">← Назад</button><span class="od-count"></span><button type="button" data-dir="1">${t('Далей','Дальше')} →</button></div>
          <div id="bt-detail" aria-live="polite" aria-atomic="true"></div>
        </div>
      </div>
      <p class="od-note">${t('Лініі злучаюць пункты ў парадку паездкі. Пункцірам пазначаны студзеньскі шлях пасля напісання даклада. Даты ў рахунках паказваюць дзень запісу выдаткаў.','Линии соединяют пункты в порядке поездки. Пунктиром отмечен январский путь после написания доклада. Даты в счетах указывают на день записи расходов.')}</p>
    </section>
    <div class="od-body"><div>${data.chapters.map(c=>`<section><h2>${label(c.title)}</h2>${c.body.map(p=>`<p>${label(p)}</p>`).join('')}
      ${c.interview ? `<p>${interview}</p>` : ''}
      <small class="od-ref">LCVA ${esc(c.ref)}</small></section>`).join('')}</div>
    <aside><blockquote lang="be">«Выдаў я яму мандат на право выдаваць белар. пашпарты.»<footer>К. Душэўскі · 1920-01-04<br>LCVA 582/2/32 · 54</footer></blockquote>
      <button class="bt-ticket" type="button"><small>${t('Рахунак № 8','Счёт № 8')}　/　1919-12-10</small>
        <strong>${t('Хельсінкі ⇄ Тампэрэ','Хельсинки ⇄ Тампере')}</strong>
        <span>${t('Білеты','Билеты')} <b>250 mk</b></span><span>${t('Паездкі ў гарадах','Поездки в городах')} <b>25 mk</b></span>
        <em>${t('Паказаць на карце','Показать на карте')} ↑</em></button>
      <h3>${t('Асобы','Люди')}</h3>
      <a href="#p-P017">${t('Клаўдзій Дуж-Душэўскі','Клавдий Дуж-Душевский')}</a><br>
      <a href="#p-P074">${t('Густаў Корд · ад’ютант','Густав Корд · адъютант')}</a><br>
      <a href="#p-P061">${t('Мікалай Чарвякоў','Николай Червяков')}</a><br>
      <a href="#p-P016">${t('Кастусь Езавітаў','Константин Езовитов')}</a><br>
      <a href="#p-P004">${t('Антон Луцкевіч','Антон Луцкевич')}</a>
      <h3>${t('Яшчэ два аддзелы','Ещё два отдела')}</h3>
      <p>${t('На аркушы 56 названыя кіраўнікі пашпартных аддзелаў у Рэвелі і Лібаве.','На листе 56 названы руководители паспортных отделов в Ревеле и Либаве.')}</p>
      <a href="#p-P060">${t('Шанкат · Рэвель','Шанкат · Ревель')}</a><br>
      <a href="#p-P062">${t('Пётр Цвяткоў · Лібава','Пётр Цветков · Либава')}</a>
    </aside></div>
    <p><a href="#finland-1919">${t('Фінляндыя і БНР. Што адбылося пасля прызнання?', 'Финляндия и БНР. Что произошло после признания?')} →</a></p>
    <footer class="od-sources"><h2>${t('Крыніцы','Источники')}</h2>
      <p>${file(313460544,'32')} · ${t('Даклад, арк. 51–57 (кадры 77–83). Вопіс, арк. 72 (кадр 100).','Доклад, л. 51–57 (кадры 77–83). Опись, л. 72 (кадр 100).')}</p>
      <p>${file(313460551,'39')} · ${t('Выпіска з пратакола сходу Рады, арк. 4 (кадр 5).','Выписка из протокола собрания Рады, л. 4 (кадр 5).')}</p>
      <p>${interview} · <span lang="fi">Tietoja Walko-Wenäjän tasawallasta. Sen hallituksen edustajan haastattelu.</span> ${t('Нацыянальная бібліятэка Фінляндыі','Национальная библиотека Финляндии')}.</p>
      <p>${file(313460552,'40')} · ${t('Фінансавая справаздача, арк.','Финансовый отчёт, л.')} 110–111, 113, 119–119v, 124, 129, 139.</p>
      <p>С. Шупа, «Архівы БНР», т. 1, кн. 1 (1998) · ${book(107,'№ 1448')}, ${book(117,'№ 1543')}, ${book(127,'№ 1660')}</p>
      <small>${t('Сучасная фізічная карта без межаў','Современная физическая карта без границ')} · ${link('https://www.naturalearthdata.com/','Natural Earth')}</small>
    </footer></article>`
  const select = view.querySelector<HTMLSelectElement>('#bt-select')!
  const buttons = [...view.querySelectorAll<HTMLButtonElement>('[data-dir]')]
  function choose(id: string | null, update=true) {
    const index = Math.max(0,steps.findIndex(s=>s.id===id))
    const s = steps[index]
    select.value = s.id
    buttons[0].disabled = index===0
    buttons[1].disabled = index===steps.length-1
    view.querySelector('.od-count')!.textContent = `${index+1} / ${steps.length}`
    view.querySelectorAll('[data-leg]').forEach((g,i)=>g.classList.toggle('bt-active',i===index))
    view.querySelector('#bt-detail')!.innerHTML = `<div class="od-when">${esc(s.when)}</div><h3>${label(s.title)}</h3>
      <p>${label(s.note)}</p><small class="od-ref">${s.report?file(313460544,'32 · '+s.report)+'<br>':''}${file(313460552,'40 · '+s.account)}${s.id==='helsinki'?'<br>'+interview:''}</small>`
    if (update) history.replaceState(null,'','#baltic-1919?step='+s.id)
  }
  select.onchange=()=>choose(select.value)
  buttons.forEach(b=>b.onclick=()=>choose(steps[select.selectedIndex+Number(b.dataset.dir)].id))
  view.querySelector<HTMLButtonElement>('.bt-ticket')!.onclick=()=>{
    choose('tampere')
    view.querySelector('#bt-map')!.scrollIntoView()
    select.focus({preventScroll:true})
  }
  choose(params.get('step'),false)
}
