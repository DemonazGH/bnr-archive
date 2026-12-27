import { esc, name, personById, t } from './archive'
import { city, drawNetwork, route } from './mail-network'
import { records, title } from '../data/mail-kaunas.json'
import './mail-kaunas.css'

type Entry = typeof records[number]
const other = (r: Entry) => r.from === 'kaunas' ? r.to : r.from
const cities = [...new Set(records.map(other))]
const people = [...new Set(records.map(r => r.person))]
const label = (pair: string[]) => esc(t(pair[0],pair[1]))
const draft = (r: Entry) => r.kind === 'draft'
const date = (r: Entry) => (r.date.length === 7 ? '≈ ' : '') + r.date
const person = (id: string) => id === 'vershinin' ? t('Мікалай Вяршынін','Николай Вершинин') : esc(name(personById.get(id)!))
const bio = (id: string) => `<a href="#${id === 'vershinin' ? 'prague-1919?city=prague' : 'p-' + id}">${person(id)}</a>`
const find = (doc: number) => records.find(r => r.doc === doc)

function transfer(shares: number[]) {
  const total = shares.reduce((a,b) => a+b,0)
  return `<figure class="km-funds"><figcaption>${t('Паводле чарнавіка, нямецкія маркі','По черновику, немецкие марки')}</figcaption>
    <div aria-hidden="true">${shares.map(n => `<i style="width:${100*n/total}%"></i>`).join('')}</div>
    ${shares.map((n,i) => `<p>${bio(['P007','vershinin'][i])}<b>${n.toLocaleString('ru-RU')}</b></p>`).join('')}</figure>`
}

function detail(r: Entry) {
  const types: Record<string,string> = {
    telegram:t('Тэлеграма','Телеграмма'), letter:t('Ліст','Письмо'),
    draft:t('Чарнавік','Черновик'), postcard:t('Паштоўка','Открытка'),
  }
  const names = [bio('P006') + (r.also ? ' · ' + bio(r.also) : ''), bio(r.person)]
  if (r.to === 'kaunas') names.reverse()
  const ref = 'https://knihi-online.com/assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-2.pdf#page=' + r.page
  const related = r.related && find(r.related)
  return `<div class="ml-kicker">${date(r)} · ${types[r.kind]} · № ${r.doc}</div>
    <h2>${route(r)}</h2>
    <div class="ml-names">${names.join(' → ')}</div>
    <h3>${label(r.title)}</h3>
    ${r.quote ? `<blockquote><span lang="${r.doc === 3052 ? 'pl' : 'be'}">«${esc(r.quote)}»</span></blockquote>` : ''}
    <p>${label(r.text)}</p>
    ${r.shares ? transfer(r.shares) : ''}
    ${r.note ? `<p class="ml-note">${label(r.note)}</p>` : ''}
    <div class="ml-sources">
      <a target="_blank" rel="noopener noreferrer" href="${ref}">Архівы БНР · № ${r.doc} ↗</a>
      <small>Кн. 2 · PDF ${r.page} (216 МБ)<br>LCVA 582/${esc(r.shelf)}</small>
      ${r.link ? `<a href="#${r.link}">${r.link === 'lurie' ? t('Лур’е ў Капенгагене','Лурье в Копенгагене') : t('Ранейшыя лісты Езавітава','Более ранние письма Езовитова')} →</a>` : ''}
    </div>
    ${related ? `<button type="button" class="ml-compare" data-doc="${related.doc}">№ ${related.doc} · ${label(related.title)} →</button>` : ''}`
}

