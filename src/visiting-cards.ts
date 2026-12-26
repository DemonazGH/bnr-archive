import { base, esc, lang, normalize, t } from './archive'
import { cards, cardsTitle, tentative } from './cards-index'
import './visiting-cards.css'

const leaves = cards.groups.flatMap(group => group.leaves.map(leaf => {
  const owner = cards.people.find(p => p.id === group.owner)!
  const back = cards.backs.find(b => b.leaf === leaf)
  // Two cover frames precede leaf 1. EAIS numbers the image files from zero.
  const frame = leaf + 1 + cards.backs.filter(b => b.leaf < leaf).length
  const words = (a: { label: string; be: string; ru: string }) => [a.label, a.be, a.ru].join(' ')
  const frontText = normalize([owner.be, owner.ru, words(group), group.ref].join(' '))
  return { leaf, group, owner, back, frame, frontText, backText: back ? normalize(words(back)) : '' }
})).sort((a, b) => a.leaf - b.leaf)

type Item = typeof leaves[number]
const image = (frame: number) => base + 'photos/visiting-cards/' + String(frame).padStart(5, '0') + '.webp'
const folio = (n: number) => t('Арк. ', 'Л. ') + n
const ownerName = (item: Item) => item.owner[lang] + (item.owner.profile === 'P033' ? ' (?)' : '')

