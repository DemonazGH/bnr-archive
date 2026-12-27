import data from '../data/vilnia-1920.json'
import { esc, t } from './archive'
import './vilnia-1920.css'

const { people, documents } = data
const label = (pair: string[]) => esc(t(pair[0], pair[1]))
const bgu = 'https://zapadrus.org/attachments/Snapkovsky-Tihomirov-Sharapo%20tom_1.pdf'
const booklet = 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Polska_okupacja_na_Bia%C5%82orusi_%281920%29.pdf#page=11'
const pdf = (book: number, page: number) =>
  (book ? 'https://knihi-online.com/assets/files/24/12/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-' + book + '.pdf' : bgu) + '#page=' + page
const ref = (url: string, title: string) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`
const source = (book: number, page: number, title: string) => ref(pdf(book, page), title)
const extra = () => ({
  falkievic: source(1, 660, '№ 1772 · 1920-01-26'),
  karabac: source(1, 754, '№ 1996 · 1920-04-18'),
  harecki: source(1, 813, '№ 2180 · 1920-06-08'),
  luckevic: ref(booklet, 'Okupacja polska na Białorusi · 5'),
  budzka: source(1, 205, '№ 0483 · 1918-06-08') + ref('https://bellit.info/persons/b/budzka-edvard.html', 'Белліт · Эдвард Будзька'),
  valejso: ref('https://pawet.net/library/history/bel_history/paskevich/18/турэмны_дзённік_сымона_рак-міхайлоўскага.html', 'Рак-Міхайлоўскі · [183]') +
    ref('https://knihi-online.com/slucki-zbrojny-cyn-1920-h-u-dakumentach-i-uspaminach.html', 'Слуцкі збройны чын · [210]'),
})
const status = (s?: string) => s === 'open' ? t('Гіпотэза', 'Гипотеза') :
  s === 'likely' ? t('Верагодна', 'Вероятно') : t('Упэўненая атрыбуцыя', 'Уверенная атрибуция')
const key = (n: number) => String(n+1).padStart(2, '0')
const profile = (p: typeof people[number]) => p.profile ?
  `<a class="textlink" href="#p-${p.profile}">${t('Біяграфія', 'Биография')} →</a>` : ''

function reading() {
  return `<section class="vn-reading">
    <div><h2>${t('Чаму сабраліся ў Вільні', 'Зачем собрались в Вильне')}</h2>
      <p>${t('22 красавіка ў камісіі польскага сейма прэм’ер Леапольд Скульскі выказаўся пра будучыню Беларусі. Праз восем дзён у Вільні абмеркавалі яго словы і інтэрв’ю кракаўскай газеце «Czas». Прадстаўнікі Цэнтральнай беларускай рады Віленшчыны і Гродзеншчыны і беларускіх арганізацый горада адхілілі сцверджанне, што беларускія дзеячы згодныя на самакіраванне без незалежнасці.',
      '22 апреля в комиссии польского сейма премьер Леопольд Скульский высказался о будущем Беларуси. Через восемь дней в Вильне обсудили его слова и интервью краковской газете «Czas». Представители Центральной белорусской рады Виленщины и Гродненщины и белорусских организаций города отвергли утверждение, будто белорусские деятели согласны на самоуправление без независимости.')}</p>
      <h3>${t('Тры пункты заявы', 'Три пункта заявления')}</h3>
      <ol>
        <li>${t('Беларусь павінна застацца незалежнай і непадзельнай паводле акта Рады БНР ад 25 сакавіка 1918 года.', 'Беларусь должна оставаться независимой и неделимой согласно акту Рады БНР от 25 марта 1918 года.')}</li>
        <li>${t('Самакіравання без дзяржаўнай незалежнасці недастаткова.', 'Самоуправления без государственной независимости недостаточно.')}</li>
        <li>${t('Падпісанты адхілілі спасылку Скульскага на згоду адказных дзеячаў Віленшчыны і Гродзеншчыны ці прадстаўнікоў беларускай дзяржаўнай улады.', 'Подписанты отвергли ссылку Скульского на согласие ответственных деятелей Виленщины и Гродненщины или представителей белорусской государственной власти.')}</li>
      </ol>
      <p>${t('У беларускім тэксце дата стаіць у першым сказе. У польскай брашуры Антона Луцкевіча паўтараюцца і дата, і ўсе тры пункты ў тым жа парадку. Абедзве крыніцы сведчаць пра аднагалоснасць.', 'В белорусском тексте дата стоит в первом предложении. В польской брошюре Антона Луцкевича повторяются и дата, и все три пункта в том же порядке. Оба источника говорят о единогласии.')}</p>
      <div class="vn-refs">${source(0,108,'БГУ · № 72 · с. 108')}${ref(booklet,'А. Łuckiewicz · Okupacja polska na Białorusi · 5')}</div>
    </div>
    <aside><h2>${t('Дзве заявы на адным аркушы', 'Два заявления на одном листе')}</h2>
      <p>${t('У «Архівах БНР» аркуш 221 справы 582/2/54 згадваецца двойчы. На ім суседнічаюць рускія пераклады мінскага і віленскага тэкстаў. Даты ў газеце «Беларусь» пазначаюць дзень публікацыі.', 'В «Архівах БНР» лист 221 дела 582/2/54 упоминается дважды. На нём соседствуют русские переводы минского и виленского текстов. Даты в газете «Беларусь» обозначают день публикации.')}</p>
      <dl><dt>${t('Вільня · 30 красавіка', 'Вильня · 30 апреля')}</dt><dd>${t('Дзевяць подпісаў. Друк 6 мая, № 95.', 'Девять подписей. Публикация 6 мая, № 95.')}</dd>
      <dt>${t('Мінск · 2 мая', 'Минск · 2 мая')}</dt><dd>${t('К. Тэрэшчанка і Б. Бакіноўскі. Друк 5 мая, № 94.', 'К. Терещенко и Б. Бакиновский. Публикация 5 мая, № 94.')}</dd></dl>
      <div class="vn-refs">${source(0,109,'БГУ · № 73 · с. 109')}${ref('https://knihi-online.com/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.html?page=164','Архівы БНР · № 2071, 2077')}</div>
    </aside>
  </section>
  <section class="vn-method">
    <h2>${t('Што засталося пад пытаннем', 'Какие имена ещё требуют проверки')}</h2>
    <p>${t('Шэсць імёнаў удалося аднавіць з высокай упэўненасцю. Два прачытанні верагодныя. Ініцыял і горад звязваюць K. Falkiewic з Казімірам Фалькевічам. У запісе «Адв. Будзько» першыя тры літары супадаюць з пачаткам імя Адвард. Найцяжэй з апошнім подпісам. Побач з «Валейшо» няма нават ініцыяла, а даведкі пра віленскага дзеяча разыходзяцца ў імені.',
    'Шесть имён удалось восстановить с высокой уверенностью. Два прочтения вероятны. Инициал и город связывают K. Falkiewic с Казимиром Фалькевичем. В записи «Адв. Будзько» первые три буквы совпадают с началом имени Адвард. Сложнее всего с последней подписью. Рядом с «Валейшо» нет даже инициала, а справки о виленском деятеле расходятся в имени.')}</p>
  </section>
  <footer><h3>${t('Як праверыць крыніцы', 'Как проверить источники')}</h3>
  <p>${t('Імёны злева пададзены паводле друкаванай старонкі 108 зборніка «Государственные границы Беларуси» (т. 1, БДУ, 2012). Складальнікі спасылаюцца на рукапісны арыгінал у НАРБ, ф. 878, воп. 1, спр. 3, арк. 10. Гэта наборны тэкст, почырк мы не звяралі.', 'Имена слева приведены по печатной странице 108 сборника «Государственные границы Беларуси» (т. 1, БГУ, 2012). Составители ссылаются на рукописный подлинник в НАРБ, ф. 878, оп. 1, д. 3, л. 10. Это наборный текст, почерк мы не сверяли.')}</p>
  <p>${t('Звесткі пра запрашэнне і пераклады ўзяты з апісанняў у выданні Сяргея Шупы «Архівы БНР» (т. 1, кн. 1 і 2). Спасылкі ў схеме адкрываюць старонкі выданняў у PDF. У каталогу LCVA патрэбныя аркушы пакуль не ўдалося прачытаць цалкам.', 'Сведения о приглашении и переводах взяты из описаний в издании Сергея Шупы «Архівы БНР» (т. 1, кн. 1 и 2). Ссылки в схеме открывают страницы изданий в PDF. В каталоге LCVA нужные листы пока не удалось прочитать полностью.')}</p>
  <div class="vn-refs">${ref('https://eais.archyvai.lt/repo-ext/view/313419626','LCVA 582/1/41 · 76')}${ref('https://eais.archyvai.lt/repo-ext/view/313463980','LCVA 582/2/54 · 221–221v')}</div></footer>`
}

export function renderVilnia(view: HTMLElement, params: URLSearchParams) {
  const sources: Record<string,string> = extra()
  const main = documents.find(d => d.id === 'statement')!
  const peopleTitle = t('Подпісы', 'Подписи')
  const docsTitle = t('Дакументы', 'Документы')
  const docTitle = (d: typeof main) => `<small>${d.date || t('Без даты', 'Без даты')}</small>${label(d.title)}`
  view.innerHTML = `<article class="vn">
    <a class="back" href="#stories">← ${t('Сюжэты', 'Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${t('Вільня · 30 красавіка 1920', 'Вильня · 30 апреля 1920')}</div>
    <h1>${label(data.title)}</h1>
    <p class="lede">${t('Хто стаіць за дзевяццю подпісамі пад віленскай заявай? Выберы імя або дакумент. Лініі паказваюць, дзе тыя ж людзі згадваюцца разам. Пункцірам пазначаныя сувязі, дзе імя падпісанта яшчэ патрабуе праверкі.',
    'Кто стоит за девятью подписями под виленским заявлением? Выбери имя или документ. Линии показывают, где те же люди упомянуты вместе. Пунктиром отмечены связи, где имя подписанта ещё требует проверки.')}</p>
    <div class="vn-explorer">
      <div class="vn-plot" role="group" aria-label="${t('Сувязі праз дакументы', 'Связи через документы')}">
        <div><h2>${peopleTitle}</h2><div class="vn-col">${people.map((p,i)=>`<button data-node="${p.id}" aria-controls="vn-detail"><small>${key(i)}</small><span lang="be">${esc(p.signature)}</span>${p.status ? '<sup>?</sup>' : ''}</button>`).join('')}</div></div>
        <svg aria-hidden="true"></svg>
        <div><h2>${docsTitle}</h2><div class="vn-col">${documents.map(d=>`<button data-node="${d.id}" aria-controls="vn-detail">${docTitle(d)}</button>`).join('')}</div></div>
      </div>
      <section id="vn-detail" aria-live="polite" aria-atomic="true"></section>
    </div>
    ${reading()}
  </article>`
  const plot = view.querySelector<HTMLElement>('.vn-plot')!
  const svg = plot.querySelector('svg')!
  const panel = view.querySelector<HTMLElement>('#vn-detail')!
  const nodes = new Map(Array.from(plot.querySelectorAll<HTMLButtonElement>('button'), b => [b.dataset.node!, b]))
  let active = main.id
  function draw() {
    const rect = svg.getBoundingClientRect()
    const mid = (id: string) => {
      const row = nodes.get(id)!.getBoundingClientRect()
      return row.top - rect.top + row.height / 2
    }
    const w = rect.width
    const paths: string[] = []
    const connected = new Set<string>()
    for (const d of documents) for (const id of d.people) {
      if (active !== d.id && active !== id) continue
      connected.add(active === id ? d.id : id)
      const y = mid(id), end = mid(d.id)
      const dashed = people.find(p => p.id === id)?.status
      paths.push(`<path d="M0 ${y} C${w*.45} ${y} ${w*.55} ${end} ${w} ${end}" ${dashed ? 'stroke-dasharray="4 3"' : ''}/>`)
    }
    svg.innerHTML = paths.join('')
    for (const [id,b] of nodes) {
      b.setAttribute('aria-pressed',String(id === active))
      b.classList.toggle('vn-linked',connected.has(id))
    }
  }
  function select(id: string) {
    active = id
    const p = people.find(p => p.id === id)
    const d = documents.find(d => d.id === id) ?? main
    const related = p ? documents.filter(x=>x.people.includes(p.id)) : people.filter(x=>d.people.includes(x.id))
    panel.innerHTML = `<div class="code">${p ? status(p.status) : d.date || t('Без даты','Без даты')}</div>
      <h2>${p ? label(p.name) : label(d.title)}</h2>
      <p>${label((p ?? d).note)}</p>
      ${p ? profile(p) : ''}
      <div class="vn-refs">${p ? (sources[p.id] ?? '') + source(2,p.index,t('Паказальнік імёнаў','Именной указатель')) : source(d.book,d.page,d.ref)}</div>
      <h3>${p ? docsTitle : peopleTitle} · ${related.length}</h3>
      <div class="vn-related">${related.map(item=>`<button data-node="${item.id}">${'signature' in item ? label(item.name) + (item.status ? ' ?' : '') : label(item.title)} ↗</button>`).join('')}</div>`
    draw()
  }
  const initial = params.get('node') ?? ''
  select(nodes.has(initial) ? initial : main.id)
  view.querySelector<HTMLElement>('.vn-explorer')!.onclick = e => {
    const button = (e.target as Element).closest<HTMLButtonElement>('button[data-node]')
    const id = button?.dataset.node
    if (!id || !nodes.has(id)) return
    const fromPanel = panel.contains(button!)
    select(id)
    history.replaceState(history.state,'','#vilnia-1920?node='+id)
    if (fromPanel) nodes.get(id)!.focus({preventScroll:true})
    if (matchMedia('(max-width: 820px)').matches) panel.scrollIntoView({block:'nearest'})
  }
  const observer = new ResizeObserver(draw)
  observer.observe(plot)
  nodes.forEach(b => observer.observe(b))
  return () => observer.disconnect()
}