export function renderKaunasMail(view: HTMLElement, params: URLSearchParams) {
  const options = (ids: string[], display: (id:string) => string) =>
    ids.map(id => `<option value="${id}">${display(id)}</option>`).join('')
  const chain = [
    [2988,t('Просьба з Прагі','Просьба из Праги')],
    [2992,t('Чарнавік з Коўна','Черновик из Ковно')],
    [2997,t('Адказ з Берліна','Ответ из Берлина')],
  ] as const
  view.innerHTML = `<article class="ml rm km">
    <a class="back" href="#map?period=1921&city=berlin&topic=missions">← ${t('Геаграфія БНР','География БНР')}</a>
    <div class="eyebrow"><span class="rule"></span>1921–1922 · ${records.length} ${t('дакументаў','документов')}</div>
    <h1>${label(title)}</h1>
    <p class="lede">${t('У Празе Пётра Крачэўскі просіць памочніка. У Коўне Ластоўскі піша ў Берлін. Што адказаў Цвікевіч? Прачытай тры кастрычніцкія дакументы па чарзе або выберы іншую дату.', 'В Праге Пётр Кречевский просит помощника. В Ковно Ластовский пишет в Берлин. Что ответил Цвикевич? Прочитай три октябрьских документа по порядку или выбери другую дату.')}</p>
    <div class="ml-layout">
      <section class="ml-sheet">
        <div class="km-chain" role="group" aria-label="${t('Кастрычнік 1921','Октябрь 1921')}">
          ${chain.map(([doc,text]) => `<button type="button" data-doc="${doc}"><time>${find(doc)!.date}</time>${text}</button>`).join('')}
        </div>
        <div class="ml-chart"></div>
        <div class="ml-key"><span>${t('Ліст, тэлеграма ці паштоўка','Письмо, телеграмма или открытка')}</span><span>${t('Чарнавік','Черновик')}</span></div>
        <div class="rm-filters">
          <label>${t('Горад','Город')}<select id="km-city"><option value="">${t('Усе гарады','Все города')}</option>${options(cities,city)}</select></label>
          <label>${t('Карэспандэнт','Корреспондент')}<select id="km-person"><option value="">${t('Усе','Все')}</option>${options(people,person)}</select></label>
        </div>
        <div class="rm-pages">
          <button type="button" data-step="-1" aria-label="${t('Папярэдні дакумент','Предыдущий документ')}">←</button>
          <select id="km-doc" aria-label="${t('Дата і нумар у выданні','Дата и номер в издании')}"></select>
          <button type="button" data-step="1" aria-label="${t('Наступны дакумент','Следующий документ')}">→</button>
        </div>
      </section>
      <section id="ml-detail" tabindex="-1" aria-live="polite" aria-atomic="true"></section>
    </div>
    <div class="ml-context">
      <p>${t('Стрэлкі злучаюць аўтара і адрасата. Яны не паказваюць паштовы маршрут. Пункцір вядзе да адрасата чарнавіка і не сведчыць пра адпраўку. Лісты Езавітава з Рыгі пацвярджаюць сувязь з Ластоўскім, але не даказваюць, што місія яшчэ дзейнічала.', 'Стрелки соединяют автора и адресата. Они не показывают почтовый маршрут. Пунктир ведёт к адресату черновика и не подтверждает отправку. Письма Езовитова из Риги подтверждают связь с Ластовским, но не доказывают, что миссия ещё действовала.')}</p>
      <a href="#mail-kaunas?doc=3121">${t('Як падзялілі 20 000 марак у чарнавіку','Как распределили 20 000 марок в черновике')} →</a>
      <a href="#mail-riga?person=P006">${t('Ластоўскі на карце перапіскі Езавітава','Ластовский на карте переписки Езовитова')} →</a>
      <small>С. Шупа, «Архівы Беларускай Народнай Рэспублікі», т. 1, кн. 2, 1998 · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth ↗</a></small>
    </div>
  </article>`
  const root = view.querySelector<HTMLElement>('.km')!
  const chart = root.querySelector<HTMLElement>('.ml-chart')!
  const panel = root.querySelector<HTMLElement>('#ml-detail')!
  const town = root.querySelector<HTMLSelectElement>('#km-city')!
  const partner = root.querySelector<HTMLSelectElement>('#km-person')!
  const select = root.querySelector<HTMLSelectElement>('#km-doc')!
  town.value = params.get('city') ?? ''
  partner.value = params.get('person') ?? ''
  let active = find(Number(params.get('doc'))) ?? find(2988)!
  const draw = () => drawNetwork(chart,'kaunas',cities,active,draft(active))
  function show(update = true) {
    const subset = records.filter(r => !town.value || other(r) === town.value)
    for (const opt of partner.options)
      opt.disabled = !!opt.value && !subset.some(r => r.person === opt.value)
    if (!subset.some(r => r.person === partner.value)) partner.value = ''
    const shown = subset.filter(r => !partner.value || r.person === partner.value)
    if (!shown.includes(active)) active = shown[0]
    const index = shown.indexOf(active)
    select.innerHTML = shown.map(r => `<option value="${r.doc}">${date(r)} · № ${r.doc}</option>`).join('')
    select.value = String(active.doc)
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-step]'))
      button.disabled = !shown[index + Number(button.dataset.step)]
    for (const button of root.querySelectorAll<HTMLButtonElement>('.km-chain button'))
      button.setAttribute('aria-pressed',String(Number(button.dataset.doc) === active.doc))
    panel.classList.toggle('ml-order',draft(active))
    panel.innerHTML = detail(active)
    draw()
    if (update) {
      const query = new URLSearchParams({doc:String(active.doc)})
      if (town.value) query.set('city',town.value)
      if (partner.value) query.set('person',partner.value)
      history.replaceState(history.state,'','#mail-kaunas?' + query)
    }
  }
  town.onchange = () => { partner.value = ''; show() }
  partner.onchange = () => show()
  select.onchange = () => { active = find(Number(select.value))!; show() }
  root.addEventListener('click', e => {
    const target = (e.target as Element).closest<HTMLElement>('[data-city],[data-doc],[data-step]')
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (target.dataset.city !== undefined) {
      town.value = target.dataset.city
      partner.value = ''
    } else if (target.dataset.doc) {
      active = find(Number(target.dataset.doc))!
      if (town.value && town.value !== other(active)) town.value = ''
      if (partner.value && partner.value !== active.person) partner.value = ''
    } else {
      select.selectedIndex += Number(target.dataset.step)
      active = find(Number(select.value))!
    }
    show()
    if (target.classList.contains('ml-compare')) panel.focus()
  })
  show(false)
  const observer = new ResizeObserver(draw)
  observer.observe(chart)
  return () => observer.disconnect()
}