export function renderCards(view: HTMLElement, params: URLSearchParams) {
  const languages: Record<string, string> = {
    be: t('Беларуская', 'Белорусский'), fr: t('Французская', 'Французский'),
    lt: t('Літоўская', 'Литовский'), de: t('Нямецкая', 'Немецкий'),
    en: t('Англійская', 'Английский'), ru: t('Руская', 'Русский'),
    und: t('Мова не вызначана', 'Язык не установлен'),
  }
  const filters = {
    back: t('З адваротам', 'С оборотом'), marked: t('Рукапісны тэкст', 'Рукописный текст'),
    bio: t('З біяграфіяй', 'С биографией'), date: '1921-03-27',
  }
  const options = (data: Record<string, string>) =>
    Object.entries(data).map(([v, s]) => `<option value="${v}">${s}</option>`).join('')
  const zoom = t('Павялічыць', 'Увеличить')
  const search = t('Імя, пасада, нумар аркуша', 'Имя, должность, номер листа')
  const original = 'LCVA · 582/1/71'
  const catalog = 'Каталог'
  view.innerHTML = `<article class="vc">
    <div class="vc-head"><div><a class="vc-kicker" href="${cards.source}" target="_blank" rel="noopener">${original} ↗</a>
      <h1>${cardsTitle()}</h1></div>
      <div class="vc-count">${t('52 візітоўкі · 26 асоб · 5 адваротаў', '52 визитки · 26 человек · 5 оборотов')}
        <button data-jump>${catalog} ↓</button></div>
    </div>
    <section class="vc-stage" tabindex="-1" aria-label="${cardsTitle()}"></section>
    <div class="vc-heading"><h2 tabindex="-1">${catalog}</h2>
      <div class="vc-modes"><button data-mode="people">${t('Па асобах', 'По людям')}</button>
      <button data-mode="leaves">${t('Па аркушах', 'По листам')}</button></div>
    </div>
    <div class="vc-filters">
      <input type="search" aria-label="${search}" placeholder="${search}">
      <select class="vc-lang" aria-label="${t('Мова', 'Язык')}"><option value="">${t('Усе мовы', 'Все языки')}</option>${options(languages)}</select>
      <select class="vc-type" aria-label="${t('Адбор', 'Отбор')}"><option value="">${t('Усе візітоўкі', 'Все визитки')}</option>${options(filters)}</select>
      <button data-reset>${t('Скінуць', 'Сбросить')}</button>
    </div>
    <div class="vc-status" role="status"></div>
    <div class="vc-grid"></div>
    <footer>
      <h2>${t('Пра калекцыю', 'О коллекции')}</h2>
      <p>${t('Візітоўкі захоўваюцца ў Літоўскім цэнтральным дзяржаўным архіве. Сярод іх ёсць карткі замежных дыпламатаў, журналістаў і адвакатаў. Сам факт захоўвання ў адной справе не сведчыць пра службу ва ўрадзе БНР ці асабістую сустрэчу.', 'Визитки хранятся в Литовском центральном государственном архиве. Среди них есть карточки иностранных дипломатов, журналистов и адвокатов. Соседство в одном деле само по себе не подтверждает службу в правительстве БНР или личную встречу.')}</p>
      <p>${t('Кожны асобнік мае свой нумар аркуша. Для пяці асобнікаў у архіве асобна зняты адварот. Мова пазначана паводле асноўнага тэксту кожнага боку. Апісанні звераны з выданнем', 'У каждого экземпляра свой номер листа. Для пяти экземпляров в архиве отдельно снят оборот. Язык указан по основному тексту каждой стороны. Описания сверены с изданием')} <cite lang="be">«Архівы Беларускай Народнай Рэспублікі»</cite> (${t('укл. Сяргей Шупа, т. I, кн. 1–2', 'сост. Сергей Шупа, т. I, кн. 1–2')}, 1998).</p>
      <a href="${cards.source}">Lietuvos centrinis valstybės archyvas · F. 582, ap. 1, b. 71 ↗</a>
      · <a href="https://www.lnb.lt/istekliai/skaitmeninio-turinio-zenklinimo-zinynas">PD · ${t('Грамадскі набытак', 'Общественное достояние')} ↗</a>
    </footer>
    <dialog aria-label="${zoom}"><form method="dialog"><button>${t('Закрыць', 'Закрыть')} ×</button></form>
      <div><img alt=""></div></dialog>
  </article>`
  const root = view.querySelector<HTMLElement>('.vc')!
  const stage = root.querySelector<HTMLElement>('.vc-stage')!
  const grid = root.querySelector<HTMLElement>('.vc-grid')!
  const input = root.querySelector('input')!
  const language = root.querySelector<HTMLSelectElement>('.vc-lang')!
  const filter = root.querySelector<HTMLSelectElement>('.vc-type')!
  const dialog = root.querySelector('dialog')!
  const status = root.querySelector<HTMLElement>('.vc-status')!
  let active = leaves.find(a => a.leaf === Number(params.get('leaf'))) ?? leaves[0]
  let reverse = params.get('side') === 'back' && !!active.back
  let grouped = params.get('mode') !== 'leaves'
  input.value = params.get('q') ?? ''
  language.value = params.get('lang') ?? ''
  filter.value = params.get('filter') ?? ''
  if (language.selectedIndex < 0) language.selectedIndex = 0
  if (filter.selectedIndex < 0) filter.selectedIndex = 0

  function matches(a: Item) {
    const kind = filter.value
    if (kind === 'back' && !a.back || kind === 'marked' && !cards.marked.includes(a.leaf)
        || kind === 'bio' && !a.owner.profile || kind === 'date' && ![49, 51, 52].includes(a.leaf)) return false
    const l = language.value
    if (l && l !== a.group.lang && l !== a.back?.lang) return false
    const q = normalize(input.value)
    return /^\d{1,2}$/.test(q) ? Number(q) === a.leaf :
      q.split(/\s+/).every(word => a.frontText.includes(word) || a.backText.includes(word))
  }
  function showBack(a: Item) {
    return !!a.back && (language.value === a.back.lang && language.value !== a.group.lang ||
      normalize(input.value).split(/\s+/).some(word => !a.frontText.includes(word) && a.backText.includes(word)))
  }

  function detail(a: Item, results: Item[]) {
    const { owner, leaf, group, back } = a
    const side = reverse && back ? back : group
    const label = folio(leaf) + (reverse ? t(' адв.', ' об.') : '')
    const title = ownerName(a)
    const ref = `LCVA 582/1/71 · ${label} · ${title}`
    const related = leaves.filter(b => b.owner === owner)
    const cite = `«Архівы БНР» · I/${group.ref < 2397 ? 1 : 2} · № ${group.ref}`
    const move = results.length > 1 ? '' : 'disabled'
    const notes = leaf === 2 || leaf === 8 || leaf === 9
      ? t('Назва пасады не пацвярджае членства БНР у Лізе Нацый.', 'Название должности не подтверждает членство БНР в Лиге Наций.')
      : [49, 51, 52].includes(leaf)
      ? t('Аднолькавая дата на арк. 49, 51 і 52 не даказвае, што іх уладальнікі сустракаліся.', 'Одинаковая дата на л. 49, 51 и 52 не доказывает, что их владельцы встречались.') : ''
    return `<div class="vc-mount">
      <button class="vc-zoom" data-zoom aria-label="${zoom} · ${esc(title)}">
        <img src="${image(a.frame + Number(reverse))}" alt="${esc(ref + ' · ' + side.label)}">
        <span>${zoom} ↗</span>
      </button>
      <div class="vc-pager">
        <button data-move="-1" ${move} aria-label="${t('Папярэдняя візітоўка', 'Предыдущая визитка')}">←</button>
        <b>${label}</b>
        ${back ? `<button data-flip>↻ ${reverse ? t('На ліцавы бок', 'На лицевую') : t('На адварот', 'На оборот')}</button>` : ''}
        <button data-move="1" ${move} aria-label="${t('Наступная візітоўка', 'Следующая визитка')}">→</button>
      </div>
    </div>
    <div class="vc-note">
      <div class="vc-kicker">${languages[side.lang]} · ${reverse ? t('Адварот', 'Оборот') : t('Ліцавы бок', 'Лицевая сторона')}</div>
      <h2 aria-live="polite">${esc(title)}</h2>
      ${side.label !== title ? `<p class="vc-label" lang="${side.lang}">${esc(side.label)}</p>` : ''}
      <p>${esc(side[lang])} ${notes}</p>
      ${owner.profile ? `<a class="vc-bio" href="#p-${owner.profile}">${owner.profile === 'P033' ? tentative() + ' · ' : ''}${t('Біяграфія', 'Биография')} →</a>` : ''}
      ${related.length > 1 ? `<div class="vc-siblings"><span>${t('Усе аркушы гэтай асобы', 'Все листы этого человека')}</span>
        ${related.map(b => `<button data-leaf="${b.leaf}" ${leaf === b.leaf ? 'aria-current="true"' : ''}>${b.leaf}</button>`).join('')}</div>` : ''}
      <div class="vc-source"><span>${cite}</span><button class="copy" data-cite="${esc(ref)}">${t('Капіяваць спасылку', 'Копировать ссылку')}</button></div>
    </div>`
  }

  function draw(change = false) {
    const results = leaves.filter(matches)
    if (results.length && !results.includes(active)) {
      active = results[0]
      reverse = showBack(active)
    }
    const sets = new Map<string, Item[]>()
    for (const a of results) {
      const key = grouped ? a.owner.id : String(a.leaf)
      if (!sets.has(key)) sets.set(key, [])
      sets.get(key)!.push(a)
    }
    const people = new Set(results.map(a => a.owner)).size
    status.textContent = results.length
      ? t('Асоб', 'Людей') + ' · ' + people + '     /     ' + t('Аркушаў', 'Листов') + ' · ' + results.length
      : t('Нічога не знойдзена. Змяні пошук або скінь фільтры.', 'Ничего не найдено. Измени поиск или сбрось фильтры.')
    stage.hidden = !results.length
    stage.innerHTML = results.length ? detail(active, results) : ''
    for (const b of root.querySelectorAll<HTMLElement>('[data-mode]'))
      b.setAttribute('aria-pressed', String((b.dataset.mode === 'people') === grouped))
    grid.innerHTML = Array.from(sets.values(), items => {
      const a = items[0], flip = showBack(a)
      const info = items.length > 1 ? t('Аркушаў', 'Листов') + ' · ' + items.length :
        folio(a.leaf) + (a.back ? t(' + адв.', ' + об.') : '')
      return `<button data-leaf="${a.leaf}" ${items.includes(active) ? 'aria-current="true"' : ''}>
        <span><img loading="lazy" src="${image(a.frame + Number(flip))}" alt=""></span>
        <strong>${esc(ownerName(a))}</strong><small>${info}</small></button>`
    }).join('')
    if (change) {
      const query = new URLSearchParams({ leaf: String(active.leaf) })
      if (reverse) query.set('side', 'back')
      if (!grouped) query.set('mode', 'leaves')
      if (input.value) query.set('q', input.value)
      if (filter.value) query.set('filter', filter.value)
      if (language.value) query.set('lang', language.value)
      history.replaceState(null, '', '#cards?' + query)
      document.querySelector('#proposal')?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(location.hash.slice(1)))
    }
  }
  function reset() {
    input.value = language.value = filter.value = ''
  }
  function filterChanged() {
    reverse = showBack(active)
    draw(true)
  }
  input.oninput = language.onchange = filter.onchange = filterChanged
  root.onclick = e => {
    const target = (e.target as Element).closest('button')
    if (!target) return
    const data = target.dataset
    if ('jump' in data) {
      const heading = root.querySelector<HTMLElement>('.vc-heading h2')!
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'start' })
      return
    }
    if ('zoom' in data) {
      const img = dialog.querySelector('img')!
      const scan = stage.querySelector('img')!
      img.src = scan.src
      img.alt = scan.alt
      img.classList.remove('native')
      dialog.showModal()
      return
    }
    if ('reset' in data) {
      reset()
      filterChanged()
      return
    }
    if (data.mode) {
      grouped = data.mode === 'people'
      draw(true)
      return
    }
    if (data.leaf) {
      active = leaves.find(a => a.leaf === Number(data.leaf))!
      if (!matches(active)) reset()
      reverse = showBack(active)
    } else if (data.move) {
      const list = leaves.filter(matches)
      active = list[(list.indexOf(active) + Number(data.move) + list.length) % list.length]
      reverse = showBack(active)
    } else if ('flip' in data) reverse = !reverse
    else return
    draw(true)
    if (data.leaf) {
      stage.focus({ preventScroll: true })
      stage.scrollIntoView({ block: 'start' })
    } else {
      stage.querySelector<HTMLElement>(data.move ? `[data-move="${data.move}"]` : '[data-flip]')?.focus({ preventScroll: true })
    }
  }
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close()
    if (e.target instanceof HTMLImageElement) e.target.classList.toggle('native')
  }
  draw()
}
